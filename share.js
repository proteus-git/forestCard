// One transfer per room. The peer's files live in memory only.
// Messages are JSON strings to avoid cross-frame serialization differences.
window.createForestExchange = function({host,pack,send,progress,complete,failed}){
  const chars=window.forestMedia.slots.map(([id])=>id)
  const songs=['bgma','bgmb']
  const mine=host?chars.concat(songs):chars
  const theirs=host?chars:chars.concat(songs)
  const CHUNK=9216, WINDOW=32, LIMIT=128*1024*1024
  let offer,remote,request,need,sent=false,received=false,started=false,closed=false
  let sentBytes=0,gotBytes=0,outSize=0,inSize=0,seq=0,ack=0,next=0,parts=[],offset=0
  let resume,timeout
  const files=Object.create(null), hashes=Object.create(null)
  function stop(){
    closed=true;clearTimeout(timeout)
    if(resume)resume()
    parts=[]
  }
  function error(e){
    if(closed)return
    stop()
    failed(e.message||'素材を交換できませんでした。')
  }
  function pulse(){
    clearTimeout(timeout)
    timeout=setTimeout(()=>error(Error('素材の通信が止まりました。両方の画面を開いたまま、もう一度お試しください。')),90000)
  }
  function emit(kind,detail={}){
    if(closed)return
    pulse()
    send(JSON.stringify({exchange:kind,...detail}))
  }
  function update(){
    const total=inSize+outSize
    progress(total?'素材を交換中　'+Math.floor(100*(sentBytes+gotBytes)/total)+'%':'おたがいの素材を確認中…')
  }
  function finish(){
    if(sent&&received&&!closed){
      stop()
      complete(files)
    }
  }
  async function fingerprint(file){
    if(!window.crypto?.subtle)return ''
    const bytes=await file.arrayBuffer()
    const digest=await window.crypto.subtle.digest('SHA-256',bytes)
    return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
  }
  async function begin(){
    if(started||closed)return
    started=true
    pulse()
    try{
      progress('素材を準備中…')
      let total=0
      const list=[]
      for(const id of mine){
        const f=pack[id]
        if(!f)continue
        total+=f.size
        if(total>LIMIT)throw Error('素材が大きすぎます。合計128MB以下にしてください。')
        hashes[id]=await fingerprint(f)
        list.push({id,size:f.size,name:songs.includes(id)?id+'.'+f.name.split('.').pop():f.name,hash:hashes[id]})
      }
      offer=list
      emit('offer',{list})
      await choose()
    }catch(e){error(e)}
  }
  async function choose(){
    if(!remote||!offer||need!==undefined)return
    const wanted=[]
    need=null
    for(const item of remote){
      const {id,size,hash,name}=item
      const local=pack[id]
      if(local&&hash&&size===local.size&&hash===(hashes[id]??await fingerprint(local))){
        files[id]=local.name===name?local:new File([local],name,{type:local.type})
      }else{
        wanted.push(id)
        inSize+=size
      }
    }
    need=wanted
    emit('need',{ids:need})
    update()
  }
  async function transmit(){
    try{
      for(const id of request){
        const f=pack[id]
        outSize+=f.size
      }
      for(const id of request){
        const data=new Uint8Array(await pack[id].arrayBuffer())
        for(let i=0;i<data.length;i+=CHUNK){
          if(seq-ack>=WINDOW)await new Promise(resolve=>{resume=resolve})
          if(closed)return
          const block=data.subarray(i,i+CHUNK)
          emit('block',{n:++seq,body:btoa(String.fromCharCode(...block))})
          sentBytes+=block.length
          if(seq%WINDOW===0)update()
        }
      }
      emit('done')
    }catch(e){error(e)}
  }
  function check(value){if(!value)throw Error('素材の受け渡しに失敗しました。最新版で入り直してください。')}
  let incomingSeq=0
  function input(msg){
    if(closed)return
    pulse()
    try{
      switch(msg.exchange){
        case 'offer':{
          check(!remote&&Array.isArray(msg.list)&&msg.list.length<=theirs.length)
          let sum=0
          const seen=new Set()
          for(const item of msg.list){
            const {id,size,name,hash}=item
            check(theirs.includes(id)&&!seen.has(id)&&Number.isSafeInteger(size)&&size>0)
            check(typeof name==='string'&&name.length<=512&&typeof hash==='string'&&hash.length<=64)
            check((songs.includes(id)?window.forestMedia.audio:window.forestMedia.image).test(name))
            seen.add(id);sum+=size
          }
          check(sum<=LIMIT)
          remote=msg.list
          choose().catch(error)
          break
        }
        case 'need':
          check(offer&&!request&&Array.isArray(msg.ids)&&msg.ids.length<=offer.length)
          check(new Set(msg.ids).size===msg.ids.length&&msg.ids.every(id=>offer.some(x=>x.id===id)))
          request=msg.ids
          transmit()
          break
        case 'block':{
          check(need&&next<need.length&&msg.n===++incomingSeq&&typeof msg.body==='string'&&msg.body.length<=CHUNK*2)
          const item=remote.find(f=>f.id===need[next])
          const raw=atob(msg.body)
          check(raw.length===Math.min(CHUNK,item.size-offset))
          const bytes=new Uint8Array(raw.length)
          for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
          parts.push(bytes);offset+=bytes.length;gotBytes+=bytes.length
          if(offset===item.size){
            const ext=item.name.split('.').pop().toLowerCase()
            const type=({mp3:'audio/mpeg',m4a:'audio/mp4',jpg:'image/jpeg',opus:'audio/ogg'})[ext]||
              (songs.includes(item.id)?'audio/':'image/')+ext
            files[item.id]=new File(parts,item.name,{type})
            parts=[];offset=0;next++
          }
          if(incomingSeq%WINDOW===0){emit('ack',{n:incomingSeq});update()}
          break
        }
        case 'ack':
          check(msg.n===ack+WINDOW&&msg.n<=seq)
          ack=msg.n
          if(resume){const wake=resume;resume=null;wake()}
          break
        case 'done':
          check(need&&next===need.length&&!received)
          received=true
          emit('received')
          finish()
          break
        case 'received':
          check(request&&sentBytes===outSize)
          sent=true;finish()
          break
      }
    }catch(e){error(e)}
  }
  return {begin,input,stop}
}