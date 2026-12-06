// Placement is applied after the upstream material is sampled. Each grain
// keeps its original colour and intensity while opening a gap on hover.
export function grainX(x,width,split){
  const u=Math.max(0,Math.min(1-Number.EPSILON,x/width));
  const bank=Math.floor(u*5),gap=Math.min(width*.038,6)*split;
  return x+(bank-4*u)*gap;
}

export function cornerLift(x,width,radius){
  const dx=Math.max(0,radius-Math.min(x,width-x));
  return radius-Math.sqrt(Math.max(0,radius*radius-dx*dx));
}

export function grainMark(path,x,y,size,on,energy){
  if(on && energy>=.46){
    path.rect(x-size/2,y-size/2,size,size);
  }else{
    const r=size*(on ? .38 : .56);
    path.moveTo(x+r,y);
    path.arc(x,y,r,0,Math.PI*2);
  }
}
