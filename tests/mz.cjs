const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const actors=require('../src/actors.json')
const {presets}=require('../src/presets.js')
const {out}=require('../tools/split.cjs')
const withBrowser=require('./browser.cjs')
const root=path.resolve(__dirname,'..')
const mz=process.env.MZ_DATA||path.join(require('node:os').homedir(),'Library/Application Support/Steam/steamapps/common/RPG Maker MZ/RPGMZ.app/Contents/Resources/newdata')
const file='js/plugins/Live2DPortrait.js'
if(!fs.existsSync(path.join(mz,'js/rmmz_core.js')))throw Error('請設定 MZ_DATA 指向未加密的 MZ 範本根目錄')
const proof=path.join(out,'validation')
fs.mkdirSync(proof,{recursive:true})
withBrowser(async page=>{
  const missed=[]
  await page.setViewportSize({width:1280,height:720})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url())
    if(url.origin!=='http://mz.localhost')return route.abort()
    const name=decodeURIComponent(url.pathname.slice(1))
    if(name.split('/').includes('..')||name.includes('\\'))return route.abort()
    if(name==='js/plugins.js')return route.fulfill({contentType:'text/javascript',body:'var $plugins=[{name:"Live2DPortrait",status:true,parameters:{}}];'})
    if(name==='favicon.ico')return route.fulfill({status:204})
    const base=name===file?root:name.startsWith('img/pictures/Live2D/')?path.join(out,'game'):mz
    const full=path.join(base,name)
    if(name==='data/System.json'){
      const d=JSON.parse(fs.readFileSync(full))
      d.advanced={windowOpacity:192,picturesUpperLimit:100,screenScale:1,...d.advanced,
        screenWidth:1280,screenHeight:720,uiAreaWidth:1280,uiAreaHeight:720}
      return route.fulfill({json:d})
    }
    if(!fs.existsSync(full)){missed.push(name);console.error('Missing',name);return route.fulfill({status:404,body:''})}
    await route.fulfill({path:full})
  })
  await page.goto('http://mz.localhost/index.html')
  await page.waitForFunction(()=>typeof Scene_Title!=='undefined'&&SceneManager._scene instanceof Scene_Title&&SceneManager._scene.isStarted()).catch(async e=>{console.error(await page.locator('body').innerText());throw e})
  await page.evaluate(()=>{DataManager.setupNewGame();SceneManager.goto(Scene_Map)})
  await page.waitForFunction(()=>SceneManager._scene instanceof Scene_Map&&SceneManager._scene.isStarted())
  const names=actors.map(a=>a.name)
  const result=await page.evaluate(()=>{
    const a=Live2DPortrait
    return {mz:Utils.RPGMAKER_VERSION,actors:a.characters(),faces:a.expressions().map(p=>p.id)}
  })
  assert.deepEqual(result.actors,names)
  assert.deepEqual(result.faces,presets.map(p=>p.id))
  console.log(result)
  const ready=async n=>page.waitForFunction(n=>{
    const v=SceneManager._scene._portraitLabStage.views
    return v.size===n&&[...v.values()].every(s=>s.model&&s.tick>4&&s.lastFace===Live2DPortrait.status(s.slot).face)
  },n)
  await page.evaluate(()=>{
    $gameMessage.add('\\F1[Actor1_1_happy]\\F2[Actor1_2_04]\\F3[Actor1_4_surprised]\\SE[2,mouse]\\SP[1,ON]天亮了，一起出發吧！')
  })
  await ready(3)
  await page.waitForFunction(()=>SceneManager._scene._messageWindow.pause)
  assert.deepEqual(await page.evaluate(()=>[1,2,3].map(i=>Live2DPortrait.status(i).face)),['happy','amused','surprised'])
  assert(await page.evaluate(()=>Live2DPortrait.status(1).talk))
  assert(await page.evaluate(()=>Live2DPortrait.status(2).follow))
  await page.screenshot({path:path.join(proof,'dialogue.png')})
  await page.waitForFunction(()=>SceneManager._scene._messageWindow._waitCount===0)
  await page.keyboard.down('Enter')
  await page.waitForFunction(()=>!$gameMessage.isBusy())
  await page.keyboard.up('Enter')
  await page.evaluate(()=>{
    const invoke=(cmd,args)=>PluginManager.callCommand(new Game_Interpreter(),'Live2DPortrait',cmd,args)
    invoke('Talk',{slot:'1',enabled:'false'})
    invoke('Gaze',{slot:'2',x:'-0.6',y:'0.25'})
    for(let slot=1;slot<=3;slot++)invoke('Blink',{slot:String(slot),enabled:'false'})
  })
  assert.equal(await page.evaluate(()=>Live2DPortrait.status(2).gx),-.6)
  const hashes=[new Set(),new Set(),new Set()]
  for(const p of presets){
    await page.evaluate(id=>{
      for(let i=1;i<=3;i++)PluginManager.callCommand(new Game_Interpreter(),'Live2DPortrait','Face',{slot:String(i),expression:id})
    },p.id)
    await ready(3)
    const rows=await page.evaluate(()=>[1,2,3].map(i=>{
      const v=SceneManager._scene._portraitLabStage.views.get(i)
      const pixels=v.bitmap.context.getImageData(0,0,v.bitmap.width,Math.floor(v.bitmap.height*.47)).data
      let h=0,count=0
      for(let j=0;j<pixels.length;j+=4)if(pixels[j+3]>100){count++;h=(h*31+pixels[j])|0}
      return [v.lastFace,count,h]
    }))
    rows.forEach(([face,count,h],i)=>{assert.equal(face,p.id);assert(count>1000);hashes[i].add(h)})
  }
  hashes.forEach(values=>assert.equal(values.size,8))
  assert(await page.evaluate(()=>{
    const a=Live2DPortrait
    if(a.face(1,9)||a.face(1,60)||a.show(9,'Actor1_1')||a.show(1,'missing'))return false
    const saved=JsonEx.stringify(DataManager.makeSaveContents())
    a.clear()
    DataManager.extractSaveContents(JsonEx.parse(saved))
    return a.status(3).face==='smug'&&!a.status(1).talk&&!a.status(1).blink
  }))
  await ready(3)
  await page.evaluate(()=>{$gameMessage.add('\\LDF[1,sleepy]\\DE[2]慢一點。')})
  await ready(2)
  assert.equal(await page.evaluate(()=>Live2DPortrait.status(1).face),'sleepy')
  await page.waitForFunction(()=>SceneManager._scene._messageWindow.pause&&!SceneManager._scene._messageWindow._waitCount)
  await page.keyboard.down('Enter')
  await page.waitForFunction(()=>!$gameMessage.isBusy())
  await page.keyboard.up('Enter')
  await page.evaluate(()=>Live2DPortrait.clear())
  await ready(0)
  assert(await page.evaluate(()=>{
    const call=(cmd,args)=>PluginManager.callCommand(new Game_Interpreter(),'Live2DPortrait',cmd,args)
    call('Show',{slot:'1',actor:'Actor1_2',expression:'happy',x:'',y:'0',scale:'100'})
    return Live2DPortrait.status(1).face==='happy'
  }))
  await ready(1)
  await page.evaluate(()=>Live2DPortrait.show(1,'Actor1_4','amused'))
  await page.waitForFunction(()=>SceneManager._scene._portraitLabStage.views.get(1)?.lastFace==='amused')
  await page.evaluate(()=>Live2DPortrait.clear())
  await ready(0)
  await require('./lesson.cjs')(page,proof,ready)
  assert.deepEqual(missed,[])
  const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,file)))
  for(const name of names)hash.update(fs.readFileSync(path.join(out,'game/img/pictures/Live2D',name+'.png')))
  fs.writeFileSync(path.join(proof,'mz.json'),JSON.stringify({...result,rendered:hashes.map(h=>h.size),save:true,dialogue:true,digest:hash.digest('hex')},null,2))
  console.log('MZ 通過 24 組、文字控制、插件指令、替換、存讀與清除')
}).catch(e=>{console.error(e);process.exitCode=1})
