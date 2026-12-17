import actors from './actors.json'
import {presets,resolveFace} from './presets'
import {Puppet,pose} from './puppet'

const plugin='Live2DPortrait'
const getActor=name=>actors.find(a=>a.id===String(name).trim().toLowerCase())
const getSlot=n=>Number.isInteger(+n)&&+n>=1&&+n<=8
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const state=()=>($gameScreen._portraitLab ||= {})
const slots=[24,76,50,38,62,12,88,50]
const api={
  characters:()=>actors.map(a=>a.name),
  expressions:()=>presets.map(({id,name})=>({id,name})),
  show(slot,name,face='default',x=slots[slot-1],y=10,scale=100){
    const actor=getActor(name), expr=resolveFace(face)
    if(!getSlot(slot)||!actor||!expr||![+x,+y,+scale].every(Number.isFinite))return false
    state()[+slot]={actor:actor.id,face:expr.id,x:+x,y:+y,scale:clamp(+scale,10,300),blink:true,talk:false,gx:0,gy:0}
    return true
  },
  face(slot,face){
    const expr=resolveFace(face)
    if(!getSlot(slot)||!state()[+slot]||!expr)return false
    state()[+slot].face=expr.id
    return true
  },
  talk(slot,on){
    if(!getSlot(slot)||!state()[+slot])return false
    state()[+slot].talk=on===true||on==='true'
    return true
  },
  blink(slot,on){
    if(!getSlot(slot)||!state()[+slot])return false
    state()[+slot].blink=on===true||on==='true'
    return true
  },
  gaze(slot,x,y){
    if(!getSlot(slot)||!state()[+slot]||![+x,+y].every(Number.isFinite))return false
    Object.assign(state()[+slot],{gx:clamp(+x,-1,1),gy:clamp(+y,-1,1),follow:false})
    return true
  },
  follow(slot,on){
    if(!getSlot(slot)||!state()[+slot])return false
    state()[+slot].follow=on===true||on==='true'
    return true
  },
  status(slot){return getSlot(slot)&&state()[+slot]?{...state()[+slot]}:null},
  hide(slot){
    if(!getSlot(slot))return false
    return delete state()[+slot]
  },
  clear(){ $gameScreen._portraitLab={} }
}
window.Live2DPortrait=api
const commands={
  Show:a=>api.show(a.slot,a.actor,a.expression,a.x===''?undefined:a.x,a.y,a.scale),
  Face:a=>api.face(a.slot,a.expression),
  Talk:a=>api.talk(a.slot,a.enabled),
  Blink:a=>api.blink(a.slot,a.enabled),
  Gaze:a=>api.gaze(a.slot,a.x,a.y),
  Hide:a=>api.hide(a.slot),
  Clear:()=>api.clear()
}
for(const [cmd,fn] of Object.entries(commands))PluginManager.registerCommand(plugin,cmd,fn)

// The text cursor runs each control code once. MZ's text measurement pass
// advances over the arguments without starting an animation.
const original=Window_Message.prototype.processEscapeCharacter
Window_Message.prototype.processEscapeCharacter=function(code,text){
  const tail=text.text.slice(text.index)
  const show=code==='F'&&/^([1-8])\[([^\]\n]*)\]/.exec(tail)
  const pair=['LDF','SP','BL','DE','SE'].includes(code)&&/^\[([^\]\n]*)\]/.exec(tail)
  if(!show&&!pair)return original.call(this,code,text)
  text.index+=(show||pair)[0].length
  if(text.drawing===false)return
  if(show){
    const [,n,raw]=show
    if(!raw)return void api.hide(n)
    const value=raw.trim().toLowerCase()
    const actor=actors.find(a=>value===a.id||value.startsWith(a.id+'_'))
    const face=actor&&(value.slice(actor.id.length+1)||'default')
    if(actor&&resolveFace(face)){
      if(state()[n]?.actor===actor.id)api.face(n,face)
      else api.show(n,actor.id,face)
      return
    }
  }else{
    const [n,arg]=pair[1].split(',').map(s=>s.trim())
    if(code==='LDF'&&api.face(n,arg))return
    if(code==='DE'&&n.toUpperCase()==='ALL')return api.clear()
    if(code==='DE'&&api.hide(n))return
    if(code==='SE'&&/^mouse$/i.test(arg)&&api.follow(n,true))return
    if(code==='SE'&&/^front$/i.test(arg)&&api.gaze(n,0,0))return
    if(/^(ON|OFF)$/i.test(arg)){
      if(code==='SP'&&api.talk(n,/^ON$/i.test(arg)))return
      if(code==='BL'&&api.blink(n,/^ON$/i.test(arg)))return
    }
  }
  console.warn(plugin,'無效的立繪控制碼',code+(show||pair)[0])
}

