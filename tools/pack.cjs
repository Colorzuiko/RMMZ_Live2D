const fs = require('node:fs'), path = require('node:path')
const sharp = require('sharp')
const actors = require('../src/actors.json')
const {width,height,regions,frame}=require('../src/atlas.cjs')
const {folder,out,groups}=require('./split.cjs')
const clear={r:0,g:0,b:0,alpha:0}
const canvas=(w,h)=>sharp({create:{width:w,height:h,channels:4,background:clear}})
const game=path.join(out,'game','img','pictures','Live2D')

async function part(actor, name) {
  const group=Object.hasOwn(groups.body,name)?'body':'face'
  const file=path.join(folder(actor,group),name+'.png')
  const [, ,w,h]=regions[name]
  const source=sharp(file)
  const m=await source.metadata()
  if (!m.hasAlpha || m.format!=='png' || Math.abs(m.width/m.height-(group==='body'?9/16:1))>.015)
    throw Error(file+' 需透明 PNG 並與參考圖等比例')
  const stats=await source.stats()
  if(stats.channels.at(-1).min>8 || stats.channels.at(-1).max<100) throw Error(file+' 未檢出有效透明部件')
  // Convert the full Gemini canvas to the rig's local crop. Allow transparent
  // margins beyond the source. Optional manual corrections are in actor px.
  const [x,y,size]=frame(actor,name)
  const [ox,oy,span]=frame(actor,group==='body'?'body':'head')
  const [dx,dy,scale=1]=actor.adjust?.[name]||[0,0]
  const k=w/size
  const left=Math.round((ox-x+dx)*k),top=Math.round((oy-y+dy)*k)
  const sw=Math.round(span*k*scale),sh=Math.round(sw*m.height/m.width)
  const sx=Math.max(0,-left), sy=Math.max(0,-top)
  const input=await source.resize(sw,sh,{fit:'fill'}).extract({left:sx,top:sy,
    width:Math.min(sw-sx,w-Math.max(0,left)),height:Math.min(sh-sy,h-Math.max(0,top))}).png().toBuffer()
  const data=await canvas(w,h).composite([{input,left:Math.max(0,left),top:Math.max(0,top)}]).raw().toBuffer()
  // Remove faint speckles in the generated alpha. If a lash layer also
  // contains the brows, erase the duplicate using the aligned brow mask.
  let brow
  if(name==='lashes'&&actor.eraseBrows){
    const original=await part(actor,'brows')
    brow=await sharp(original).extractChannel(3).blur(1.3).raw().toBuffer()
  }
  for(let i=0;i<w*h;i++){
    const u=i%w,v=Math.floor(i/w)
    if(!u||!v||u===w-1||v===h-1||data[i*4+3]<12 || (brow&&brow[i]>8)) {
      data.writeUInt32LE(0,i*4)
      continue
    }
    const px=x+u/k,py=y+v/k
    if(name==='head'&&py>actor.neckLimit) data.writeUInt32LE(0,i*4)
    if(name==='fringe'&&actor.fringeLimit){
      const line=actor.fringeLimit, j=line.findIndex(([end])=>px<=end)
      if(j>0){
        const [u0,v0]=line[j-1], [u1,v1]=line[j]
        if(py>v0+(px-u0)*(v1-v0)/(u1-u0)) data.writeUInt32LE(0,i*4)
      }
    }
  }
  return sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer()
}

async function pack(actor) {
  const layers=[]
  for(const [name,[left,top]] of Object.entries(regions)) {
    const input=await part(actor,name)
    const {channels}=await sharp(input).stats()
    if(channels[3].max<100) throw Error(actor.name+' / '+name+' 超出裁切範圍')
    layers.push({input,left,top})
  }
  const file=path.join(game,actor.name+'.png')
  fs.mkdirSync(game,{recursive:true})
  const info=await canvas(width,height).composite(layers).png().toFile(file+'.tmp')
  fs.renameSync(file+'.tmp',file)
  console.log(actor.name, layers.length+' 部件',info.width+'×'+info.height,info.size+' bytes')
}
if (require.main===module) (async()=>{
  const name=process.argv[2]
  const list=actors.filter(a=>!name||a.name===name)
  if(!list.length)throw Error('找不到角色 '+name)
  for(const a of list) await pack(a)
})().catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={pack,game}
