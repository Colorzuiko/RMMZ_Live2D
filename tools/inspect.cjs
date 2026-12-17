// Make an index of the actual responses before assigning the layers.
const {out,folder} = require('./split.cjs')
const fs = require('node:fs'), path = require('node:path'), sharp = require('sharp')
async function inspect(a,g) {
  const dir=folder(a,g)
  if (!fs.existsSync(dir)) return
  const body=g==='body', w=body?220:210, h=body?380:210
  const files=fs.readdirSync(dir).filter(f=>/^[\w-]+\.png$/.test(f))
  const tiles=[]
  for(const [i,file] of files.entries()){
    const img=sharp(path.join(dir,file))
    const {width,height}=await img.metadata()
    const {data,info}=await img.clone().ensureAlpha().raw().toBuffer({resolveWithObject:true})
    let x=width,y=height,r=0,b=0
    for(let j=3;j<data.length;j+=info.channels) if(data[j]>95) {
      const col=(j>>2)%width,row=Math.floor((j>>2)/width)
      x=Math.min(x,col); y=Math.min(y,row); r=Math.max(r,col); b=Math.max(b,row)
    }
    const norm=(v,max)=>Math.round(v/max*1000)
    console.log(a.name,g,file,width,height,[norm(x,width),norm(y,height),norm(r,width),norm(b,height)].join(','))
    tiles.push({input:await img.resize(w,h,{fit:'contain',background:'#00000000'}).png().toBuffer(),left:w*i,top:22})
    tiles.push({input:Buffer.from('<svg width="'+w+'" height="22"><text y="16" x="5" fill="white" font-size="15">'+file+'</text></svg>'),left:w*i,top:0})
  }
  if(files.length) await sharp({create:{width:w*files.length,height:h+22,channels:4,background:'#64798b'}})
    .composite(tiles).png().toFile(path.join(dir,'../'+g+'-sheet.png'))
}
;(async()=>{
  for (const a of require('../src/actors.json')) for (const group of ['body','face']) await inspect(a,group)
})().catch(e=>{console.error(e.message);process.exitCode=1})
