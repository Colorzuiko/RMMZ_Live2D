const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {game}=require('./pack.cjs')
const {out}=require('./split.cjs')
const actors=require('../src/actors.json')
const {width,height}=require('../src/atlas.cjs')
const root=path.resolve(__dirname,'..')
const plugin='js/plugins/Live2DPortrait.js'
const proof=path.join(out,'validation','mz.json')
const images={}
fs.mkdirSync(game,{recursive:true})
for(const actor of actors){
  const file=path.join(game,actor.name+'.png')
  if(!fs.existsSync(file))fs.copyFileSync(path.join(root,'img/pictures/Live2D',actor.name+'.png'),file,fs.constants.COPYFILE_EXCL)
  const bytes=fs.readFileSync(file)
  if(bytes.readUInt32BE(16)!==width || bytes.readUInt32BE(20)!==height)throw Error(actor.name+' 貼圖尺寸不符')
  images[actor.name]=bytes.toString('base64')
}
const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,plugin)))
for(const image of Object.values(images))hash.update(image,'base64')
const tested=fs.existsSync(proof)?JSON.parse(fs.readFileSync(proof)):null
const data={images,mz:tested?.digest===hash.digest('hex')?tested.mz:null}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
  .replace('href="docs/guide.html"','href="Live2DPortrait操作教學.html"')
const manual=fs.readFileSync(path.join(root,'docs/guide.html'),'utf8')
  .replace(/lesson-[1-5]\.jpg/g,name=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(root,'docs',name),'base64'))
fs.writeFileSync(path.join(out,'Live2DPortrait操作教學.html'),manual)
const target=path.join(out,'測試報告.html')
if(!html.includes('id="data">{}</script>'))throw Error('請先重新建置 index.html')
fs.writeFileSync(target,html.replace('id="data">{}</script>',()=>'id="data">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>'))
const install=path.join(out,'game',plugin)
fs.mkdirSync(path.dirname(install),{recursive:true})
fs.copyFileSync(path.join(root,plugin),install)
fs.copyFileSync(path.join(root,'img/pictures/Live2D/README.md'),path.join(game,'README.md'))
console.log('本機報告含角色貼圖，請勿提交。',target)
