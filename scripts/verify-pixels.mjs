// Run against a disposable Chromium profile with remote debugging enabled.
import assert from 'node:assert/strict';
const site = process.argv[2] || 'http://127.0.0.1:8467/';
const debuggerUrl = process.env.CHROME_DEBUG_URL || 'http://127.0.0.1:9376';
const target = await (await fetch(debuggerUrl + '/json/new?about:blank', {method:'PUT'})).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => socket.addEventListener('open', resolve, {once:true}));
let sequence = 0;
const requests = new Map();
socket.onmessage = ({data}) => {
 const {id,result,error} = JSON.parse(data);
 if (!requests.has(id)) return;
 const {resolve,reject} = requests.get(id);
 requests.delete(id);
 error ? reject(Error(error.message)) : resolve(result);
};
function command(method,params) {
 const id = ++sequence;
 return new Promise((resolve,reject) => {
  requests.set(id,{resolve,reject});
  socket.send(JSON.stringify({id,method,params}));
 });
}
async function evaluate(expression) {
 const r = await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
 if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
 return r.result.value;
}
async function visit(path,ready) {
 const url=new URL(path,site);
 for(const [key,value] of new URL(site).searchParams)if(!url.searchParams.has(key))url.searchParams.set(key,value);
 await command('Page.navigate',{url:url.href});
 for (let n=0;n<100;n++) {
  if(await evaluate('!!document.querySelector('+JSON.stringify(ready)+')')) return;
  await new Promise(resolve=>setTimeout(resolve,100));
 }
 throw Error('Page did not become ready: '+path);
}

