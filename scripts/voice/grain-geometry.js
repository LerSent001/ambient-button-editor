// Find the strongest local push from the recent mouse path, in button pixels.
// The rest positions and sampled colours of distant grains stay untouched.
export function partGrain(x,y,column,row,trail){
  let pushX=0,pushY=0,strongest=0;
  const reach=12;
  for(const segment of trail){
    const {ax,ay,dx,dy,length2,weight}=segment;
    const along=length2?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/length2)):0;
    const vx=x-(ax+along*dx),vy=y-(ay+along*dy);
    const distance=Math.hypot(vx,vy);
    if(distance>=reach)continue;
    const falloff=1-distance/reach;
    const force=weight*falloff*falloff*(3-2*falloff);
    if(force<=strongest)continue;
    strongest=force;
    const angle=distance>.05?Math.atan2(vy,vx):(column*2.4+row*1.7);
    pushX=Math.cos(angle)*7.6*force;
    pushY=Math.sin(angle)*5.6*force;
  }
  return [pushX,pushY];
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
