import actors from '../src/actors.json'
import {Puppet,pose} from '../src/puppet'
import {presets} from '../src/presets'
import {landscape} from './scenery'
import {guide} from './guide'

const $=id=>document.getElementById(id)
const embedded=JSON.parse($('data').textContent)
const models=[], real=new Set()
const lines=['天亮了，一起出發吧。','太好了！終於看見城堡了！','慢一點，橋上好像有人。','放心，這條路我熟得很！','讓我再睡五分鐘……','才、才沒有在等你呢。','哇！城裡正在放煙火！','我就知道你會跟上來。']
let actor=0,face=0,zoom=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
let time=0,last=0,gx=0,gy=0
const pad=n=>String(n).padStart(2,'0')
const press=(btn,val)=>btn.setAttribute('aria-pressed',String(val))
function notice(text){$('notice').textContent=text;$('hint').hidden=!text}
function command(){
  const n=$('slot').value
  const code=['\\F'+n+'['+actors[actor].name+'_'+presets[face].id+']']
  if(!$('blink').checked)code.push('\\BL['+n+',OFF]')
  if($('talk').checked)code.push('\\SP['+n+',ON]')
  if($('track').checked)code.push('\\SE['+n+',mouse]')
  const speech=$('speech').value
  $('line').textContent=speech||lines[face]
  $('speech').placeholder=$('talk').checked?'輸入台詞，留空時使用預覽中的示範句':'輸入台詞，留空只複製控制碼'
  if($('talk').checked)code.push(speech||lines[face],'\\SP['+n+',OFF]')
  else code.push(speech)
  $('cmd').textContent=code.join('')
  $('copy').textContent='複製'
}
function card(parent,text,i,fn){
  const btn=document.createElement('button')
  const c=document.createElement('canvas')
  c.width=180;c.height=166
  if(parent==='expressions'){
    const tag=document.createElement('i')
    tag.textContent=pad(i+1);btn.append(tag)
  }
  btn.append(c,text);btn.onclick=fn;$(parent).append(btn)
}
function thumbnail(canvas,model,preset){
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const [x,y,size]=model.a.crop
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.save()
  ctx.translate(canvas.width/2,3)
  const k=canvas.height/size
  ctx.scale(k,k);ctx.translate(-x-size*.5,-y)
  model.draw(ctx,preset);ctx.restore()
}
function refresh(){
  const a=actors[actor],p=presets[face]
  for(const [id,i] of [['actors',actor],['expressions',face],['zooms',zoom]]){
    Array.from($(id).children).forEach((btn,j)=>{
      press(btn,j===i)
      if(id==='actors')thumbnail(btn.querySelector('canvas'),models[j],presets[0])
      if(id==='expressions')thumbnail(btn.querySelector('canvas'),models[actor],presets[j])
    })
  }
  $('who').textContent=a.name
  $('emotion').textContent=p.name
  $('number').textContent=pad(face+1)+' / 08'
  $('origin').textContent=real.has(actor)?'原圖角度 · 10 部件':'參數示意圖'
  $('download').hidden=real.has(actor)
  $('params').replaceChildren()
  for(const [key,val] of Object.entries(p.params)){
    const k=document.createElement('dt'),v=document.createElement('dd')
    k.textContent=key;v.textContent=val;$('params').append(k,v)
  }
  press($('play'),playing)
  $('play').textContent=playing?'Ⅱ　播放中':'▶　已暫停'
  command();render()
}
function render(){
  const model=models[actor]
  if(!model)return
  const a=model.a,p=presets[face]
  const ctx=$('portrait').getContext('2d')
  const options={talk:$('talk').checked,blink:$('blink').checked,
    x:$('track').checked?gx:0,y:$('track').checked?gy:0}
  const [left,,size]=a.crop
  ctx.clearRect(0,0,1128,1008)
  ctx.save()
  ctx.translate(564,zoom===0?87:zoom===2?28:61)
  const s=[688/a.height,898/433,725/size][zoom]
  ctx.scale(s,s)
  ctx.translate(-(zoom===0?a.width*.5:left+size*.5),0)
  model.draw(ctx,p,pose(p,time,options))
  ctx.restore()
}
function animate(t){
  if(playing&&t-last>=1000/35){
    time+=Math.min(.1,(t-last)/1000)
    last=t;render()
  }
  requestAnimationFrame(animate)
}
function report(){
  let ok=0
  $('results').replaceChildren()
  const sample=document.createElement('canvas')
  sample.width=180;sample.height=166
  const ctx=sample.getContext('2d',{willReadFrequently:true})
  for(const [i,a] of actors.entries()){
    const tr=$('results').insertRow()
    tr.insertCell().textContent=a.name
    const seen=new Set()
    for(const [j,p] of presets.entries()){
      const btn=document.createElement('button')
      btn.setAttribute('aria-label',a.name+' '+p.name)
      if(real.has(i)){
        thumbnail(sample,models[i],p)
        const pix=ctx.getImageData(0,0,180,166).data
        let hash=5381,n=0
        for(let k=0;k<pix.length;k+=4)if(pix[k+3]>100){
          hash=((hash*33)^pix[k]^pix[k+1]<<8^pix[k+2]<<16)>>>0;n++
        }
        const valid=n>1000&&!seen.has(hash)
        seen.add(hash)
        btn.textContent=valid?'✓ 通過':n<=1000?'空白':'重複'
        if(valid)ok++
        else btn.dataset.fail='true'
        btn.onclick=()=>{actor=i;face=j;refresh();document.querySelector('.stage').scrollIntoView({block:'center'})}
      }else{btn.textContent='待匯入';btn.disabled=true}
      tr.insertCell().append(btn)
    }
  }
  $('total').textContent=ok+' / 24'
  $('summary').textContent='檢查每張臉部預覽是否有內容，並比對同一角色的八個表情是否相異。點選結果可查看畫面。'+
    (embedded.mz&&real.size===3?'　製作時另通過 MZ '+embedded.mz+' 的對話與存讀測試。':'')
}
async function install(i,url){
  const image=new Image()
  image.src=url;await image.decode()
  const model=new Puppet(actors[i],image)
  models[i]=model;real.add(i)
}
async function importFiles(files){
  const errors=[]
  let first=null
  for(const f of files){
    const i=actors.findIndex(a=>f.name.toLowerCase()===a.id+'.png')
    if(i===-1){errors.push('無法辨識 '+f.name);continue}
    const url=URL.createObjectURL(f)
    try{await install(i,url);first??=i}
    catch{errors.push(f.name+' 請選打包完成的 1834 × 2048 PNG，不能直接使用原圖。')}
    finally{URL.revokeObjectURL(url)}
  }
  if(first!==null){actor=first;embedded.mz=null}
  notice(errors.join('　')||(real.size<3?'已匯入 '+real.size+' 位，未匯入的角色顯示參數示意圖。':''))
  refresh();report()
}
async function main(){
  landscape($('world'))
  for(const [i,a] of actors.entries()){
    if(embedded.images?.[a.name])await install(i,'data:image/png;base64,'+embedded.images[a.name])
    else models[i]=new Puppet(a,guide(a))
    card('actors',a.name,i,()=>{actor=i;refresh()})
  }
  if(!real.size)notice('目前顯示示意人偶。持有 MZ 授權者可將 img/pictures/Live2D/ 的三張 PNG 一起拖入此頁，僅供 RPG Maker 遊戲開發。')
  const row=$('thead').insertRow()
  for(const name of ['角色',...presets.map(p=>p.name)]){
    const h=document.createElement('th');h.textContent=name;h.dataset.num=pad(row.children.length);row.append(h)
  }
  presets.forEach((p,i)=>{
    card('expressions',p.name,i,()=>{face=i;refresh()})
    $('slot').add(new Option(i+1,i+1))
  })
  $('slot').onchange=command
  $('speech').oninput=command
  for(const id of ['talk','blink','track'])$(id).onchange=()=>{command();render()}
  Array.from($('zooms').children).forEach((btn,i)=>btn.onclick=()=>{zoom=i;refresh()})
  $('next').onclick=()=>{face=(face+1)%8;refresh()}
  $('play').onclick=()=>{playing=!playing;last=performance.now();refresh()}
  const stage=document.querySelector('.stage')
  stage.onpointermove=e=>{
    const r=stage.getBoundingClientRect()
    gx=2*(e.clientX-r.left)/r.width-1;gy=1-2*(e.clientY-r.top)/r.height
  }
  stage.onpointerleave=()=>{gx=gy=0}
  $('import').onclick=()=>$('files').click()
  $('download').onclick=()=>{
    if(real.has(actor))return
    const a=document.createElement('a')
    a.download=actors[actor].name+'.png'
    a.href=models[actor].image.toDataURL()
    a.click()
  }
  $('files').onchange=async e=>{await importFiles(e.target.files);e.target.value=''}
  document.ondragover=e=>e.preventDefault()
  document.ondrop=e=>{e.preventDefault();importFiles(e.dataTransfer.files)}
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('cmd').textContent);$('copy').textContent='已複製'}
    catch{const sel=getSelection();sel.selectAllChildren($('cmd'));$('copy').textContent=document.execCommand('copy')?'已複製':'請手動複製'}
  }
  refresh();report();requestAnimationFrame(animate)
}
main().catch(e=>notice('載入失敗，請檢查貼圖。'+e.message))
