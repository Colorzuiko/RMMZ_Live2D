import {frame,regions,width,height} from './atlas.cjs'
import {presets} from './presets.js'
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const tau=2*Math.PI

// Pose sampling is deterministic, so the report can test the exact game pose.
export function pose(preset,t=0,options={}) {
  const p={...preset.params}
  const phase=t%3.85
  const blink=options.blink===false ? 1 : clamp((Math.abs(phase-2.62)-.022)/.083,0,1)
  p.ParamEyeLOpen*=blink
  p.ParamEyeROpen*=blink
  if(options.talk) p.ParamMouthOpenY=.08+.72*Math.pow(Math.sin(14*t),2)*(.7+.3*Math.cos(5*t))
  p.ParamEyeBallX=clamp(options.x||0,-1,1)
  p.ParamEyeBallY=clamp(options.y||0,-1,1)
  const clock=options.idle===false?0:t
  p.ParamBreath=Math.sin(clock*tau/3.85)
  p.ParamAngleZ=.024*Math.sin(1.16*clock)+.01*Math.sin(.78*clock)
  p.ParamAngleX=1.55*Math.sin(1.42*clock)+1.7*p.ParamEyeBallX
  p.ParamAngleY=1.2*Math.sin(1.6*clock)-1.2*p.ParamEyeBallY
  p.ParamHair=.013*Math.sin(1.16*clock-.44)+.004*Math.sin(2.14*clock)
  return p
}

