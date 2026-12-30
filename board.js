// Public field snapshots plus ordered effects. Each device retains its own hand and deck.
window.installForestBattle = function (battle, cards, sound, session) {
  const original = Object.getOwnPropertyDescriptors(battle)
  const call = (name,...args) => original[name].value.apply(s,args)
  let s, selected=false, ready=false, started=false, last='', animating=false, promote=false
  const queue=[]
  let opening, acknowledged=false, retry, attempts=0
  function sendOpening(){
    if(acknowledged||started)return
    session.send(opening)
    attempts++
    if(attempts===4)s.setBanner('通信を かくにん中… 自動で おくりなおすよ')
    if(attempts===12)s.setBanner('つながらないときは ふたりとも 再読み込みしてね')
    if(!acknowledged)retry=setTimeout(sendOpening,1500)
  }
  function receive(msg){
    if(msg?.type==='ack'){
      if(!selected)return
      acknowledged=true
      clearTimeout(retry)
      if(!ready)s.setBanner('あいてが なかまを えらんでいるよ！')
      begin()
    }else if(msg?.type==='opening'){
      if(cards[msg.active?.id]?.kind!=='creature')return
      session.send({type:'ack'})
      if(ready)return
      ready=true
      s.aiActive=unpack(msg.active)
      begin()
    }else if(msg){
      queue.push(msg)
      if(started)drain()
    }
  }
  battle.setupAiInitialBoard=function(){
    s=this
    s.aiHand=[]
    s.aiDeck=Array(15)
    s.scene.start=()=>location.assign('./')
    s.scene.restart=()=>session.replay()
  }
  battle.runCoinToss=function(){
    call('runCoinToss')
    s.playerFirst=session.first
    s.syncGlobalState()
    session.listen(receive)
  }
  function pack(f){
    return f && {id:f.def.id,uid:f.uid,hp:f.hp,maxHp:f.maxHp,energy:f.energy,
      bonusAttack:f.bonusAttack,fruitCount:f.fruitCount,playedOnTurn:f.playedOnTurn}
  }
  function unpack(f){
    if(!f)return null
    const def=cards[f.id]
    if(def?.kind!=='creature')throw Error('Invalid card')
    return {...f,uid:'peer-'+f.uid,def}
  }
  function publish(){
    const msg={type:'field',active:pack(s.playerActive),bench:s.playerBench.map(pack),left:s.playerDeck.length}
    const key=JSON.stringify(msg)
    if(last!==key){last=key;session.send(msg)}
  }
  function wait(){
    s.phase='ai_turn'
    s.busy=true
    s.isAttackAnimating=false
    s.playerEnergyReady=false
    s.selection={type:'none'}
    if(started)sound.setBgmTurn('opponent')
    s.setBanner(started?'あいての ばんだよ！':'あいてが なかまを えらんでいるよ！')
    s.renderBoard()
    call('syncGlobalState')
  }
  function begin(){
    if(started||!selected||!ready||!acknowledged)return
    started=true
    if(session.first)s.startPlayerTurn()
    else {wait();drain()}
  }
  function choose(){
    selected=true
    opening={type:'opening',active:pack(s.playerActive)}
    wait()
    s.setBanner('あいてに カードを おくっているよ…')
    sendOpening()
    begin()
  }
  battle.startPlayerTurn=function(){
    if(!selected)return choose()
    if(s.phase==='choose_promote')publish()
    call('startPlayerTurn')
  }
  battle.startAiTurn=function(){
    if(!selected)return choose()
    publish()
    wait()
    session.send({type:'pass',turn:s.turnNumber})
    drain()
  }
  battle.syncGlobalState=function(){
    call('syncGlobalState')
    if(started&&s.phase==='player_turn'&&!s.isAttackAnimating&&!s.busy)publish()
  }
  battle.executeAttack=function(side,attack,done){
    if(side==='player'){
      publish()
      session.send({type:'attack',index:s.playerActive.def.attacks.indexOf(attack)})
    }
    call('executeAttack',side,attack,done)
  }
  battle.triggerEndMatch=function(...args){
    session.end()
    call('triggerEndMatch',...args)
  }
  battle.handleKnockout=function(side,defeated,done){
    const pts=defeated.def.points
    if(side==='ai' && s.aiPoints+pts<3 && s.playerBench.some(Boolean)){
      promote=true
      call('handleKnockout',side,defeated,done)
      s.busy=true
      finish()
      return
    }
    // The opponent chooses their own replacement instead of the AI choosing slot one.
    if(side==='player' && s.aiBench.some(Boolean) && s.playerPoints+pts<3){
      s.playerPoints+=pts
      sound.playPointScored()
      s.aiActive=null
      s.updateHudStars()
      s.spawnSparkles(s.metrics.aiActiveX,s.metrics.aiActiveY,24)
      s.showFloatingText(s.metrics.aiActiveX,s.metrics.aiActiveY-30,'+'+pts+' ポイント！★','#e69100',26)
      s.renderBoard()
      s.time.delayedCall(950,done)
      return
    }
    call('handleKnockout',side,defeated,done)
  }
  battle.applyFruitToCreature=function(target,fruit,...args){
    if(s.phase==='player_turn')session.send({type:'fruit',index:[s.playerActive,...s.playerBench].indexOf(target),id:fruit.id})
    call('applyFruitToCreature',target,fruit,...args)
  }
  battle.attachPlayerEnergy=function(slot,...args){
    session.send({type:'energy',index:slot==='active'?0:slot+1})
    call('attachPlayerEnergy',slot,...args)
  }
  function finish(){animating=false;drain()}
  function pos(j){return j?s.metrics.aiBenchPositions[j-1]:{x:s.metrics.aiActiveX,y:s.metrics.aiActiveY}}
  function drain(){
    const m=s.metrics
    while(!animating && queue.length && s.phase!=='gameover'){
      if(started && s.phase==='player_turn')return
      const msg=queue.shift()
      if(msg.type==='field'){
        if(!Array.isArray(msg.bench)||msg.bench.length!==3||!Number.isInteger(msg.left)||msg.left<0||msg.left>15)continue
        const old=[s.aiActive,...s.aiBench]
        s.aiActive=unpack(msg.active)
        s.aiBench=msg.bench.map(unpack)
        const draw=s.aiDeck.length-msg.left
        s.aiDeck=Array(msg.left)
        s.renderBoard()
        ;[s.aiActive,...s.aiBench].forEach((f,j)=>{
          if(f && (old[j]?.uid!==f.uid || old[j]?.def.id!==f.def.id)){
            const p=pos(j)
            sound.playCardPlace()
            s.spawnSparkles(p.x,p.y,18)
            s.showFloatingText(p.x,p.y-36,session.opponentName(f.def.id)+'！','#dd7400',22)
          }
        })
        if(draw>0){
          animating=true
          s.aiDeckVisualOffset=draw
          s.animateAiDrawCards(draw,()=>{s.renderBoard();finish()})
        }
      }else if(msg.type==='pass'){
        if(promote){
          promote=false
          s.busy=false
          s.phase='choose_promote'
          s.renderBoard()
        }else{
          s.turnNumber=msg.turn
          s.startPlayerTurn()
        }
      }else if(msg.type==='attack'){
        const attack=s.aiActive?.def.attacks[msg.index]
        if(!attack||!s.playerActive||s.aiActive.energy<attack.cost)continue
        animating=true
        s.executeAttack('ai',attack,finish)
      }else if(msg.type==='energy'||msg.type==='fruit'){
        const f=[s.aiActive,...s.aiBench][msg.index]
        if(!f)continue
        const p=pos(msg.index)
        if(msg.type==='energy'){
          animating=true
          s.animateEnergyAttachment(m.energyX,m.aiActiveY,p.x,p.y,()=>{
            sound.playEnergy()
            s.spawnSparkles(p.x,p.y,14)
            s.showFloatingText(p.x,p.y-36,'エネルギー +1 ★','#e69100',24)
            finish()
          })
        }else if(cards[msg.id]?.kind==='fruit'){
          animating=true
          call('applyFruitToCreature',f,cards[msg.id],m.aiDeckX,m.aiDeckY,p.x,p.y,s.findCreatureContainer(f),finish)
        }
      }
    }
  }
}