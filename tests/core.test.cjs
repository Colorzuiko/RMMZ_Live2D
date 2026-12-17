const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const actors=require('../src/actors.json')
const {presets,resolveFace}=require('../src/presets.js')
const {regions,width,height,frame}=require('../src/atlas.cjs')
const {groups,request}=require('../tools/split.cjs')
test('exactly the eight presets, with numeric and Chinese aliases',()=>{
  assert.deepEqual(presets.map(p=>p.id),['default','happy','focused','amused','sleepy','shy','surprised','smug'])
  presets.forEach((p,i)=>{
    assert.equal(resolveFace(p.name),p)
    assert.equal(resolveFace('0'+(i+1)),p)
    assert.equal(resolveFace(p.id.toUpperCase()),p)
    assert(Object.values(p.params).every(Number.isFinite))
  })
  for(const x of ['09',60,'',-1,'__proto__'])assert.equal(resolveFace(x),undefined)
})
test('ten layers occupy distinct atlas regions for each rig',()=>{
  assert.deepEqual(actors.map(a=>a.name),['Actor1_1','Actor1_2','Actor1_4'])
  const items=Object.entries(regions)
  assert.equal(items.length,10)
  assert.deepEqual(Object.keys({...groups.body,...groups.face}).sort(),Object.keys(regions).sort())
  for(const [i,[key,[x,y,w,h]]] of items.entries()){
    assert(x>=0&&y>=0&&w+x<=width&&y+h<=height)
    for(const [,[u,v,sw,sh]] of items.slice(0,i))assert(x>=u+sw||u>=x+w||y>=v+sh||v>=y+h)
    for(const actor of actors){
      const [px,py,pw,ph]=frame(actor,key)
      assert(Math.abs(pw/ph-w/h)<.001)
      for(const [ex,ey] of actor.eyes)assert(px<ex&&px+pw>ex&&py<ey&&py+ph>ey)
    }
  }
})
test('offline payload contract, no credential inside JSON',()=>{
  for(const group of Object.keys(groups)){
    const payload=request(group,Buffer.from('reference'))
    assert.equal(payload.model,'gemini-nano-banana-3')
    assert.equal(payload.store,false)
    assert.equal(payload.response_format.background,'transparent')
    assert.equal(payload.response_format.aspect_ratio,group==='body'?'9:16':'1:1')
    assert(!JSON.stringify(payload).includes('api-key'))
  }
})
test('public runtime is offline and excludes production inputs',()=>{
  const html=fs.readFileSync('index.html','utf8'),plugin=fs.readFileSync('js/plugins/Live2DPortrait.js','utf8')
  assert(html.includes('id="data">{}</script>'))
  assert.equal((plugin.match(/@requiredAssets/g)||[]).length,3)
  for(const s of [html,plugin]){
    assert.doesNotMatch(s,/generativelanguage|GEMINI_API_KEY|data:image\/png;base64,[a-zA-Z0-9+/]{150}|\/Users\//)
  }
})
test('README, plugin help and offline guide teach the tested event verbatim',()=>{
  const rows=require('../docs/lesson.json')
  const readme=fs.readFileSync('README.md','utf8')
  const help=fs.readFileSync('js/plugins/Live2DPortrait.js','utf8').split(' * @help')[1].split(' */')[0]
  const guide=fs.readFileSync('docs/guide.html','utf8')
  for(const {text} of rows){
    assert(readme.includes('\n'+text+'\n'))
    assert(help.includes(' * '+text+'\n'))
    assert(guide.includes(JSON.stringify(text)))
  }
  for(let i=1;i<=rows.length+1;i++){
    const file='lesson-'+i+'.jpg'
    assert(guide.includes(file)&&readme.includes('docs/'+file))
    assert(fs.statSync('docs/'+file).size>0)
  }
})
