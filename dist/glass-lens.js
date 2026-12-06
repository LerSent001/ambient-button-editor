// Standalone renderer. code() embeds this function, including the upstream license.
function installLumenGlassLens() {
  if (customElements.get('lumen-glass-lens')) return;
  /* MIT License

Copyright (c) 2026 Brooklyn Nicholson

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE. */
  const optics = `// Shared glass optics. A host binds seven geometry and four appearance vec4 slots and the scene texture beneath the lens.
// Coordinates run downwards in the core's canvas, independent of display density.
vec2 orbLight(float angle) { return vec2(sin(angle),-cos(angle)); }
vec4 orbInverse(vec4 m) { return vec4(m.w,-m.y,-m.z,m.x)/(m.x*m.w-m.y*m.z); }

// Contained sources can breathe past one part of the same elastic surface.
float orbContentCoverage(vec3 surface, float time) {
    float inside=1.0-smoothstep(-3.0,3.0,surface.x);
    float pulse=pow(max(sin(time*0.33-0.6),0.0),4.0);
    vec2 direction=orbLight(0.85+0.8*sin(time*0.17));
    float plume=0.42+0.5*pow(max(dot(surface.yz,direction),0.0),3.0)*pulse;
    float escape=plume*exp(-max(surface.x,0.0)/125.0);
    return max(inside,escape);
}

// Raster hosts can prepare lens-constant values in the vertex stage.
#ifndef ORB_LIGHT
#define ORB_LIGHT orbLight(U[2].w)
#define ORB_INVERSE orbInverse(U[1])
#endif



    vec3 circle(vec2 p, vec2 center, float radius) {
        vec2 offset = p-center;
        float distance = length(offset);
        return vec3(distance-radius,offset/max(distance,0.0001));
    }

    vec3 field(vec2 p) {
#ifdef ORB_SHAPE_SCALE
        if (ORB_SHAPE_SCALE>0.0) {
            vec3 custom = shapeField(p/ORB_SHAPE_SCALE);
            return vec3(custom.x*ORB_SHAPE_SCALE,custom.yz);
        }
#endif
        vec3 result = circle(p,vec2(0.0),U[0].z);
        for (int i=3; i<7; i++) {
            vec3 next = circle(p,U[i].xy,U[i].z);
            float k = U[2].z*clamp(0.5-0.5*dot(result.yz,next.yz),0.0,1.0);
            if (k<0.0001) {
                if (next.x<result.x) result=next;
            } else {
                float h = clamp(0.5+0.5*(result.x-next.x)/k,0.0,1.0);
                result = mix(result,next,h);
                result.x -= k*h*(1.0-h);
            }
        }
        return result;
    }

        float profile(float depth, float height) {
        float t = clamp(depth/height,0.0,1.0);
        return 1.0-sqrt(t*(2.0-t));
    }

    vec4 spectrum(vec2 source, vec2 spread) {
        vec3 color = vec3(0.0);
        float alpha = 0.0;
        for (int i=0; i<7; i++) {
            float wavelength = 1.0-float(i)/3.0;
            vec4 texel = tap((source+spread*wavelength)/U[0].y);
            vec3 rgb = texel.rgb+P[0].rgb*(1.0-texel.a);
            color += rgb*vec3(max(wavelength,0.0)*0.5,
                               (1.0-abs(wavelength))/3.0,
                               max(-wavelength,0.0)*0.5);
            alpha += texel.a/7.0;
        }
        return vec4(color,alpha);
    }

    float gaussianTail(float x) {
        x = clamp(x,-2.0,2.0);
        float q = x*x;
        return (((0.0029544830322265625*q-0.034454345703125)*q+0.168212890625)*q-0.560546875)*x+0.5;
    }

    float highlight(float d, float aa, vec2 normal, vec2 direction, float height, float spread, float amount, float taper) {
        float depth = -d;
        float falloff = mix(depth<height ? 1.0 : 0.0,1.0-clamp(depth/height,0.0,1.0),taper);
        float band = clamp(0.5+depth/aa,0.0,1.0)*clamp(0.5+(height-depth)/aa,0.0,1.0);
        float angular = clamp((dot(normal,direction)-cos(spread))/(1.0-cos(spread)),0.0,1.0);
        float h = falloff*band*angular;
        return h/(1.0+(1.0/amount-2.0)*(1.0-h));
    }

    vec2 vector(vec2 v) {
        vec4 inverse = ORB_INVERSE;
        return vec2(dot(inverse.xy,v),dot(inverse.zw,v));
    }

    vec4 pixel(vec2 position) {
        float canvas = U[0].y;
        vec2 middle = vec2(canvas*0.5);
        vec2 q = position-middle-U[2].xy;
        vec2 p = vec2(dot(U[1].xy,q),dot(U[1].zw,q));
        vec3 surface = field(p);
        float d = surface.x;
        float aa = max(fwidth(d),0.0001);
        float inside = clamp(0.5-d/aa,0.0,1.0);
        vec2 normal = surface.yz/max(length(surface.yz),0.0001);
        vec4 base = baseTap(position/canvas);
        float outsideFade = 100.0;
        // Beyond the edge, transparent content on black with no outer shadow contributes
        // nothing. Keep derivative quads around the edge intact for refracted texture taps.
        if (d>max(outsideFade,2.0*aa) && base.a==0.0 && P[1].y==0.0 && dot(P[0].rgb,P[0].rgb)==0.0) {
            return vec4(0.0);
        }
        base = vec4(base.rgb+P[0].rgb*(1.0-base.a),1.0);
        vec4 outside = vec4(mix(base.rgb,vec3(P[3].y),P[1].y*gaussianTail((d-P[1].w)/P[1].z)),1.0);
        outside.a = 1.0;
        float backdrop = 1.0;
        vec4 color = outside;
        // Refraction cannot affect pixels outside the lens. Leave complete derivative quads
        // around its edge so implicit texture gradients retain the same mip selection.
        if (d<=max(outsideFade,2.0*aa)) {
            float depth = max(-d,0.0);
            float bend = -P[0].w*profile(depth,100.0);
            float fringe = P[1].x*profile(depth-50.0,300.0);
            vec4 scene = spectrum(position+vector(normal*bend),vector(vec2(normal.y,normal.x)*fringe));
            float luminance = dot(scene.rgb,vec3(0.2126,0.7152,0.0722));
            // Face tint and inner shadow shade the backdrop, not opaque artwork beneath it.
            scene.rgb += vec3(P[2].y-P[2].z*luminance)*(1.0-scene.a);
            backdrop = 1.0-inside*scene.a;
            color = mix(outside,scene,inside);
        }
        float ring = field(p+vec2(0.0,-200.0)).x;
        float shadow = P[2].x*clamp(gaussianTail(ring/54.0*0.70710659)-gaussianTail((ring+60.0)/54.0*0.70710659),0.0,1.0);
        color.rgb *= 1.0-shadow*backdrop;
        vec2 key = ORB_LIGHT;
        vec2 edge = vec2(key.y,-key.x);
        float bevel = highlight(d,aa,normal,edge,54.0,2.0944,0.02,0.75)+highlight(d,aa,normal,-edge,54.0,2.0944,0.02,0.75);
        color.rgb *= vec3(1.0)-0.8*bevel*(vec3(3.0)-2.0*color.rgb);
        color.rgb *= 1.0-0.01*(1.0-clamp(d/outsideFade,0.0,1.0))*backdrop;
        float sharp = highlight(d,aa,normal,key,6.0,1.0472,0.08,1.0)+highlight(d,aa,normal,-key,6.0,1.0472,0.08,1.0);
        float diffuse = highlight(d,aa,normal,key,108.0,2.0944,P[3].x,1.0)+highlight(d,aa,normal,-key,108.0,2.0944,P[3].x,1.0);
        color.rgb += vec3(P[2].w*(sharp+diffuse-sharp*diffuse));
        // P[3].z selects a scene already drawn by the host, rather than a flat backdrop.
        vec3 underlying = mix(P[0].rgb,base.rgb,P[3].z);
        color.rgb = clamp(color.rgb,vec3(0.0),vec3(1.0));
        vec3 coverage = max((underlying-color.rgb)/max(underlying,vec3(0.00001)),
                              (color.rgb-underlying)/max(vec3(1.0)-underlying,vec3(0.00001)));
        float alpha = max(inside,clamp(max(coverage.r,max(coverage.g,coverage.b)),0.0,1.0));
        return vec4(color.rgb-underlying*(1.0-alpha),alpha);
    }
`;
  const vertex = `#version 300 es
  void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(2.*p-1.,0.,1.);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  uniform vec2 resolution;
  uniform vec3 baseColor, pearl, ice;
  uniform float phase, corner, bend, dispersion;
  out vec4 outputColor;
  vec4 U[7],P[4];
  const float worldHeight=600.;
  vec2 extent(){return worldHeight*resolution/resolution.y;}
  // Exact silhouette; smooth optical depth where two flat faces meet inside.
  vec3 shapeField(vec2 p){
    vec2 q=abs(p)-extent()*.5+corner;
    vec2 outside=max(q,0.);
    float dist=length(outside)+min(max(q.x,q.y),0.)-corner;
    if(length(outside)>0.)return vec3(dist,normalize(outside)*sign(p));
    vec2 gap=max(-q,0.);
    float span=max(length(gap),.0001);
    // xy / hypot(x,y) tends to the nearest side on a flat and remains
    // differentiable across the diagonal. Its gradient is (y³,x³)/span³.
    vec2 weight=gap.yx/span;
    vec2 slope=weight*weight*weight;
    vec2 normal=slope/max(length(slope),.0001);
    return vec3(-corner-gap.x*gap.y/span,normal*sign(p));
  }
  #define ORB_SHAPE_SCALE 1.0
  // A dark studio reflection with two folded strips of light. Only this local
  // source is sampled by the lens; the host page and its label remain native.
  float square(float value){return value*value;}
  // A twisted translucent sheet viewed through the lens. The front and
  // back rims exchange depth as the sheet turns. Their projected edges
  // pinch together at a fold and open into a fan further along the sheet.
  float glassBand(float distance, float width){
    float u=distance/width;
    return 1./(1.+u*u);
  }
  float glassClock(float t){
    return t+.36*sin(t-.7)+.12*sin(2.*t+.25);
  }
  vec4 tap(vec2 uv){
    vec2 p=(uv-.5)*1086./worldHeight;
    float x=p.x/(resolution.x/resolution.y);
    float t=glassClock(phase*6.2831853);
    float axis=.20*cos(t+.85)+.066*sin(2.*t-.4);
    float u=x-axis;
    // A moving pocket in the rear interface magnifies the same sheet. Its
    // smooth footprint goes to zero at the lip, including at a square corner.
    vec2 lensCenter=vec2(axis+.12*cos(t+.56),.11*sin(t-.9));
    vec2 pocket=(vec2(x,p.y)-lensCenter)/vec2(.148,.305);
    pocket.x+=.32*pocket.y*cos(t);
    float lip=length(pocket)-1.;
    float thickness=1.-smoothstep(.0,1.,dot(pocket,pocket));
    float power=thickness*(.28+.60*bend/350.);
    u-=power*.13*pocket.x;
    p.y-=power*(.24*pocket.y+.085*cos(t));
    float twist=5.6*u+t+.53*sin(7.*u-t);
    float spine=.14*sin(6.*u+t)+.13*cos(9.*u-t)-.036;
    float envelope=exp(-7.5*u*u);
    float opening=(.08+.22*envelope)*sin(twist);
    float y=p.y-spine;
    // The returning face bends towards the viewer. Thickness, visibility
    // and specular focus all follow the same projected turn.
    float front=y-opening;
    float rear=y+.73*opening-.034*cos(twist);
    float focus=.5+.5*cos(twist-.45);
    float gleam=envelope*(.25+.75*square(focus));
    float returnLight=envelope*(.18+.65*square(1.-focus));
    float width=.012+.021*(1.-focus);
    float face=gleam*(.66*glassBand(front,width)+.29*glassBand(front,.086));
    float back=returnLight*(.68*glassBand(rear,.022)+.28*glassBand(rear,.11));
    float veil=gleam*(.16*glassBand(y-opening*.64,width)
                      +.10*glassBand(y-opening*.32,width*.84));
    // A faint internal image of the crease is displaced inside the glass.
    vec2 keyDirection=vec2(cos(t+.6),sin(t+.6));
    float glint=clamp(dot(pocket,keyDirection),0.,1.);
    float rim=glassBand(lip,.058)*(.035+.67*glint*glint);
    float split=dispersion*.00094*(.25+thickness+gleam);
    vec3 distances=(front+vec3(-split,0.,split))/(width*.63);
    vec3 focusColor=1./(1.+distances*distances);
    vec3 reflection=pearl*(face+veil+rim)+ice*back+
                    mix(ice,pearl,.75)*focusColor*(.23+.96*power)*gleam;
    return vec4(baseColor+(1.-baseColor)*(1.-exp(-reflection)),1.);
  }

  // A second interface at the lip: the curved front surface reflects a wide
  // studio light and the rear surface focuses it into a narrower spectral arc.
  vec3 shellLight(vec2 p, float turn){
    vec3 surface=shapeField(p);
    float depth=max(0.,-surface.x)/worldHeight;
    vec2 uv=p/extent();
    float bevel=.13+.075*bend/350.;
    float u=clamp(depth/bevel,0.,1.);
    float grazing=1.-u;
    vec3 n=vec3(surface.yz*grazing,sqrt(max(0.,1.-grazing*grazing)));
    vec3 reflected=reflect(vec3(0,0,-1),n);
    float t=glassClock(turn);
    float sway=sin(t);
    float beamX=.29*cos(t+.28)+.08*sin(2.*t-.65);
    float returnX=-.28*cos(t-.64)-.08*sin(2.*t+.4);
    vec3 key=normalize(vec3(.72*cos(t+.28),-.64,.38+.16*sway));
    vec3 fill=normalize(vec3(-.71*cos(t-.64),.58,.44-.14*sway));
    float k=max(0.,dot(reflected,key)), f=max(0.,dot(reflected,fill));
    float left=exp(-13.*square(uv.x-beamX));
    float right=exp(-17.*square(uv.x-returnX));
    float edge=exp(-depth/.006);
    float fresnel=edge*(.09+.32*left+.19*right)+.055*pow(grazing,3.);
    vec3 scatter=pearl*left*(.44*pow(k,3.)+.35*pow(k,25.))
                +ice*right*(.46*pow(f,3.)+.45*pow(f,23.));
    // Dispersion follows the turning inner surface. The three channel peaks
    // overlap in white at the focus and separate along the softer shoulder.
    float topFace=smoothstep(-.30,.30,-uv.y);
    float arc=.072+.056*cos(uv.x*11.+uv.y*2.9+t);
    arc+=.026*sin(uv.y*7.-t)*bend/350.;
    float delta=dispersion*.0028;
    float width=.022+.008*cos(uv.x*11.+sway);
    vec3 distanceToArc=(depth-arc+vec3(-delta,0.,delta))/width;
    vec3 spectrumBand=exp(-distanceToArc*distanceToArc);
    float shoulder=mix(right*right,left*left,topFace);
    float illumination=.14*left*pow(k,4.)+.25*right*pow(f,4.)+.91*shoulder;
    // A wider transmitted lobe behind the caustic gives depth between the
    // hairline of the front face and the coloured focus on the inner lip.
    float broad=exp(-square((depth-arc+.012)/.085));
    vec3 haze=(.24*broad+.10*exp(-abs(distanceToArc)*.52))*shoulder;
    // The back face echoes the front reflection. The separation opens on the
    // shoulder, then pinches shut, like a folded edge seen through thick glass.
    float opening=.5+.5*sin(12.*uv.x+3.*uv.y+t);
    float echoDepth=arc+.018+opening*opening*(.048+.048*bend/350.);
    float echo=(depth-echoDepth)/(.010+.009*opening);
    vec3 backFace=mix(pearl,ice,.35)*shoulder*opening*
                  (.27*exp(-echo*echo)+.13*exp(-abs(echo)*.32));
    return fresnel*mix(ice,pearl,.6)+scatter+backFace+(haze+.88*spectrumBand*illumination)*mix(ice,pearl,left);
  }
  vec4 baseTap(vec2 uv){return vec4(baseColor,1.);}
  ${optics}
  void main(){
    float t=phase*6.2831853;
    U[0]=vec4(0,1086.,300.,1800.);
    U[1]=vec4(1,0,0,1); U[2]=vec4(0,0,0,glassClock(t)-.68);
    P[0]=vec4(baseColor,bend);
    P[1]=vec4(dispersion,0,240,60);
    P[2]=vec4(.24,0,.08,1.);
    P[3]=vec4(.018,1,0,1800.);
    vec2 p=(vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y)/resolution-.5)*extent();
    vec4 lens=pixel(p+543.);
    vec3 color=lens.rgb+baseColor*(1.-lens.a);
    vec3 shell=shellLight(p,t);
    outputColor=vec4(color+(1.-color)*(1.-exp(-shell*1.45)),1.);
  }`;

  // One GPU context per document, including when several snippets are pasted.
  // Each visible button has its own 2D canvas and playback clock.
  let gpu;
  function makeRenderer() {
    const surface=document.createElement('canvas');
    const gl=surface.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null;}
    gl.useProgram(program);
    surface.addEventListener('webglcontextlost',event=>{event.preventDefault();});
    surface.addEventListener('webglcontextrestored',()=>{gpu=undefined;});
    const locations={};
    for(const key of ['resolution','baseColor','pearl','ice','phase','corner','bend','dispersion'])locations[key]=gl.getUniformLocation(program,key);
    return {surface,gl,locations};
  }
  // Resolve edited CSS colours once per palette, including named and functional colours.
  const swatch=document.createElement('canvas');
  swatch.width=swatch.height=1;
  const parser=swatch.getContext('2d',{willReadFrequently:true});
  function rgb(color){
    parser.clearRect(0,0,1,1);parser.fillStyle='black';parser.fillStyle=color;parser.fillRect(0,0,1,1);
    return Array.from(parser.getImageData(0,0,1,1).data.slice(0,3),v=>v/255);
  }
  class GlassLens extends HTMLElement {
    connectedCallback(){
      this.canvas=this.firstElementChild || this.appendChild(document.createElement('canvas'));
      this.context=this.canvas.getContext('2d');
      this.key='';
      this.observer=new IntersectionObserver(entries=>{
        cancelAnimationFrame(this.frame);
        if(entries.at(-1).isIntersecting && this.isConnected)this.tick();
      });
      this.observer.observe(this);this.paintFrame();
    }
    disconnectedCallback(){this.observer.disconnect();cancelAnimationFrame(this.frame);}
    tick=()=>{this.paintFrame();this.frame=requestAnimationFrame(this.tick);};
    paintFrame(){
      if(!this.clientWidth || !this.clientHeight || !this.context)return;
      if(gpu===undefined)gpu=makeRenderer();
      if(!gpu || gpu.gl.isContextLost()){this.canvas.hidden=true;this.key='';return;}
      const css=getComputedStyle(this);
      const value=k=>css.getPropertyValue('--lumen-'+k).trim();
      const base=value('base')||'#101116',primary=value('primary')||'#f4ece6',secondary=value('secondary')||'#accaf5';
      const phase=Number(value('glasslens-phase'))||0;
      const corner=parseFloat(value('radius'))||0;
      const bend=Number(value('refraction')||190),spread=Number(value('dispersion')||4);
      const bounds=this.getBoundingClientRect();
      if(!bounds.width || !bounds.height)return;
      const ratio=Math.min(devicePixelRatio||1,3,Math.sqrt(1600000/(bounds.width*bounds.height)));
      const w=Math.max(1,Math.round(bounds.width*ratio)),h=Math.max(1,Math.round(bounds.height*ratio));
      const key=[w,h,corner,bend,spread,phase,base,primary,secondary].join('|');
      if(key===this.key)return;
      this.key=key;
      const {surface,gl,locations:u}=gpu;
      if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h;}
      if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
      gl.viewport(0,0,w,h);
      gl.uniform2f(u.resolution,w,h);
      const paletteKey=[base,primary,secondary].join('|');
      if(this.paletteKey!==paletteKey){
        this.palette=[base,primary,secondary].map(rgb);
        this.paletteKey=paletteKey;
      }
      gl.uniform3fv(u.baseColor,this.palette[0]);gl.uniform3fv(u.pearl,this.palette[1]);gl.uniform3fv(u.ice,this.palette[2]);
      gl.uniform1f(u.phase,phase);gl.uniform1f(u.corner,Math.min(corner,this.clientHeight/2,this.clientWidth/2)*600/this.clientHeight);
      gl.uniform1f(u.bend,bend);gl.uniform1f(u.dispersion,spread);
      gl.drawArrays(gl.TRIANGLES,0,3);
      this.context.drawImage(surface,0,0);this.canvas.hidden=false;
    }
  }
  customElements.define('lumen-glass-lens',GlassLens);
}
installLumenGlassLens();
