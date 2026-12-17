const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {out}=require('../tools/split.cjs')
const actors=require('../src/actors.json'),{presets}=require('../src/presets.js')
const proof=path.join(out,'validation')
fs.mkdirSync(proof,{recursive:true})
require('./browser.cjs')(async page=>{
  const requests=[]
  page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  page.on('pageerror',e=>console.error(e.message))
  const shot=name=>page.screenshot({path:path.join(proof,name+'.png'),fullPage:true})
  const count=async n=>page.waitForFunction(n=>document.querySelector('#total').textContent===n+' / 24',n)
  await page.goto(pathToFileURL(path.join(out,'測試報告.html')).href)
  await count(24)
  await shot('desktop')
  assert.equal(await page.locator('#expressions button').count(),8)
  for (const [i,a] of actors.entries()){
    await page.locator('#actors button').nth(i).click()
    for(const [j,p] of presets.entries()){
      await page.locator('#expressions button').nth(j).click()
      assert.equal(await page.locator('#cmd').textContent(),'\\F1['+a.name+'_'+p.id+']')
      assert.equal(await page.locator('#emotion').textContent(),p.name)
    }
  }
  await page.locator('#zooms button').nth(2).click()
  await page.locator('#results button').nth(14).click()
  assert.equal(await page.locator('#who').textContent(),'Actor1_2')
  await page.locator('#talk').check()
  await page.locator('#slot').selectOption('2')
  assert.equal(await page.locator('#cmd').textContent(),'\\F2[Actor1_2_surprised]\\SP[2,ON]哇！城裡正在放煙火！\\SP[2,OFF]')
  await page.locator('#speech').fill('走這邊！')
  assert.equal(await page.locator('#cmd').textContent(),'\\F2[Actor1_2_surprised]\\SP[2,ON]走這邊！\\SP[2,OFF]')
  assert.equal(await page.locator('#line').textContent(),'走這邊！')
  await page.locator('#blink').uncheck()
  await page.locator('#track').check()
  assert.match(await page.locator('#cmd').textContent(),/SE\[2,mouse\]/)
  await page.locator('#play').click()
  await page.locator('#next').click()
  await page.locator('#zooms button').first().click()
  await shot('full')
  for(const w of [320,390,768,900,1024,1280]){
    await page.setViewportSize({width:w,height:850})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w)
    if(w===390){
      await page.locator('#zooms button').nth(1).click()
      await shot('mobile')
    }
  }
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
  await count(0)
  await page.setViewportSize({width:1360,height:880})
  await page.locator('#expressions button').nth(3).click()
  await shot('public')
  const download=page.waitForEvent('download')
  await page.locator('#download').click()
  const png=await download
  assert.equal(png.suggestedFilename(),'Actor1_1.png')
  await png.saveAs(path.join(proof,'Actor1_1.png'))
  await page.setInputFiles('#files',path.join(proof,'Actor1_1.png'))
  await count(8)
  await page.setInputFiles('#files',actors.map(a=>path.join(out,'game/img/pictures/Live2D',a.name+'.png')))
  await count(24)
  const lesson=require('../docs/lesson.json')
  for(const file of [path.resolve(__dirname,'../docs/guide.html'),path.join(out,'Live2DPortrait操作教學.html')]){
    await page.goto(pathToFileURL(file).href)
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}}))
    assert.equal(await page.locator('#steps button').count(),5)
    assert.equal(await page.locator('#faces code').count(),8)
    for(let i=0;i<5;i++){
      await page.locator('#scene').evaluate(im=>im.decode())
      assert(await page.locator('#scene').evaluate(im=>im.naturalWidth>0))
      if(i<4){
        await page.locator('#copy').click()
        assert.equal(await page.evaluate(()=>window.copied),lesson[i].text)
      }else{
        assert(await page.locator('#copy').isHidden())
        assert.match(await page.locator('#code').textContent(),/清空立繪/)
      }
      await page.locator('#next').click()
    }
    await page.locator('#steps button').nth(2).click()
    assert.equal(await page.locator('#code').textContent(),lesson[2].text)
    await page.locator('#back').click()
    assert.equal(await page.locator('#code').textContent(),lesson[1].text)
    await shot('guide')
    for(const w of [320,390,768,1024,1360]){
      await page.setViewportSize({width:w,height:850})
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'guide overflow '+w)
    }
  }
  assert.deepEqual(requests,[])
  console.log('HTML 通過 24 組、匯入、指令、6 個視窗寬度、離線檢查')
}).catch(e=>{console.error(e);process.exitCode=1})
