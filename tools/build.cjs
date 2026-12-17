const esbuild=require('esbuild'), fs=require('node:fs'), path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const actors=require('../src/actors.json')
const {presets}=require('../src/presets.js')
const options=items=>items.flatMap(([value,label])=>['@option '+label,'@value '+value])
const args={
  slot:['槽位','number','1','@min 1','@max 8','@desc 選畫面上的位置。預設 1 在左、2 在右、3 居中。後續操作沿用同一槽。'],
  actor:['角色','select',actors[0].name,'@desc 選擇對應的立繪圖集，與資料庫角色編號分開。',...options(actors.map(a=>[a.name,a.name]))],
  expression:['表情','select','default','@desc 同槽換表情請用「切換表情」，保留位置、視線和嘴型開關。',...options(presets.map((p,i)=>[p.id,'0'+(i+1)+' '+p.name]))],
  x:['水平中心（%）','string','','@desc 留空時第 1、2、3 槽分別在畫面 24%、76%、50%。'],
  y:['頂端位置（px）','number','10','@min -2048','@max 2048','@desc 從畫面頂端往下量。數值愈大，角色愈靠下。'],
  scale:['縮放（%）','number','100','@min 10','@max 300','@desc 100 適合半身對話。三人太擠時可試 75，想看全身可試 38。'],
  enabled:['啟用','boolean','true'],
  gx:['左右（右為正）','number','0','@min -1','@max 1','@decimals 2'],
  gy:['上下（上為正）','number','0','@min -1','@max 1','@decimals 2']
}
const head=['@target MZ','@plugindesc [1.0.0] 動態立繪｜三位 Actor・八種表情','@author Yamamoto Fukurou',
  '@url https://github.com/Colorzuiko/RMMZ_Live2D',
  ...actors.map(a=>'@requiredAssets img/pictures/Live2D/'+a.name)]
const descriptions={
  Show:'在指定槽放入角色。重新顯示會重設該槽的開關、位置與視線。',
  Face:'換掉已出場角色的表情，保留其他設定。',
  Talk:'循環嘴型會跨訊息持續。再執行一次並關閉，就會恢復表情嘴型。',
  Blink:'控制自動眨眼。困倦和俏皮眨眼本身的閉眼仍會保留。',
  Gaze:'先顯示立繪，再設定固定視線。水平、垂直都填 0 可取消跟隨並回正。',
  Hide:'只收起所選槽位，其他角色繼續顯示。',
  Clear:'收起所有立繪。放在最後一條顯示文字之後，讓玩家讀完再退場。'
}
for(const [cmd,label,...keys] of [
  ['Show','顯示立繪','slot','actor','expression','x','y','scale'],
  ['Face','切換表情','slot','expression'],['Talk','持續說話','slot','enabled'],
  ['Blink','自動眨眼','slot','enabled'],['Gaze','設定視線','slot','gx','gy'],
  ['Hide','收起立繪','slot'],['Clear','清空立繪']
]){
  head.push('','@command '+cmd,'@text '+label,'@desc '+descriptions[cmd])
  for(const key of keys){
    const [text,type,value,...spec]=args[key]
    head.push('@arg '+({gx:'x',gy:'y'}[key]||key),'@text '+text,'@type '+type,...spec,'@default '+value)
  }
}
head.push('','@help',
  '【第一次使用】',
  '把三張圖集放到 img/pictures/Live2D/，啟用本插件並重開測試遊戲。',
  '本插件在事件中操作，不用設定全域參數。請關閉共用相同控制碼的插件。',
  '在同一個 NPC 的事件內容中，依序新增以下三條指令。',
  '1. 第 3 頁 → 插件指令 → Live2DPortrait → 顯示立繪。',
  '   槽 1、Actor1_1、開心，其餘欄位保留預設。',
  '2. 第 1 頁 → 顯示文字。臉圖留空，輸入「一起出發吧！」。',
  '3. 第 3 頁 → 插件指令 → Live2DPortrait → 清空立繪。',
  '進入遊戲和 NPC 對話。按確定讀完後，左邊的角色就會消失。','',
  '【直接在顯示文字使用】',
  '以下每一行各放進一條「顯示文字」，最後再加「清空立繪」。',
  ...require('../docs/lesson.json').map(row=>row.text),
  'F1 的 1 是槽位。Actor1_1 是檔名。happy 是表情。',
  '槽位 1～8 的預設水平中心依序為 24、76、50、38、62、12、88、50%。',
  '同槽同角色只換表情。另一位角色放到同一槽會替換前一位。',
  '\\LDF[1,focused] 同槽換表情，保留原位置。',
  '\\SP[1,ON]台詞\\SP[1,OFF] 只在這段文字期間循環嘴型。',
  '\\BL[1,OFF] 停止自動眨眼。\\BL[1,ON] 恢復。',
  '\\SE[1,mouse] 視線跟隨游標。\\SE[1,front] 回正。',
  '\\DE[1] 收起第一槽。\\DE[ALL] 讀到時立即清空。',
  '立繪會跨訊息和存檔保留。退場請明確使用收起或清空。','',
  '【表情】可用編號、英文或中文名稱',
  ...presets.map((p,i)=>'0'+(i+1)+'  '+p.id+'  '+p.name),
  '圖文操作教學請開啟下載包的 docs/guide.html。','',
  '三位 Actor 範例僅供正規使用者用於 RPG Maker 遊戲開發，角色素材不適用 MIT。',
  '原始角色與美術版權歸軟體開發商及原權利人所有。',
  'RPG Maker MZ ©Gotcha Gotcha Games Inc./YOJI OJIMA 2020',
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
  const rows=require('../docs/lesson.json')
  const manual=fs.readFileSync('web/manual.html','utf8')
    .replace('/* LESSON */',()=>JSON.stringify(rows))
    .replace('/* FACES */',()=>JSON.stringify(presets.map(({id,name})=>({id,name}))))
    .replace('/* IMAGES */',()=>JSON.stringify(Array.from({length:rows.length+1},(_,i)=>'lesson-'+(i+1)+'.jpg')))
  fs.writeFileSync('docs/guide.html',manual)
}
console.log('已建置 Live2DPortrait •',actors.length,'位角色 ×',presets.length,'種表情')