class ActorSprite extends Sprite {
  constructor(slot,actor){
    super()
    this.slot=slot
    this.actor=actor
    this.source=ImageManager.loadPicture('Live2D/'+actor.name)
    this.anchor.set(.5,0)
    this.tick=0
  }
  update(){
    const s=state()[this.slot]
    if(!s||this.source.isError()){
      if(s)ImageManager.throwLoadError(this.source)
      return
    }
    if(!this.source.isReady())return
    if(!this.model)this.model=new Puppet(this.actor,this.source.canvas)
    const factor=Graphics.height/440*s.scale/100
    const w=Math.ceil((this.actor.width+24)*factor)
    const h=Math.ceil(Math.max(1,Math.min(Graphics.height-s.y,(this.actor.height+8)*factor)))
    const quality=Math.min(1,1536/Math.max(w,h))
    const width=Math.max(1,Math.round(w*quality)),height=Math.max(1,Math.round(h*quality))
    if(!this.bitmap||width!==this.bitmap.width||height!==this.bitmap.height){
      this.bitmap?.destroy()
      this.bitmap=new Bitmap(width,height)
      this.scale.set(w/width,h/height)
    }
    this.x=Math.round(Graphics.width*s.x/100);this.y=s.y
    if(this.tick++%2 && this.lastFace===s.face)return
    const ctx=this.bitmap.context
    const expr=resolveFace(s.face)
    let x=s.gx,y=s.gy
    if(s.follow){
      const [r,l]=this.actor.eyes
      const eyeX=this.x+(r[0]+l[0]-this.actor.width)*factor/2
      const eyeY=this.y+((r[1]+l[1])/2+5)*factor
      x=(TouchInput.x-eyeX)/(Graphics.width*.35)
      y=(eyeY-TouchInput.y)/(Graphics.height*.35)
    }
    const p=pose(expr,this.tick/60+this.slot*.63,{blink:s.blink,talk:s.talk,x,y})
    ctx.clearRect(0,0,width,height)
    ctx.save()
    ctx.translate(width/2,0)
    ctx.scale(factor*quality,factor*quality)
    ctx.translate(-this.actor.width/2,5)
    this.model.draw(ctx,expr,p)
    ctx.restore()
    this.bitmap.baseTexture.update()
    this.lastFace=s.face
  }
  destroy(options){
    const bitmap=this.bitmap
    this.bitmap=null
    bitmap?.destroy()
    this.source=null;this.model=null
    super.destroy(options)
  }
}

class Stage extends Sprite {
  constructor(){super();this.views=new Map()}
  update(){
    const active=state()
    for(const [n,v] of this.views){
      if(active[n]?.actor!==v.actor.id){
        this.removeChild(v)
        this.views.delete(n)
        v.destroy()
      }
    }
    for(const [key,s] of Object.entries(active)){
      const n=+key
      if(!this.views.has(n)){
        const v=new ActorSprite(n,getActor(s.actor))
        this.views.set(n,v)
        const i=this.children.findIndex(c=>c.slot>n)
        this.addChildAt(v,i<0?this.children.length:i)
      }
    }
    super.update()
  }
}

for (const Scene of [Scene_Map,Scene_Battle]){
  const create=Scene.prototype.createWindowLayer
  Scene.prototype.createWindowLayer=function(){
    this._portraitLabStage=new Stage()
    this.addChild(this._portraitLabStage)
    create.call(this)
  }
}
