// The Beauty Bar: makeup as data (beauty.json), her face shapes (beauty/faces.json, beauty/<doll>.webp, made by beauty_art.py) and the vanity.
// Makeup is part of an outfit, as fit.Makeup, so looks, undo, save codes and backups carry it like clothes.
const Beauty={on:false,part:'presets',section:'',near:true,bald:false,
load(b,faces){Object.assign(this,b);this.shapes=faces;for(const n in faces)ATLAS['beauty-'+n]={file:'../beauty/'+n+'.webp'}},
look(n=who){return S.fits[n].Makeup||{}},
is:(a,b)=>Object.keys({...a,...b}).every(p=>JSON.stringify(a[p])===JSON.stringify(b[p])),
set(m){change({...S.fits[who],Makeup:m})},
// A new piece starts with the part's first style and finish; a new shade, style or finish keeps the rest.
edit(p,o){const m=this.look(),now=m[p]||{shade:this.group(this.parts[p].tab||p).map(k=>m[k]?.shade).find(s=>s)},P=this.parts[p];this.set({...m,[p]:{style:Object.keys(P.styles)[0],finish:P.finishes[0],...now,shade:now.shade||this.palettes[P.palettes[0]][0],...o}})},
// A part and those that share its tab, like top and bottom lashes.
group(p){return Object.keys(this.parts).filter(k=>k===p||this.parts[k].tab===p)},
random(){const any=l=>l[Math.random()*l.length|0],m={};for(const p in this.parts){const P=this.parts[p];m[p]=!p.startsWith('l')&&Math.random()<.08?null:{style:any(Object.keys(P.styles)),shade:p==='lashes'||p==='lower'?'black':any(this.palettes[P.palettes[p==='liner'?0:Math.random()*P.palettes.length|0]]),finish:any(P.finishes)}}this.set(m)},
// ---- drawing. Everything is in doll canvas units, so it is as sharp as the screen allows at any zoom.
pads:{},pad(i,w,h){const c=this.pads[i]??=document.createElement('canvas');if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,c.width,c.height);return g},
// One sparkle sheet for every finish: fine dust with a few bigger stars.
dust(big){const k=big?'glitter':'shimmer';if(this[k])return this[k];const c=this[k]=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=384;let s=big?7:3;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#fff';
for(let i=0;i<(big?2600:5200);i++){g.globalAlpha=r()**2*(big?1:.8);const d=big?1+r()*2.2:.8+r()*.9;g.fillRect(r()*384,r()*384,d,d)}
for(let i=0;i<(big?120:34);i++){const x=r()*384,y=r()*384,d=(big?3:2)+r()*3;g.globalAlpha=.6+r()*.4;g.beginPath();g.moveTo(x,y-d);g.quadraticCurveTo(x,y,x+d,y);g.quadraticCurveTo(x,y,x,y+d);g.quadraticCurveTo(x,y,x-d,y);g.quadraticCurveTo(x,y,x,y-d);g.fill()}return c},
mix(a,b,t){const v=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=v(a),y=v(b);return'rgb('+x.map((q,i)=>Math.round(q+(y[i]-q)*t))+')'},
// A shape in one colour. keep = its own light and shade shows through (lips); sparkle = strength of the dust on it.
tint(g,img,f,color,alpha,{keep,stain,glow,sparkle=0,big}={}){const[x,y,w,h,cx,cy,s]=f,q=this.pad(0,w,h);q.drawImage(img,x,y,w,h,0,0,w,h);q.globalCompositeOperation=keep?'multiply':'source-in';q.fillStyle=color;q.fillRect(0,0,w,h);if(keep){q.globalCompositeOperation='destination-in';q.drawImage(img,x,y,w,h,0,0,w,h)}
// stain sinks into the skin before it covers it (blush); glow lightens instead of covering
if(stain){g.globalCompositeOperation='multiply';g.globalAlpha=alpha*stain;g.drawImage(q.canvas,0,0,w,h,cx,cy,w/s,h/s);alpha*=1-stain*.7}g.globalCompositeOperation=glow?'screen':'source-over';
g.globalAlpha=alpha;g.drawImage(q.canvas,0,0,w,h,cx,cy,w/s,h/s);g.globalCompositeOperation='source-over';
if(sparkle){const d=this.pad(1,w,h);d.drawImage(img,x,y,w,h,0,0,w,h);d.globalCompositeOperation='source-in';d.fillStyle=d.createPattern(this.dust(big),'repeat');d.setTransform(s/3,0,0,s/3,0,0);d.fillRect(0,0,w*3/s,h*3/s);g.globalAlpha=Math.min(1,sparkle*(alpha*.5+.5));g.drawImage(d.canvas,0,0,w,h,cx,cy,w/s,h/s)}g.globalAlpha=1},
draw(g,img,n,m,hair){const F=this.shapes[n],A=this.faces[n]||{melt:'#c08070',gain:{}},has=p=>m[p]!==undefined,own=(k,a=1)=>{const f=F[k];if(!f)return;g.globalAlpha=a;g.drawImage(img,f[0],f[1],f[2],f[3],f[4],f[5],f[2]/f[6],f[3]/f[6]);g.globalAlpha=1};
const put=(p,o)=>{const P=this.parts[p],v=m[p];if(!v)return;const st=P.styles[v.style]||Object.values(P.styles)[0],[,main,deep]=this.shades[v.shade]||this.shades[this.palettes[P.palettes[0]][0]],fin=this.finishes[v.finish]||{},gain=(A.gain[p]||1)*(v.sheer?.55:1);
for(const[k,c,a]of st.shapes)if(F[k])this.tint(g,img,F[k],this.mix(c==='deep'&&deep||main,A.melt,o?.melt||0),Math.min(1,a*gain),{...o,sparkle:c==='main'?fin.sparkle:0,big:v.finish==='glitter'});return fin};
if(has('blush')){own('cheeks');put('blush',{melt:.10,stain:.6})}
// Touching one eye product redraws the eye in layers, so what she was drawn with stays for the others.
if(has('shadow')||has('liner')||has('lashes')||has('lower')){own(has('shadow')?'bare':'lid');put('shadow',{melt:.10});has('liner')?put('liner'):own('own-liner');has('lower')?put('lower'):own('own-lower');has('lashes')?put('lashes'):own('own-lash')}
if(has('lips')){if(m.lips){if(m.lips.style==='stain'||m.lips.sheer)this.tint(g,img,F.lips,A.bareLips,1,{keep:1});const fin=put('lips',{keep:1,melt:.05});if(fin?.shine)own('lip-gloss',fin.shine)}else this.tint(g,img,F.lips,A.bareLips,1,{keep:1})}
put('glow',{glow:1});if(m.blush||m.glow)own('marks');if(hair)own('hair')},
active(n,fit){return Object.keys(fit.Makeup||{}).length&&this.shapes[n]},
sheet(n){return sheet('beauty-'+n)},
// ---- the vanity: her whole face fills the stage. view = [middle, at least this wide, at least this high]
frame(){const b=$('stage'),r=Math.min(3,devicePixelRatio||1,1700/Math.max(b.clientWidth,b.clientHeight,1)),W=Math.max(1,b.clientWidth*r),H=Math.max(1,b.clientHeight*r),[y,w,h]=this.view,z=Math.min(W/w,H/h);return{W:Math.round(W),H:Math.round(H),z,x:W/2/z-511,y:H/2/z-y-UP}},
eye:[437,119,66,46],
get close(){return this.on&&this.near},
// Small portrait for a card: her own face, or only one eye, wearing it. [left, top, width, height]
async face(c,n,m,[l,t,w,h]=[417,58,188,188]){c.width=264;c.height=264*h/w;const k=n+'-base'+DOLLS[n].topBase+'-nh',[b,img]=await Promise.all([cut(k),this.sheet(n)]),g=c.getContext('2d'),o=SPR[k].spriteSourceSize,z=264/w;g.imageSmoothingQuality='high';g.setTransform(z,0,0,z,-l*z,-t*z);g.drawImage(b,o.x,o.y);this.draw(g,img,n,m)},
// ---- the counter
open(){this.on=true;close=false;if(size==='down')resize('mid');kind='';render()},
leave(){this.on=false;kind='';render()},
tabs(){const m=this.look(),T=[['presets','Presets','M4 18.500h16V21H4zM3 7l5 4 4-7 4 7 5-4-1.800 10H4.800z'],...Object.entries(this.parts).filter(([,p])=>!p.tab).map(([k,p])=>[k,p.label,p.icon]),['soon','Soon',ICONS.more]];$('cats').style.setProperty('--n',4);
for(const[k,t,i]of T){const b=el('cats',t,()=>{this.part=k;this.section='';if(size==='down')resize('mid');render()},k===this.part);b.prepend(icon(i));b.setAttribute('aria-pressed',k===this.part);if(this.group(k).some(q=>m[q]))b.classList.add('done')}},
counter(){let p=this.part;const m=this.look();
if(p==='soon'){for(const k in this.soon){const[t,i]=this.soon[k],b=el('items','',()=>{});b.className='theme soon';b.disabled=true;b.append(icon(i));App.make('span',t+'\ncoming soon ✨',b)}return}
const card=(t,look,on=this.is(m,look),f=()=>this.set(copy(look)),view)=>{const b=el('items','',f,on);b.classList.add('theme','face',...view?['eye']:[]);b.setAttribute('aria-pressed',on);const c=document.createElement('canvas');b.append(c);this.face(c,who,look,view).catch(()=>0);App.make('span',(on?'✓ ':'')+t,b)};
if(p==='presets'){for(const q of this.presets)card(q.name,q.look);card('Her original face',{});return}
const pill=(t,on,f)=>el('kinds',t,f,on).setAttribute('aria-pressed',!!on),all=this.group(p),cards=this.parts[p].cards;
// Shapes with pictures get a section each, and share one for colour.
if(cards){const go=this.section||=p;for(const k of[...all,'color'])pill(this.parts[k]?.cards||'Color',go===k,()=>{this.section=k;render()});
if(go!=='color'){const now=m[go],bare=Object.fromEntries([...this.group('liner'),...this.group('lashes')].map(k=>[k,null])),eye=(t,v,on,f)=>card(t,{...bare,[go]:v},on,f,this.eye),like=now||all.map(k=>m[k]).find(v=>v)||{};
for(const s in this.parts[go].styles)eye(this.parts[go].styles[s].label,{finish:this.parts[go].finishes[0],...like,shade:like.shade||'black',style:s},now?.style===s,()=>this.edit(go,{style:s}));
eye('Original',undefined,now===undefined,()=>{const o={...m};delete o[go];this.set(o)});eye('None',null,now===null,()=>this.set({...m,[go]:null}));return}
p=all.find(k=>m[k])||p}
const P=this.parts[p],v=m[p],dye=o=>{if(!cards)return this.edit(p,o);const on=all.filter(k=>m[k]!==null);if(on.length<2)return this.edit(on[0]||p,o);const n={...m};for(const k of on){const Q=this.parts[k];n[k]={style:Object.keys(Q.styles)[0],finish:Q.finishes[0],shade:'black',...n[k],...o}}this.set(n)};
if(!cards)for(const s in P.styles)pill(P.styles[s].label,v?.style===s,()=>this.edit(p,{style:s}));
if(P.finishes.length>1){App.make('i','',$('kinds'));for(const f of P.finishes)pill(this.finishes[f].label,v?.finish===f,()=>dye({finish:f}))}
App.make('i','',$('kinds'));pill('Sheer',v?.sheer,()=>dye({sheer:!v?.sheer||undefined}));
const pan=(t,on,f,css,cls)=>{const b=el('items','',f,on);b.classList.add('pan',...cls||[]);b.setAttribute('aria-pressed',!!on);const i=App.make('i','',b);if(css)i.style.setProperty('--shade',css);App.make('span',t,b);return i};
if(!cards){pan('Original',v===undefined,()=>{const o={...m};delete o[p];this.set(o)},'',['own']);pan('None',v===null,()=>this.set({...m,[p]:null}),'',['none'])}
const fin=v?.finish||P.finishes[0];for(const q of new Set(P.palettes.flatMap(l=>this.palettes[l]))){const[t,c]=this.shades[q];pan(t,v?.shade===q,()=>dye({shade:q}),c,[fin])}}};
