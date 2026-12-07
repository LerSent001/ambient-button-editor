let language='en';
try {if(localStorage.getItem('lumen.language')==='zh')language='zh'}catch{}
const english={
 '复制 Agent JSON':'Copy Agent JSON','已复制 Agent JSON':'Agent JSON copied',
 '左端色':'Left edge','左翼色':'Left wing','左中过渡色':'Inner left','中央过渡色':'Centre blend','右端色':'Right edge',
 '更多颜色':'More colors','氛围按钮编辑器':'Ambient Button Editor','效果预设':'Presets','样式参数':'Style','按钮外观':'Button','显示文字':'Label','按钮底色':'Background','文字色':'Text color','光效配色':'Effect colors','主题色':'Theme color','辅助主题色':'Accent color','光效参数':'Effect','运动规律':'Easing','查看代码':'View code','成品代码':'Export code','复制代码':'Copy code','已复制代码':'Code copied','复制':'Copy','重置样式':'Reset style','语言':'Language','导出格式':'Export format','缩小':'Zoom out','放大':'Zoom in','暂停':'Pause','播放':'Play','关闭':'Close','预览悬停':'Preview hover','结束悬停预览':'End hover preview','筛选预设分类':'Filter presets','全部类型':'All types','内部氛围光':'Inner glow','描边光边':'Border glow','混合光效':'Layered glow','动画周期':'Duration','圆角':'Corner radius','外部光晕':'Outer glow','文字大小':'Font size','默认':'Default','先快后慢':'Ease out','先慢后快':'Ease in','两边慢中间快':'Ease in and out','两边快中间慢':'Fast ends, slow middle',
 '亮核':'Highlight core','白色反光':'White reflection','边缘高光':'Rim highlight','上沿亮斑':'Top highlight','深层散射':'Deep scattering','玻璃边缘':'Glass edge','玻璃内光':'Inner glass glow','烟光外晕':'Smoke halo','紫色光带':'Violet band','粉色光带':'Pink band','上段轮廓':'Upper rim','下段轮廓':'Lower rim','蓝紫光带':'Indigo band','黄绿光带':'Lime band','橙色光带':'Orange band','左侧光晕':'Left halo','右侧光晕':'Right halo','暗面':'Shadow','冷白亮核':'Cool highlight','暖白亮核':'Warm highlight','金色折射':'Gold refraction','红色折射':'Red refraction','暖暗面':'Warm shadow','冷暗面':'Cool shadow','紫色折射':'Violet refraction','蓝色折射':'Blue refraction','冰蓝亮部':'Ice highlight','暖白亮部':'Ivory highlight','反射暗部':'Reflection shadow','反光色':'Reflection','基础边线':'Base outline','外晕色':'Halo color',
 '反光角度':'Reflection angle','光源方向':'Light direction','反光环宽度':'Rim width','粒子上升高度':'Particle rise','光区高度':'Light depth','散射光强度':'Scattering','前景散景亮度':'Bokeh intensity','颗粒辉光':'Particle glow','颗粒尺寸':'Pixel size','折射强度':'Refraction','色散':'Dispersion','粒子数量':'Particles','烟光浓度':'Smoke density','光环宽度':'Ring width','光边宽度':'Border width','光晕扩散':'Glow spread','光源高度':'Light height','点亮时长':'Ignition time','微粒亮度':'Spark intensity','光束开角':'Beam angle','入光时长':'Reveal time'
};
function t(key){
 if(language==='en')return english[key]||key;
 return key==='Sparkle'?'星光粒子':key;
}
const icons={
 plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',play:'<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',reset:'<path d="M3 5v5h5M4 9a8 8 0 1 1-.3 6"/>',cursor:'<path d="m4 3 7 18 3-7 7-3z"/>',code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5"/>',
 github:'<path d="M9 20c-4 1-4-2-6-2m12 4v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.8a5.3 5.3 0 0 0-1.4-3.7 5 5 0 0 0-.2-3.6s-1.1-.4-3.7 1.4a13 13 0 0 0-6.7 0C5.7 1 4.6 1.4 4.6 1.4a5 5 0 0 0-.2 3.6A5.3 5.3 0 0 0 3 8.7c0 5.3 3.2 6.5 6.2 6.8a3.4 3.4 0 0 0-.9 2.6V22"/>',x:'<path d="M4 3h4l12 18h-4zM20 3l-6.9 8.2M4 21l6.9-8.2"/>'
};
function icon(el,name){el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
function tip(el,key){el.dataset.tip=key;el.setAttribute('aria-label',t(key))}
function localize(){
 document.documentElement.lang=language==='en'?'en':'zh-CN';
 document.title='Lumen · '+t('氛围按钮编辑器');
 document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
 document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));
 document.querySelectorAll('[data-tip]').forEach(el=>tip(el,el.dataset.tip));
 document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.lang===language));
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const help=document.querySelector('#tip');
let tipOwner;
function hideTip(){tipOwner?.removeAttribute('aria-describedby');tipOwner=null;help.hidden=true}
function showTip(el){
 if(!el)return;
 hideTip();(el.closest('dialog')||document.body).append(help);tipOwner=el;el.setAttribute('aria-describedby','tip');help.textContent=t(el.dataset.tip);help.hidden=false;
 const rect=el.getBoundingClientRect(),w=help.offsetWidth,h=help.offsetHeight;
 help.style.left=Math.max(5,Math.min(innerWidth-w-5,rect.left+(rect.width-w)/2))+'px';
 help.style.top=(rect.bottom+h+8<innerHeight?rect.bottom+5:rect.top-h-5)+'px';
}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')showTip(e.target.closest('[data-tip]'))});
document.addEventListener('pointerout',e=>{if(tipOwner&&!tipOwner.contains(e.relatedTarget))hideTip()});
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))showTip(e.target.closest('[data-tip]'))});
document.addEventListener('focusout',hideTip);document.addEventListener('click',hideTip);document.addEventListener('scroll',hideTip,true);
