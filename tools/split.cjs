// Production only. No secret, API call, or source image belongs in the player.
const fs = require('node:fs'), path = require('node:path')
const sharp = require('sharp')
const actors = require('../src/actors.json')
const out = path.resolve(process.env.RIG_HOME || 'local')
const model = 'gemini-nano-banana-3'
const groups = {
  body: {
    body: 'Body from the neck to the soles including neck, collar, all clothing, entire cape, accessories and limbs. NO head, NO hair. Fill only the small portion of neck and collar hidden by the jaw.',
    rear: 'Only the back mass of hair BEHIND the face, including all long back hair if present. Complete hair behind face. No face, ears, fringe, clothes or body.',
    head: 'The complete skin of the head including both ears, nose, and any earrings. Fill skin under bangs. BLANK face, remove BOTH eyes, eyebrows and mouth. NO hair, NO neck or clothing.',
    fringe: 'Only front hair, bangs, sideburns, hair ornaments and any foreground braid over the face or clothes. Preserve exact edges against the face. No skin, back hair, ears, clothes or eyes.'
  },
  face: {
    brows: 'Both original eyebrows only, complete hidden portions',
    whites: 'Both white sclera shapes only, empty, fully white under irises, no black outline',
    iris: 'Both colored irises with pupils and their original reflections and highlights, complete round shapes, no sclera or lashes',
    lashes: 'The original dark eyelash line art of BOTH open eyes including upper and lower eyelids and crease lines, no iris or white or skin',
    shut: 'A pair of clean closed eyelid lines at the original eye positions for a blink. Only the two closed lashes, no skin or eyes',
    lips: 'The original mouth alone including its outline, no surrounding skin, nose or chin'
  }
}
const folder = (actor, group) => path.join(out, 'raw', actor.name, group)
async function reference(actor, group) {
  const dir = process.env.RTP_DIR || 'RTP'
  const file = path.join(dir, actor.name + '.png')
  const img = sharp(file, {limitInputPixels: 16e6}).ensureAlpha()
  const {width, height, format} = await img.metadata()
  if (format !== 'png' || width !== actor.width || height !== actor.height)
    throw Error(actor.name + ' 圖片不符，請核對全身圖尺寸')
  const [left, top, size] = actor.crop
  if (group === 'face') return img.extract({left,top,width:size,height:size}).resize(1024,1024).png().toBuffer()
  // Keep original aspect and leave a margin around the extremities.
  return img.resize(864,1536,{fit:'contain',background:'#00000000'}).png().toBuffer()
}
function request(group, image) {
  const list = Object.values(groups[group])
  const prompt = 'Extract exactly ' + list.length + ' separate transparent RGBA PNG layers for one Live2D puppet from this single RPG character illustration. One image per item in listed order, showing ONLY that part. All output layers must be registered at the EXACT input pixel coordinates, canvas size, angle and proportions. No pose or view changes, do not rotate, re-center, crop, enlarge, mirror, redraw the style or combine into a sheet. Keep original colors and crisp outlines. Invisible pixels must be transparent. No labels, shadows, backgrounds or guides. ' + list.map((item,i)=> '('+(i+1)+') '+item).join(' ')
  return {model, store:false, input:[{type:'image',mime_type:'image/png',data:image.toString('base64')},{type:'text',text:prompt}],
    generation_config:{thinking_level:'high'}, response_format:{type:'image',mime_type:'image/png',background:'transparent',image_size:'1K',aspect_ratio:group === 'face' ? '1:1' : '9:16'}}
}
async function run(actor, group, live) {
  const dest = folder(actor,group), names = Object.keys(groups[group])
  const ref = await reference(actor,group)
  const label = actor.name + ' / ' + group
  if (!live) return console.log('DRY RUN',label, names.join(', '),fs.existsSync(dest)?'已有紀錄':'尚未送出')
  const key = process.env.GEMINI_API_KEY
  if (!key) throw Error('請在本機設定 GEMINI_API_KEY')
  fs.mkdirSync(path.dirname(dest), {recursive:true})
  if (fs.existsSync(dest)) throw Error(label+' 已有紀錄，跳過以避免重複計費')
  fs.mkdirSync(dest)
  fs.writeFileSync(path.join(dest,'reference.png'),ref)
  console.log('Request',label)
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{
    method:'POST', redirect:'error', signal:AbortSignal.timeout(600000),
    headers:{'Content-Type':'application/json','Api-Revision':'2026-05-20','x-goog-api-key':key},
    body:JSON.stringify(request(group,ref))
  })
  if (!res.ok) throw Error('Gemini HTTP '+res.status+'，請查 AI Studio 帳務、金鑰與模型權限')
  const data = await res.json()
  const images = (data.steps || []).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(b=>b.type==='image' && b.data)
  const match = images.length === names.length
  for (const [i,part] of images.entries()) {
    const buf=Buffer.from(part.data,'base64')
    const meta=await sharp(buf).metadata()
    if (meta.format!=='png') throw Error(label+' 回傳非 PNG')
    const name=(match?names[i]:'review_'+i)+'.png'
    fs.writeFileSync(path.join(dest,name),buf,{flag:'wx'})
    console.log(label,name,meta.width,meta.height,meta.hasAlpha?'RGBA':'缺 alpha')
  }
  fs.writeFileSync(path.join(dest,'receipt.json'),JSON.stringify({model,group,requested:names,received:images.length,usage:data.usage},null,2))
  if (!match) throw Error(label+' 回傳張數有異，請人工辨認 review_*，勿自動重送')
}
async function main() {
  const args = process.argv.slice(2)
  const [name, group='all', flag] = args
  const actor=actors.find(a=>a.name===name)
  if (!actor || !['body','face','all'].includes(group) || (flag && flag!=='--send') || args.length>3)
    throw Error('node tools/split.cjs Actor1_1 body|face|all [--send]')
  for (const g of (group==='all'?['body','face']:[group])) await run(actor,g,flag==='--send')
}
if (require.main===module) main().catch(e=>{console.error(e.message,e.cause?.code||'');process.exitCode=1})
module.exports={groups,folder,out,request,reference}