// Compare the painted profile along the centreline, including the ends of the
// straights. Hold exposure fixed to distinguish transport from changing luminance.
async function checkRimTravel(id){
 const geometry=await evaluate(`(()=>{
  document.querySelector('[data-id="${id}"]').click();
  document.querySelector('#reset').click();
  const button=document.querySelector('#sample button'),rect=button.getBoundingClientRect();
  return [rect.x,rect.y,rect.width,rect.height,parseFloat(getComputedStyle(button).borderRadius),+document.querySelector('#fx-rim').value]
 })()`);
 // Hold the optical field still while testing its transport through each join.
 // Separately sample the live field to catch accidental rigid rotation or reversal.
 const motion=await evaluate(`(()=>{
  const track=document.querySelector('#sample .ls-track'),probe=document.createElement('i');
  probe.style.position='absolute';track.append(probe);
  const animation=track.closest('.ls-rim-field').getAnimations()[0];animation.pause();
  const states=[];
  for(let i=0;i<=64;i++){
   animation.currentTime=animation.effect.getTiming().duration*i/64;
   states.push(Array.from({length:12},(_,j)=>{
    probe.style.left='calc(100px * (var(--advance) + var(--lumen-${id}-offset'+j+')))';
    return parseFloat(getComputedStyle(probe).left)/100;
   }));
  }
  probe.remove();return states;
 })()`);
 for(let j=0;j<12;j++){
  const net=motion.at(-2)[j]-motion[0][j];
  assert(net>.94 && net<1.02,id+' incomplete circuit');
  assert(motion.slice(1,-1).every((row,i)=>row[j]>motion[i][j]),id+' reversed highlight');
 }
 const widths=motion.flatMap(row=>row.map((v,i)=>(i===11?1+row[0]:row[i+1])-v));
 assert(Math.min(...widths)>.02 && Math.max(...widths)-Math.min(...widths)>.045,id+' rigid or folded band');
 const images=[];
 for(const phase of [0,.125,.25,.5,.875]){
  await evaluate(`(async()=>{
   const animations=document.querySelector('#sample button').getAnimations({subtree:true});
   for(const a of animations){a.pause();a.currentTime=.38*a.effect.getTiming().duration}
   await Promise.all(animations.map(a=>a.ready));document.querySelector('#sample button').style.setProperty('--lumen-direction','${phase*360}deg')
  })()`);
  images.push((await command('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:300,height:140,scale:3}})).data);
 }
 const errors=await evaluate(`(${sampleRim.toString()})(${JSON.stringify(geometry)},${JSON.stringify(images)})`);
 assert(errors.every(error=>error<13),id+' rim transport RGB error '+errors.join(', '));
}
async function sampleRim([x,y,w,h,r,stroke],images){
 const hLine=w-2*r,vLine=h-2*r,radius=r-stroke/2,arc=Math.PI*radius/2;
 const lengths=[hLine,arc,vLine,arc,hLine,arc,vLine,arc];
 const starts=lengths.map((_,i)=>lengths.slice(0,i).reduce((a,b)=>a+b,0));
 const loop=lengths.reduce((a,b)=>a+b),n=720;
 function position(s){
  let i=starts.findLastIndex(start=>start<=s),d=s-starts[i];
  const t=d/radius,c=Math.cos(t)*radius,b=Math.sin(t)*radius;
  return [[r+d,stroke/2],[w-r+b,r-c],[w-stroke/2,r+d],[w-r+c,h-r+b],
   [w-r-d,h-stroke/2],[r-b,h-r+c],[stroke/2,h-r-d],[r-c,r-b]][i];
 }
 const profiles=[];
 for(const png of images){
  const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
  const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
  const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  profiles.push(Array.from({length:n},(_,i)=>{
   const [dx,dy]=position(i*loop/n);
   const j=4*(Math.floor((y+dy)*3)*canvas.width+Math.floor((x+dx)*3));
   return data.slice(j,j+3)
  }));
 }
 return [1,2,4,7].map((eighth,k)=>{
  let sum=0,count=0;
  for(let i=0;i<n;i++){
   const s=i*loop/n;
   if(!starts.some(start=>Math.min(Math.abs(s-start),loop-Math.abs(s-start))<8))continue;
   const expected=profiles[0][(i+n-eighth*n/8)%n],actual=profiles[k+1][i];
   for(let c=0;c<3;c++){sum+=Math.abs(expected[c]-actual[c]);count++}
  }
  return sum/count;
 });
}

try {
 await command('Page.bringToFront',{});await command('Emulation.setFocusEmulationEnabled',{enabled:true});
 await command('Browser.grantPermissions',{origin:new URL(site).origin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
 await visit('./','.tile');
 await evaluate(`document.body.append(document.querySelector('#sample'));document.querySelector('#sample').style.cssText='position:fixed;inset:0 auto auto 0;width:300px;height:140px;display:grid;place-items:center;transform:none;max-width:none;background:#121218;z-index:9999';true`);
 const ids=await evaluate("Array.from(document.querySelectorAll('.tile'),t=>t.dataset.id)");
 let count=0;
 const angled=['krakenscatter','prismhome','liquidsend','shieldbloom','risingmotes'];
 const cases=ids.flatMap(id=>(angled.includes(id)?[0,45,90,180,270]:[null]).map(angle=>({id,angle})));
 // Exercise both ends of the real editor ranges together, including a
 // sub-stroke corner, a small roundover and the maximum pill radius.
 for(const id of ids){
  for(const [radius,limit] of [[0,'max'],[1,'min'],[6,'max'],[24,'min'],[24,'max']]){
   cases.push({id,angle:null,radius,limit});
  }
 }
 for(const {id,angle,radius=14,limit} of cases){
  await evaluate(`(async()=>{
   document.querySelector('[data-id="${id}"]').click();
   document.querySelector('#reset').click();
   const set=(el,value)=>{el.value=value;el.dispatchEvent(new Event('input'))};
   set(document.querySelector('#radius'),${radius});
   const limit=${JSON.stringify(limit||'')};
   if(limit){
    for(const el of document.querySelectorAll('#size,#speed,#glow,.special-field input')){
     if(!el.closest('[hidden]'))set(el,el[limit]);
    }
   }else if(${angle!==null}){
    const direction=document.querySelector('#fx-direction');
    direction.value=${angle};direction.dispatchEvent(new Event('input'));
   }else for(const el of document.querySelectorAll('.special-field input')){el.value=String((+el.min + +el.max)*.5);el.dispatchEvent(new Event('input'))}
   await copy();
   const snippet=await navigator.clipboard.readText();
   const frame=document.createElement('iframe');frame.id='independent';
   frame.style.cssText='position:fixed;left:0;top:0;width:300px;height:140px;border:0;z-index:10000;visibility:hidden';
   const ready=new Promise(r=>frame.onload=r);
   frame.srcdoc='<!doctype html><style>html,body{margin:0;width:100%;height:100%}body{display:grid;place-items:center;background:#121218}button{font:32px Georgia;padding:25px;text-transform:uppercase;border:6px solid red}button svg{width:34px;height:34px}</style>'+snippet;
   document.body.append(frame);await ready;
   if(!document.querySelector('#hoverPreview').hidden){
    const hover=document.querySelector('#hoverPreview');
    if(hover.getAttribute('aria-pressed')!=='true')hover.click();
    frame.contentDocument.querySelector('button').setAttribute('data-hover-preview','');
    for(const b of [document.querySelector('#sample button'),frame.contentDocument.querySelector('button')]){
     getComputedStyle(b.querySelector('.hs-reveal,.prism-aura')).opacity;
     for(const a of b.getAnimations({subtree:true}))if(a.transitionProperty)a.finish();
    }
   }
   for(const b of [document.querySelector('#sample button'),frame.contentDocument.querySelector('button')]){
    const animations=b.getAnimations({subtree:true});for(const a of animations)a.pause();await Promise.all(animations.map(a=>a.ready))
   }
   return true;
  })()`);
  for(const time of [350,1750,3150]){
   await evaluate(`for(const b of [document.querySelector('#sample button'),document.querySelector('#independent').contentDocument.querySelector('button')])for(const a of b.getAnimations({subtree:true}))a.currentTime=${time};true`);
   const pixels=[];
   for(const visible of [false,true]){
    await evaluate(`document.querySelector('#independent').style.visibility='${visible?'visible':'hidden'}';new Promise(r=>setTimeout(()=>r(true),35))`);
    pixels.push((await command('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:300,height:140,scale:1}})).data);
   }
   if(pixels[0]!==pixels[1]){
    const difference=await evaluate(`(async()=>{
     const arrays=[];
     for(const png of ${JSON.stringify(pixels)}){
      const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();
      const c=document.createElement('canvas');c.width=300;c.height=140;
      const g=c.getContext('2d');g.drawImage(img,0,0);arrays.push(g.getImageData(0,0,300,140).data);
     }
     const box=document.querySelector('#sample button').getBoundingClientRect();
     let sum=0,peak=0,faceSum=0;
     for(let i=0;i<arrays[0].length;i++){
      const delta=Math.abs(arrays[0][i]-arrays[1][i]);
      const x=(i>>2)%300+.5,y=Math.floor((i>>2)/300)+.5;
      sum+=delta;peak=Math.max(peak,delta);
      if(x>=box.left && x<box.right && y>=box.top && y<box.bottom)faceSum+=delta;
     }
     return {sum,peak,faceSum};
    })()`);
    // Separate compositor surfaces can round the long 24px blur differently.
    // Keep the original face tolerance, and bound the outer halo separately.
    const haloBudget=limit==='max'?300*140*3:400;
    assert(difference.faceSum<=400 && difference.sum<=haloBudget && difference.peak<=4,
     id+' radius '+radius+' '+(limit||'default')+' differs at '+time+'ms '+JSON.stringify(difference));
   }
   count++;
  }
  await evaluate("document.querySelector('#independent').remove()");
 }
 for(const id of ['prismhome','liquidsend'])await checkRimTravel(id);
 console.log('Both optical fields stretch continuously, advance clockwise and join at all eight tangent points.');
 console.log(ids.length+' presets, '+count+' clipboard screenshot comparisons within raster tolerance.');
} finally {socket.close();await fetch(debuggerUrl+'/json/close/'+target.id)}
