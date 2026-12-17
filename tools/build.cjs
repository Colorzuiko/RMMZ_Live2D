const esbuild=require('esbuild'), fs=require('node:fs'), path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const actors=require('../src/actors.json')
const {presets}=require('../src/presets.js')
const options=items=>items.flatMap(([value,label])=>['@option '+label,'@value '+value])
const args={
  slot:['槽位','number','1','@min 1','@max 8'],
  actor:['角色','select',actors[0].name,...options(actors.map(a=>[a.name,a.name]))],
  expression:['表情','select','default',...options(presets.map((p,i)=>[p.id,'0'+(i+1)+' '+p.name]))],
  x:['水平中心（%）','string','','@desc 留空時第 1、2、3 槽分別在畫面 24%、76%、50%。'],
  y:['頂端位置（px）','number','10','@min -2048','@max 2048'],
  scale:['縮放（%）','number','100','@min 10','@max 300'],
  enabled:['啟用','boolean','true'],
  gx:['左右（右為正）','number','0','@min -1','@max 1','@decimals 2'],
  gy:['上下（上為正）','number','0','@min -1','@max 1','@decimals 2']
}
const head=['@target MZ','@plugindesc [1.0.0] 動態立繪｜三位 Actor・八種表情','@author Yamamoto Fukurou',
  '@url https://github.com/Colorzuiko/RMMZ_Live2D',
  ...actors.map(a=>'@requiredAssets img/pictures/Live2D/'+a.name)]
for(const [cmd,label,...keys] of [
  ['Show','顯示立繪','slot','actor','expression','x','y','scale'],
  ['Face','切換表情','slot','expression'],['Talk','持續說話','slot','enabled'],
  ['Blink','自動眨眼','slot','enabled'],['Gaze','設定視線','slot','gx','gy'],
  ['Hide','收起立繪','slot'],['Clear','清空立繪']
]){
  head.push('','@command '+cmd,'@text '+label)
  for(const key of keys){
    const [text,type,value,...spec]=args[key]
    head.push('@arg '+({gx:'x',gy:'y'}[key]||key),'@text '+text,'@type '+type,...spec,'@default '+value)
  }
}
head.push('','@help','三位 Actor 範例僅供正規使用者用於 RPG Maker 遊戲開發，角色素材不適用 MIT。',
  '原始角色與美術版權歸軟體開發商及原權利人所有。',
  'RPG Maker MZ ©Gotcha Gotcha Games Inc./YOJI OJIMA 2020',
  '請放入打包後的貼圖至 img/pictures/Live2D/，請勿使用未拆分的原圖。',
  '本版只有原圖角度。請關閉其他使用相同控制碼的插件。',
  '\\F1[Actor1_1_happy]\\SP[1,ON]出發吧！\\SP[1,OFF]',
  '\\F2[Actor1_2_04]\\LDF[1,focused]等一下。',
  '\\F3[Actor1_4_surprised]那是什麼？',
  '\\BL[1,OFF] 停止自動眨眼。\\BL[1,ON] 恢復。',
  '\\SE[1,mouse] 視線跟隨游標。\\SE[1,front] 回正。',
  '\\DE[1] 收起第一槽。\\DE[ALL] 清空。立繪會跨訊息保留。',
  ...presets.map((p,i)=>'0'+(i+1)+'  '+p.id+'  '+p.name),
  'MIT License © 2026 Yamamoto Fukurou。素材授權另計。')
const banner='/*:\n'+head.map(s=>(' * '+s).trimEnd()).join('\n')+'\n */\n/*\n'+fs.readFileSync('LICENSE','utf8')+'\n*/'
const config={bundle:true,format:'iife',charset:'utf8',target:'chrome85',legalComments:'none'}
esbuild.buildSync({...config,entryPoints:['src/plugin.js'],banner:{js:banner},outfile:'js/plugins/Live2DPortrait.js'})
if(!process.argv.includes('--plugin')){
  const js=esbuild.buildSync({...config,entryPoints:['web/app.js'],write:false}).outputFiles[0].text
  const html=fs.readFileSync('web/template.html','utf8')
    .replace('/* STYLE */',()=>fs.readFileSync('web/style.css','utf8'))
    .replace('/* APP */',()=>js.replace(/<\/script/gi,'<\\/script'))
  fs.writeFileSync('index.html',html)
}
console.log('已建置 Live2DPortrait •',actors.length,'位角色 ×',presets.length,'種表情')
