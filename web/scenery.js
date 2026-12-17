// Small, deterministic pixel landscape. No external artwork or requests.
export function landscape(canvas){
  const ctx=canvas.getContext('2d')
  let seed=137
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  const sky=ctx.createLinearGradient(0,0,0,212)
  sky.addColorStop(0,'#73b3ce');sky.addColorStop(.55,'#b4dfdf');sky.addColorStop(1,'#fff0c5')
  box(0,0,376,336,sky)
  for(let y=-29;y<=29;y++){
    const dx=Math.sqrt(29*29-y*y)
    box(283-dx,83+y,dx*2,1,'#fff5cf')
  }
  for(const [x,y,w] of [[18,81,78],[81,53,49],[266,92,55],[337,67,64],[125,119,87],[307,137,75],[15,115,51]]){
    for(let i=0;i<16;i++){
      const s=rand()*2-1,h=(1-s*s)*w*(.08+rand()*.28)+1
      box(x+s*w*.6,y-h,w*.43,h,'#fff9e4')
    }
    box(x-w*.8,y,w*1.7,2,'#fffaea')
    box(x-w*.37,y+5,w,1,'#f7f3dc')
  }
  for(let i=0;i<7;i++){
    const x=222+rand()*74,y=64+rand()*32
    box(x,y,3,1,'#547a86');box(x+2,y+1,2,1,'#547a86');box(x+4,y,2,1,'#547a86')
  }
  for(let layer=0;layer<3;layer++){
    const colors=['#94b8bf','#719eaa','#498792']
    let prev=0
    for(let x=0;x<376;x++){
      prev=.84*prev+(rand()-.48)*4
      const y=139+layer*25+21*Math.sin(x*.029+layer*.87)+11*Math.cos(x*.082+layer)+prev
      box(x,y,1,250,colors[layer])
      if(layer===0&&y<127) box(x,y,1,(127-y)*.5+rand()*3,'#e2e7dc')
    }
  }
  const turret=(x,y,w,h)=>{
    box(x,y,w,h,'#9b9eaa');box(x,y,w*.64,h,'#e4d6ba')
    box(x-1,y-2,w+2,3,'#fcdfb7')
    for(let d=0;d<w*1.4;d++)box(x-2+d*.45,y-3-d,w+4-d*.9,1,d>w?'#794958':'#a65554')
    for(let j=0;j<3;j++)for(let k=0;k<2;k++)box(x+2+k*w*.41,y+4+j*9,2,4,'#597789')
    box(x+w/2,y-w*1.4-10,1,11,'#6c6e75');box(x+w/2,y-w*1.4-10,8,4,'#c95c51')
  }
  box(24,133,83,46,'#c8c2b2')
  for(const args of [[41,112,15,57],[54,99,17,83],[72,118,11,51],[32,127,12,52],[60,128,18,48],[88,137,10,36],[19,142,10,37]])turret(...args)
  const tree=(x,y,h,c)=>{
    box(x,y-h,2,h,c)
    for(let j=0;j<h;j+=2){
      const w=1+j*(.16+.12*rand())
      box(x-w,y-h+j,w*2,2,c)
    }
  }
  for(let i=0;i<376;i++){
    const y=190+Math.sin(i/32)*11-Math.abs(i-188)*.16
    box(i,y,1,199,'#427878')
    if(rand()<.48)tree(i,y+3,6+rand()*13,'#427878')
  }
  box(0,196,376,103,'#84bdba')
  for(let i=0;i<300;i++)box(rand()*376,196+rand()*68,rand()*16,1,rand()<.6?'#abdbca':'#72aeaf')
  for(let layer=0;layer<3;layer++){
    const c=['#315e67','#244956','#183945'][layer]
    for(let n=0;n<120;n++){
      const x=rand()*376,d=Math.abs(188-x)/188
      const y=278+layer*30-d*46
      tree(x,y,(9+rand()**2*87)*d+15,c)
      box(x,y,8,120,c)
    }
  }
  for(let i=0;i<420;i++){
    const x=rand()*376,y=335-rand()*Math.abs(x-188)*.45
    box(x,y,2,5,'#50776a')
    if(rand()>.74)box(x,y-1,2,2,rand()<.6?'#ffce79':'#f08f66')
  }
}