function pivot(ctx,x,y,r,sx=1,sy=1) {
  ctx.translate(x,y)
  ctx.rotate(r)
  ctx.scale(sx,sy)
  ctx.translate(-x,-y)
}
function canvas(w,h) {
  const c=document.createElement('canvas')
  c.width=w; c.height=h
  return c
}
export class Puppet {
  constructor(actor,image) {
    if(image.width!==width||image.height!==height)throw Error(actor.name+' 需要 '+width+' × '+height+' 的打包貼圖')
    this.a=actor
    this.image=image
    this.dest=Object.fromEntries(Object.keys(regions).map(k=>[k,frame(actor,k)]))
    this.patch=canvas(192,144)
    this.ink=this.patch.getContext('2d')
  }
  layer(ctx,name) {
    ctx.drawImage(this.image,...regions[name],...this.dest[name])
  }
  eye(ctx,p,i) {
    const [x,y,w,h]=this.a.eyes[i], side=i?'L':'R'
    const k=p['ParamEye'+side+'Open'], sign=i?1:-1
    const mid=(this.a.eyes[0][0]+this.a.eyes[1][0])/2
    ctx.save()
    ctx.beginPath()
    ctx.rect(i?mid:mid-100,y-56,100,100)
    ctx.clip()
    ctx.save()
    ctx.translate(0,-6*p['ParamBrow'+side+'Y'])
    pivot(ctx,x,y-h*.8,-sign*.37*p.ParamBrowAngle)
    this.layer(ctx,'brows')
    ctx.restore()
    if(k<.11){
      this.layer(ctx,'shut')
    } else {
      ctx.save()
      ctx.translate(x,y+h*.07)
      ctx.rotate(this.a.angle)
      ctx.scale(1,k)
      ctx.rotate(-this.a.angle)
      ctx.translate(-x,-y-h*.07)
      this.layer(ctx,'whites')
      // The iris moves independently, with an alpha mask from the sclera.
      const ink=this.ink
      ink.setTransform(1,0,0,1,0,0)
      ink.clearRect(0,0,192,144)
      ink.setTransform(3,0,0,3,96-3*x,72-3*y)
      ink.save()
      ink.translate(w*.125*p.ParamEyeBallX,-h*.115*p.ParamEyeBallY)
      this.layer(ink,'iris')
      if(p.ParamEyeStarry>.01){
        ink.translate(x,y)
        ink.globalAlpha=p.ParamEyeStarry
        ink.fillStyle='#fff7b2'
        ink.beginPath()
        for(let j=0;j<8;j++){
          const r=h*(j%2?.115:.42)
          ink.lineTo(Math.cos(j*Math.PI/4)*r,Math.sin(j*Math.PI/4)*r)
        }
        ink.closePath();ink.fill()
      }
      ink.restore()
      ink.globalCompositeOperation='destination-in'
      this.layer(ink,'whites')
      ink.globalCompositeOperation='source-over'
      ctx.drawImage(this.patch,x-32,y-24,64,48)
      this.layer(ctx,'lashes')
      ctx.restore()
    }
    ctx.restore()
  }
  mouth(ctx,p,face) {
    const [x,y,w,tilt]=this.a.mouth
    const open=p.ParamMouthOpenY, smile=p.ParamMouthForm
    if(open<.04&&face.id==='default')return this.layer(ctx,'lips')
    ctx.save()
    ctx.translate(x+4*p.ParamMouthX,y)
    ctx.rotate(tilt-p.ParamMouthX*.17)
    const round=face.id==='surprised'||face.id==='sleepy'
    const r=w*(round?.21:face.id==='shy'?.26:.45+smile*.077)
    const lift=round?0:smile*3.8
    const gap=open*(round?17:13)
    ctx.beginPath()
    ctx.moveTo(-r,-lift)
    ctx.bezierCurveTo(-r*.6,lift-gap*.52,r*.6,lift-gap*.52,r,-lift)
    ctx.lineCap='round'
    ctx.strokeStyle='#84393a';ctx.lineWidth=1.38
    if(open>.05){
      ctx.bezierCurveTo(r*.56,lift+gap*1.03,-r*.56,lift+gap*1.03,-r,-lift)
      ctx.closePath()
      ctx.fillStyle='#822d3b';ctx.fill();ctx.stroke()
      ctx.save();ctx.clip()
      ctx.fillStyle='#f48483'
      ctx.beginPath();ctx.ellipse(0,lift+gap*.73,r*.91,gap*.46,0,0,tau);ctx.fill()
      if(smile>.25&&gap>3){
        ctx.fillStyle='#fff5ea';ctx.fillRect(-r,-gap,r*2,gap*.79+lift*.6)
      }
      ctx.restore()
    } else ctx.stroke()
    ctx.restore()
  }
  draw(ctx,preset=presets[0],p=pose(preset)) {
    const a=this.a,[nx,ny]=a.pivot
    ctx.save()
    // Body anchored at the feet. Hair follows the head with a phase lag.
    pivot(ctx,nx,a.height,0,1,1+.0034*p.ParamBreath)
    const head=()=>{
      ctx.translate(p.ParamAngleX,p.ParamAngleY)
      pivot(ctx,nx,ny,p.ParamAngleZ)
    }
    ctx.save();head()
    pivot(ctx,nx,ny*.46,p.ParamHair)
    this.layer(ctx,'rear')
    ctx.restore()
    this.layer(ctx,'body')
    head()
    ctx.save()
    pivot(ctx,nx,ny,0,1+p.ParamCheekPuff*.045,1)
    this.layer(ctx,'head')
    ctx.restore()
    if(p.ParamCheek>.01)for(const [x,y,,h] of a.eyes){
      const ink=this.ink
      ink.setTransform(1,0,0,1,0,0)
      ink.clearRect(0,0,192,144)
      ink.setTransform(3,0,0,3,96-3*x,72-3*(y+h*.77))
      ink.save()
      ink.translate(x+(nx-x)*.12,y+h*.77);ink.rotate(a.angle);ink.scale(1,.52)
      const g=ink.createRadialGradient(0,0,0,0,0,17)
      g.addColorStop(0,'rgba(243,72,86,'+p.ParamCheek*.63+')')
      g.addColorStop(1,'rgba(243,72,86,0)')
      ink.fillStyle=g;ink.fillRect(-17,-17,34,34)
      ink.restore()
      ink.globalCompositeOperation='destination-in'
      this.layer(ink,'head')
      ink.globalCompositeOperation='source-over'
      ctx.drawImage(this.patch,x-32,y+h*.77-24,64,48)
    }
    this.eye(ctx,p,0);this.eye(ctx,p,1)
    this.mouth(ctx,p,preset)
    pivot(ctx,nx,ny*.36,-p.ParamHair*.84)
    this.layer(ctx,'fringe')
    ctx.restore()
  }
}
