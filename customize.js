const {slots,storage,assign,audio,image}=forestMedia
const $=id=>document.getElementById(id)
const home='./'+(/^#\d{8}$/.test(location.hash)?location.hash:'')
$('back').href=home
const tracks=[['bgma','A　自分の番'],['bgmb','B　相手の番']]
let pack={},urls=[]
function statusLine(str){
 $('status').textContent=str
 $('status').scrollIntoView({block:'nearest'})
}
function lock(on){
 for(const id of ['controls','save','reset'])$(id).disabled=on
}
function add(parent,tag,text=''){
 const obj=document.createElement(tag)
 obj.textContent=text
 parent.append(obj)
 return obj
}
function render(){
 $('winter').replaceChildren()
 $('grid').replaceChildren()
 $('songs').replaceChildren()
 urls.forEach(u=>URL.revokeObjectURL(u))
 urls=[]
 function slot(id,label,isAudio){
   const special=id==='tree'||id==='backdrop'
   const file=pack[id],box=add($(special?'winter':isAudio?'songs':'grid'),'article')
   const pick=add(box,'label',label)
   pick.className='pick'
   let src
   if(file){
     src=URL.createObjectURL(file);urls.push(src)
     box.className='used'
   }
   if(!isAudio){
     const img=add(pick,'img')
     img.alt=label
     img.src=src||(special?(id==='tree'?'custom/ChristmasTree.PNG':'custom/背景.png'):id+'.png')
   }
   const name=add(pick,'span',file?file.name:isAudio?'＋ 曲を選ぶ':'＋ 画像を選ぶ')
   name.title=name.textContent
   const input=add(pick,'input')
   input.type='file'
   input.accept=isAudio?'audio/*':'image/*'
   input.onchange=()=>{if(input.files[0])change(()=>({[id]:input.files[0]}))}
   if(isAudio&&file){
     const player=add(box,'audio')
     player.controls=true
     player.preload='metadata'
     player.onplay=()=>document.querySelectorAll('audio').forEach(a=>{if(a!==player)a.pause()})
     player.onerror=()=>statusLine('再生できません。MP3などに変更してください。')
     player.src=src
   }
   if(file)add(box,'button','もとに戻す').onclick=()=>{delete pack[id];render();$('status').textContent='保存すると反映されます。'}
 }
 slot('tree','クリスマスツリー',false)
 slot('backdrop','背景',false)
 slots.forEach(([id,name],i)=>slot(id,String(i+1).padStart(2,'0')+' '+name,false))
 tracks.forEach(([id,name])=>slot(id,name,true))
 $('total').textContent=slots.filter(([id])=>pack[id]).length+' / 10'
 $('count').textContent=tracks.filter(([id])=>pack[id]).length+' / 2'
}
async function validate(id,f){
 const song=id==='bgma'||id==='bgmb'
 if(!f.size||!(song?audio:image).test(f.name))throw Error('対応していないファイルです。'+f.name)
 const url=URL.createObjectURL(f)
 try{
   if(song){
     const probe=new Audio()
     try{
       await new Promise((resolve,reject)=>{
         const timer=setTimeout(reject,15000)
         probe.onloadedmetadata=()=>{clearTimeout(timer);resolve()}
         probe.onerror=()=>{clearTimeout(timer);reject()}
         probe.preload='metadata'
         probe.src=url
         probe.load()
       })
     }finally{probe.removeAttribute('src');probe.load()}
   }else{
     const img=new Image()
     img.src=url
     await img.decode()
   }
 }catch{
   throw Error(f.name+' を開けません。PNG・JPEG・MP3をお試しください。')
 }finally{URL.revokeObjectURL(url)}
}
async function change(getFiles){
 lock(true)
 try{
   const changes=await getFiles()
   for(const [id,f] of Object.entries(changes))await validate(id,f)
   Object.assign(pack,changes)
   render()
   $('status').textContent='確認して「保存してもどる」を押してください。'
 }catch(e){statusLine(e.message)}
 finally{lock(false)}
}
$('batch').onchange=async e=>{
 const files=Array.from(e.target.files)
 e.target.value=''
 if(files.length)await change(()=>assign(files))
}
$('github').onclick=()=>change(async()=>{
 statusLine('GitHub の custom を確認しています…')
 const r=await fetch('https://api.github.com/repos/proteus-git/forestCard/contents/custom?ref=main',{cache:'no-store'})
 if(!r.ok)throw Error('GitHubを開けません（'+r.status+'）。しばらく待つか端末から選んでください。')
 const list=(await r.json()).filter(f=>f.type==='file'&&(audio.test(f.name)||image.test(f.name)))
 if(!list.length)throw Error('custom に素材がありません。「GitHubに素材を置くには」を開いてください。')
 const chosen=assign(list),files={}
 for(const [id,f] of Object.entries(chosen)){
   statusLine('読み込み中　'+f.name)
   const res=await fetch('https://raw.githubusercontent.com/proteus-git/forestCard/main/custom/'+encodeURIComponent(f.name),{cache:'no-store'})
   if(!res.ok)throw Error('読み込み失敗　'+f.name)
   const blob=await res.blob()
   files[id]=new File([blob],f.name,{type:blob.type})
 }
 return files
})
$('reset').onclick=()=>{pack={};render();statusLine('保存すると標準のキャラと音楽に戻ります。')}
$('save').onclick=async()=>{
 lock(true)
 statusLine('保存中…')
 try{await storage(pack);location.assign(home)}
 catch{statusLine('保存できません。空き容量やブラウザの設定を確認してください。');lock(false)}
}
storage().then(saved=>{pack=saved;render();lock(false);$('status').textContent=''})
 .catch(()=>statusLine('保存先を開けません。通常のブラウザで開き直してください。'))
