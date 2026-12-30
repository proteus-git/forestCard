// All file storage is local to this origin and browser.
window.forestMedia = (() => {
  const slots = [["berrycchi","ベリーっち"],["donguriboya","どんぐりぼーや"],["kinokopyon","きのこぴょん"],["mitsubachan","みつばちゃん"],["ohisamamaru","おひさままる"],["kirakira_berrycchi","キラキラ ベリーっち"],["kirakira_ohisamamaru","キラキラ おひさままる"],["tanpopon","たんぽぽん"],["shizukurin","しずくりん"],["hanapoko","はなぽこ"]]
  const audio = /\.(mp3|m4a|wav|ogg|aac|flac|opus|webm)$/i
  const image = /\.(png|jpe?g|webp|gif|avif)$/i
  const stem = name => name.replace(/\.[^.]+$/,'').normalize('NFC').trim()
  const key = name => name.normalize('NFKC').toLowerCase().replace(/\s/g,'')
  function assign(files) {
    const result={}, loose=[], tracks=[]
    for (const file of [...files].sort((a,b)=>a.name.localeCompare(b.name,'ja',{numeric:true}))) {
      if(file.name.startsWith('.') || !file.size)continue
      const name=key(stem(file.name))
      if(audio.test(file.name)){
        if(name==='bgma'||name==='bgmb')result[name]=file
        else tracks.push(file)
      } else if(image.test(file.name)){
        if(name==='背景'){result.backdrop=file;continue}
        if(name==='christmastree'){result.tree=file;continue}
        const slot=slots.find(([id,label],i)=>name===key(id)||name===key(label)||Number(name.match(/^(\d{1,2})(?:$|[-_ ])/)?.[1])===i+1)
        if(slot&&!result[slot[0]])result[slot[0]]=file
        else loose.push(file)
      }
    }
    for(const [id] of slots)if(!result[id]&&loose.length)result[id]=loose.shift()
    for(const id of ['bgma','bgmb'])if(!result[id]&&tracks.length)result[id]=tracks.shift()
    if(loose.length||tracks.length)throw Error('キャラは10枚、曲は2曲まで選んでください。')
    if(!Object.keys(result).length)throw Error('対応する画像や曲がありません。')
    return result
  }
  function storage(data) {
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('forestCard-media',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('packs')
      req.onerror=()=>reject(req.error)
      req.onblocked=()=>reject(Error('ほかのゲーム画面を閉じてください。'))
      req.onsuccess=()=>{
        const db=req.result
        try {
          const tx=db.transaction('packs',data?'readwrite':'readonly')
          const store=tx.objectStore('packs')
          const op=data?store.put(data,'current'):store.get('current')
          tx.oncomplete=()=>{db.close();resolve(op.result||{})}
          tx.onabort=()=>{db.close();reject(tx.error)}
        }catch(e){db.close();reject(e)}
      }
    })
  }
  return {slots,assign,storage,stem,image,audio}
})()
