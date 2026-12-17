// Each pair uses the actor's own right (screen left), then their left.
export const presets = [
  ['default',   '預設',    [1,1],      [0,0],        0,     0,     0,    0,   0,   0],
  ['happy',     '開心',    [.88,.88],  [.55,.55],    .16,   .78,   1,    0,   .54, .12],
  ['focused',   '專注',    [.76,.76],  [-.42,-.42], -.66,   0,    -.6,   0,   0,   0],
  ['amused',    '俏皮眨眼',[1,0],      [.28,.52],    .14,   .44,   .86,  .32, .48, .14],
  ['sleepy',    '困倦',    [0,0],      [-.25,-.25],  .36,   .22,  -.3,   0,   .25, 0],
  ['shy',       '鼓腮害羞',[.89,.89],  [.16,.16],    .63,   .09,  -.82, -.14, 1,   0],
  ['surprised', '星芒驚喜',[1.15,1.15],[.95,.95],    .3,    .97,  -.2,   0,   .43, 1],
  ['smug',      '得意壞笑',[.63,.75],  [-.31,.47],  -.19,   0,     .82,  .78, .17, 0]
].map(([id,name,eye,brow,angle,open,form,shift,blush,star])=>({
  id,name,params:{
    ParamEyeROpen:eye[0], ParamEyeLOpen:eye[1], ParamEyeStarry:star,
    ParamBrowRY:brow[0], ParamBrowLY:brow[1], ParamBrowAngle:angle,
    ParamMouthOpenY:open, ParamMouthForm:form, ParamMouthX:shift,
    ParamCheek:blush, ParamCheekPuff:id==='shy' ? .9 : 0
  }
}))

export function resolveFace(value='default') {
  const key=String(value).trim().toLowerCase()
  return /^0?[1-8]$/.test(key) ? presets[Number(key)-1] :
    presets.find(p=>p.id===key||p.name===key)
}
