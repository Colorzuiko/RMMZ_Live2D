// Run the actual event list through Game_Interpreter, including the final
// plugin command. The optional backdrop is drawn only for tutorial captures.
const assert=require('node:assert/strict')
const path=require('node:path')
const lesson=require('../docs/lesson.json')
const esbuild=require('esbuild')

module.exports=async(page,proof,ready)=>{
  // The first exercise has no escape codes, just Show, Show Text and Clear.
  await page.evaluate(()=>{
    const name='Live2DPortrait'
    const args={slot:'1',actor:'Actor1_1',expression:'happy',x:'',y:'10',scale:'100'}
    $gameMap._interpreter.setup([
      {code:357,indent:0,parameters:[name,'Show','顯示立繪',args]},
      {code:101,indent:0,parameters:['',0,0,2,'劍士']},
      {code:401,indent:0,parameters:['一起出發吧！']},
      {code:357,indent:0,parameters:[name,'Clear','清空立繪',{}]},
      {code:0,indent:0,parameters:[]}
    ])
  })
  await ready(1)
  await page.waitForFunction(()=>{
    const win=SceneManager._scene._messageWindow
    return win.pause&&!win._waitCount&&$gameMessage.speakerName()==='劍士'
  })
  const first=await page.evaluate(()=>Live2DPortrait.status(1))
  assert(first.face==='happy'&&first.x===24&&first.scale===100)
  await page.keyboard.down('Enter')
  await ready(0)
  await page.keyboard.up('Enter')
  await page.waitForFunction(()=>SceneManager._scene._messageWindow.isClosed())
  const entry=path.join(__dirname,'../web/scenery.js')
  const js=esbuild.buildSync({entryPoints:[entry],bundle:true,format:'iife',
    globalName:'LessonArt',write:false}).outputFiles[0].text
  await page.addScriptTag({content:js})
  await page.evaluate(rows=>{
    const scene=SceneManager._scene
    const sky=new Bitmap(376,336)
    LessonArt.landscape(sky.canvas)
    sky.baseTexture.update()
    sky.smooth=false
    const sprite=new Sprite(sky)
    sprite.scale.set(Graphics.width/376,Graphics.height/336)
    scene.addChildAt(sprite,scene.getChildIndex(scene._portraitLabStage))
    window.lessonBackdrop=sprite
    const events=rows.flatMap(row=>[
      {code:101,indent:0,parameters:['',0,0,2,row.name]},
      {code:401,indent:0,parameters:[row.text]}
    ])
    events.push({code:357,indent:0,parameters:['Live2DPortrait','Clear','清空立繪',{}]},
      {code:0,indent:0,parameters:[]})
    $gameMap._interpreter.setup(events)
  },lesson)
  const expected=[['happy'],['focused','amused'],['focused','amused','surprised'],['focused','smug']]
  for(const [i,row] of lesson.entries()){
    await page.waitForFunction(name=>{
      const msg=SceneManager._scene._messageWindow
      return $gameMessage.speakerName()===name&&msg.pause&&!msg._waitCount
    },row.name)
    await ready(expected[i].length)
    await page.keyboard.up('Enter')
    await page.waitForFunction(()=>[...SceneManager._scene._portraitLabStage.views.values()].every(s=>{
      const phase=(s.tick/60+s.slot*.63)%3.85
      return Math.abs(phase-2.62)>.24
    }))
    const slots=await page.evaluate(()=>[1,2,3].map(s=>Live2DPortrait.status(s)).filter(Boolean))
    assert.deepEqual(slots.map(s=>s.face),expected[i])
    assert(!slots[0].talk)
    if(i===2)assert(slots[2].follow)
    await page.screenshot({path:path.join(proof,'lesson-'+(i+1)+'.png')})
    await page.keyboard.down('Enter')
  }
  await ready(0)
  await page.keyboard.up('Enter')
  await page.waitForFunction(()=>SceneManager._scene._messageWindow.isClosed())
  await page.screenshot({path:path.join(proof,'lesson-5.png')})
  await page.evaluate(()=>$gameMessage.add('\\F1[Actor1_1_happy]我找到路了！\\!\\LDF[1,surprised]咦？橋斷了！'))
  for(const id of ['happy','surprised']){
    await page.waitForFunction(id=>{
      const win=SceneManager._scene._messageWindow
      return win.pause&&!win._waitCount&&Live2DPortrait.status(1)?.face===id
    },id)
    await page.keyboard.down('Enter')
    await page.waitForFunction(()=>!SceneManager._scene._messageWindow.pause)
    await page.keyboard.up('Enter')
  }
  await page.evaluate(()=>Live2DPortrait.clear())
  await ready(0)
  await page.evaluate(()=>{
    const sprite=window.lessonBackdrop
    sprite.parent.removeChild(sprite)
    sprite.destroy()
    delete window.lessonBackdrop
  })
  // A second event uses the editor's command parameters instead of text codes.
  const state=await page.evaluate(()=>{
    const a=Live2DPortrait
    const run=(name,args={})=>PluginManager.callCommand(new Game_Interpreter(),'Live2DPortrait',name,{slot:'1',...args})
    run('Show',{actor:'Actor1_1',expression:'default',x:'24',y:'10',scale:'90'})
    run('Gaze',{x:'0.6',y:'0'})
    run('Talk',{enabled:'true'})
    const talking=a.status(1)
    run('Talk',{enabled:'false'})
    run('Blink',{enabled:'false'})
    run('Face',{expression:'focused'})
    const focused=a.status(1)
    run('Hide')
    return [talking,focused,a.status(1)]
  })
  assert(state[0].talk&&state[0].gx===.6&&state[0].x===24&&state[0].y===10&&state[0].scale===90)
  assert(state[1].face==='focused'&&!state[1].blink&&!state[1].talk)
  assert.equal(state[2],null)
  console.log('教學通過 4 條顯示文字與清空立繪、7 項插件指令')
}
