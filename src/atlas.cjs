// Source rectangles in the game PNG, destinations in the actor's native pixels.
const width=1834, height=2048
const regions = {
  body:[0,0,810,1440], head:[0,1440,512,512],
  rear:[810,0,512,512], fringe:[1322,0,512,512],
  brows:[810,512,512,512], whites:[1322,512,512,512],
  iris:[810,1024,512,512], lashes:[1322,1024,512,512],
  shut:[810,1536,512,512], lips:[1322,1536,512,512]
}
function frame(a,part) {
  const [x,y,size]=a.crop
  if(part==='body') return [(a.width-a.height*9/16)/2,0,a.height*9/16,a.height]
  if(part==='rear'||part==='fringe') return [x-size*.6,y,2.2*size,2.2*size]
  return [x,y,size,size]
}
module.exports={regions,frame,width,height}
