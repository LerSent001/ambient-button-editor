// The same three vortices and folded contours as the original offline generator.
// The export embeds this function. Its only input is position, phase and the palette.
function installLumenSmoke() {
  if(customElements.get('lumen-smoke-field'))return;
  const fragment=`#version 300 es
precision highp float;
uniform vec2 size;
uniform float t;
out vec4 color;

float band(float field,float center,float width,float footprint){
  float w=sqrt(width*width+footprint*footprint/6.);
  float delta=(field-center)/w;
  return width/w*exp(-delta*delta);
}
void main(){
  vec2 pos=(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size-.5)*vec2(4.5,1.4);
  vec2 uv=pos;
  const vec3 vortices[3]=vec3[3](vec3(-1.25,-.05,3.3),vec3(.36,.48,-2.8),vec3(1.48,-.3,3.1));
  for(int i=0;i<3;i++){
    vec3 v=vortices[i];
    vec2 d=uv-v.xy-vec2(.25*sin(t+v.x),.24*cos(t+v.y));
    float a=(v.z+.8*sin(t+v.x))*exp(-dot(d,d)/.42);
    uv+=mat2(cos(a)-1.,sin(a),-sin(a),cos(a)-1.)*d;
  }
  const float strength[3]=float[3](.45,.29,.13);
  for(int i=0;i<3;i++){
    uv.x+=strength[i]*sin(2.8*uv.y+.55*sin(t)+float(i)*2.1+.4*sin(2.*uv.x-t));
    uv.y+=strength[i]*sin(2.65*uv.x+.52*cos(t)+float(i)*1.5);
  }
  float f=sin(uv.x*3.35+.42*sin(t))+.55*cos(uv.y*3.3+uv.x);
  float footprint=fwidth(f);
  float glow=(.62+.38*sin(2.7*uv.x-1.8*uv.y+.8*cos(t)))*
    (.44*band(f,.28,.115,footprint)+.43*band(f,.16,.35,footprint)+.23*band(f,-.32,.15,footprint));
  glow+=.16*band(f,-.12,.52,footprint)*(.5+.5*sin(3.*uv.x+4.*uv.y+t));
  glow+=.13*band(f,.48,.042,footprint)*(.5+.5*sin(uv.x*7.+uv.y*3.+t));
  glow*=.62+.38*min(1.,abs(pos.x)/1.8+abs(pos.y));
  color=vec4(clamp(glow,0.,1.));
}`;
  let gpu;
  function createRenderer(){
    const surface=document.createElement('canvas');
    const gl=surface.getContext('webgl2',{antialias:false,depth:false,stencil:false});
    if(!gl)return null;
    const program=gl.createProgram();
    const vertex=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*p-1.,0.,1.);}`;
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null;}
    gl.useProgram(program);
    surface.addEventListener('webglcontextlost',e=>e.preventDefault());
    surface.addEventListener('webglcontextrestored',()=>{gpu=undefined;});
    return {gl,surface,size:gl.getUniformLocation(program,'size'),time:gl.getUniformLocation(program,'t')};
  }

  // CPU path for WebViews with GPU acceleration disabled. Integrate the same
  // bands over a pixel using the local spatial derivative, as fwidth does in GLSL.
  const {sin,cos,exp,min,abs,sqrt}=Math;
  const strengths=[.45,.29,.13];
  function renderCpu(buffers,w,h,t){
    const vortices=[[-1.25,-.05,3.3],[.36,.48,-2.8],[1.48,-.3,3.1]]
      .map(([x,y,a])=>[x+.25*sin(t+x),y+.24*cos(t+y),a+.8*sin(t+x)]);
    const st=sin(t),ct=cos(t),stride=w+1;
    const {image,field,us,vs}=buffers;
    for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
      let u=((x+.5)/w-.5)*4.5,v=((y+.5)/h-.5)*1.4;
      for(const vortex of vortices){
        const dx=u-vortex[0],dy=v-vortex[1],a=vortex[2]*exp(-(dx*dx+dy*dy)/.42);
        const s=sin(a),c=cos(a)-1;u+=dx*c-dy*s;v+=dx*s+dy*c;
      }
      for(let i=0;i<3;i++){
        u+=strengths[i]*sin(2.8*v+.55*st+i*2.1+.4*sin(2*u-t));
        v+=strengths[i]*sin(2.65*u+.52*ct+i*1.5);
      }
      field[y*stride+x]=sin(u*3.35+.42*st)+.55*cos(v*3.3+u);
      if(x<w&&y<h){us[y*w+x]=u;vs[y*w+x]=v;}
    }
    function band(f,c,width,p){
      const full=sqrt(width*width+p*p/6),d=(f-c)/full;
      return width/full*exp(-d*d);
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x,j=y*stride+x,f=field[j],u=us[i],v=vs[i];
      const footprint=abs(field[j+1]-f)+abs(field[j+stride]-f);
      let g=(.62+.38*sin(2.7*u-1.8*v+.8*ct))*(.44*band(f,.28,.115,footprint)+.43*band(f,.16,.35,footprint)+.23*band(f,-.32,.15,footprint));
      g+=.16*band(f,-.12,.52,footprint)*(.5+.5*sin(3*u+4*v+t));
      g+=.13*band(f,.48,.042,footprint)*(.5+.5*sin(u*7+v*3+t));
      g*=.62+.38*min(1,abs(((x+.5)/w-.5)*4.5)/1.8+abs(((y+.5)/h-.5)*1.4));
      image.data[i*4+3]=255*g;
    }
  }
  class SmokeField extends HTMLElement {
    connectedCallback(){
      this.canvas=this.firstElementChild||this.appendChild(document.createElement('canvas'));
      this.ctx=this.canvas.getContext('2d');this.key='';
      this.observer=new IntersectionObserver(entries=>{
        cancelAnimationFrame(this.frame);
        if(entries.at(-1).isIntersecting&&this.isConnected)this.tick();
      });
      this.observer.observe(this);this.paintFrame();
    }
    disconnectedCallback(){this.observer.disconnect();cancelAnimationFrame(this.frame);}
    tick=now=>{
      if(!this.cpu || !this.last || now-this.last>=32){this.paintFrame();this.last=now;}
      this.frame=requestAnimationFrame(this.tick);
    };
    paintFrame(){
      const box=this.getBoundingClientRect();
      if(!this.ctx||!box.width||!box.height)return;
      if(gpu===undefined)gpu=createRenderer();
      this.cpu=!gpu||gpu.gl.isContextLost();
      const css=getComputedStyle(this),phase=Number(css.getPropertyValue('--lumen-smokepill-phase'))||0;
      const tint=css.getPropertyValue('--lumen-primary').trim()||'#e3d8c9';
      const ratio=min(devicePixelRatio||1,sqrt((this.cpu?75000:1600000)/(box.width*box.height)));
      const w=Math.max(1,Math.round(box.width*ratio)),h=Math.max(1,Math.round(box.height*ratio));
      const key=[w,h,phase,tint,this.cpu].join('|');if(key===this.key)return;
      this.key=key;
      if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;this.buffers=null;}
      const t=2*Math.PI*phase,ctx=this.ctx;
      if(this.cpu){
        this.buffers??={image:ctx.createImageData(w,h),field:new Float32Array((w+1)*(h+1)),
          us:new Float32Array(w*h),vs:new Float32Array(w*h)};
        renderCpu(this.buffers,w,h,t);ctx.putImageData(this.buffers.image,0,0);
      }else{
        const {surface,gl,size,time}=gpu;
        if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h;}
        gl.viewport(0,0,w,h);gl.uniform2f(size,w,h);gl.uniform1f(time,t);gl.drawArrays(gl.TRIANGLES,0,3);
        ctx.globalCompositeOperation='copy';ctx.drawImage(surface,0,0);
      }
      ctx.globalCompositeOperation='source-in';ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation='source-over';
    }
  }
  customElements.define('lumen-smoke-field',SmokeField);
}
if(typeof customElements!=='undefined')installLumenSmoke();
