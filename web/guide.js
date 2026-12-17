import {regions,frame,width,height} from '../src/atlas.cjs'

// A calibration diagram lets the public page run without distributing art.
// It uses the same draw path as a packed PNG and is excluded from test counts.
export function guide(a){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d')
  const x=(a.eyes[0][0]+a.eyes[1][0])/2,y=(a.eyes[0][1]+a.eyes[1][1])/2
  const line='#254257',white='#faf5df'
  function ellipse(cx,cy,w,h,fill,stroke,tilt=0){
    ctx.beginPath();ctx.ellipse(cx,cy,w,h,tilt,0,Math.PI*2)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function path(d,stroke,fill){
    const p=new Path2D(d)
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.stroke(p)}
  }
  for(const [name,[u,v,w,h]] of Object.entries(regions)){
    const [ox,oy,span]=frame(a,name)
    ctx.save();ctx.beginPath();ctx.rect(u,v,w,h);ctx.clip()
    ctx.translate(u,v);ctx.scale(w/span,w/span);ctx.translate(-ox,-oy)
    ctx.lineWidth=2.2;ctx.lineCap='round'
    ctx.save();ctx.translate(x,y);ctx.rotate(a.angle)
    if(name==='body'){
      ctx.rotate(-a.angle)
      path('M-25 30H25V63 Q82 70 95 93L146 395 91 416 72 292 90 417 50 828H6L0 508 -6 828H-50L-90 417 -72 292 -91 416 -146 395 -95 93 Q-82 70 -25 63Z',line,'#24415a')
      path('M-91 92L-49 76 0 113 49 76 91 92 62 274H-62Z',line,a.color)
      path('M-75 80L-25 59 0 82 25 59 75 80 0 128Z',line,white)
      path('M0 99L15 116 0 139 -15 116Z',line,'#f6bd56')
      path('M0 140V270 M-64 134L-56 245 M64 134L56 245','#ffffff73')
    }
    if(name==='head'){
      ellipse(0,-8,71,78,white,line)
      ellipse(0,-8,64,71,null,'#d1d6c5')
      ctx.setLineDash([2,5])
      path('M-60 0H60 M0 -75V60','#ccceb9')
    }
    if(name==='rear'){
      ellipse(0,-12,82,85,a.color,line)
      for(const s of [-1,1])ellipse(71*s,-2,16,23,'#f5c56e',line)
    }
    if(name==='fringe'){
      path('M-74 -31Q-69 -91 0 -91T74 -31Q0 -69 -74 -31Z',line,a.color)
      path('M0 -86L14 -68 0 -50 -14 -68Z',line,'#ffd378')
    }
    ctx.restore()
    for(const [cx,cy,ew,eh] of a.eyes){
      if(name==='whites')ellipse(cx,cy,ew*.51,eh*.54,'white',null,a.angle)
      if(name==='iris'){
        ellipse(cx,cy,ew*.35,eh*.54,a.color,line)
        ellipse(cx,cy,ew*.18,eh*.37,line)
        ellipse(cx-2,cy-4,3,3,white)
      }
      if(name==='lashes')ellipse(cx,cy,ew*.51,eh*.54,null,line,a.angle)
      if(name==='brows'||name==='shut'){
        ctx.save();ctx.translate(cx,cy-(name==='shut'?0:18))
        ctx.rotate(a.angle);ctx.lineWidth=3
        path(name==='shut'?'M-12 0Q0 7 12 0':'M-10 0Q0 -6 10 0',line)
        ctx.restore()
      }
    }
    if(name==='lips'){
      ctx.translate(a.mouth[0],a.mouth[1]);ctx.rotate(a.mouth[3])
      path('M-11 0Q0 4 11 0',line)
    }
    ctx.restore()
  }
  return canvas
}
