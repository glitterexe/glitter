// The Beauty Bar: makeup as data (beauty.json), her face shapes (beauty/faces.json, beauty/<doll>.webp, made by beauty_art.py) and the vanity.
// Makeup is part of an outfit, as fit.Makeup, so looks, undo, save codes and backups carry it like clothes.
const Beauty={on:false,part:'presets',section:'',near:true,bald:false,
load(b,faces,own){Object.assign(this,b);this.shapes=faces;this.own=own;for(const n of[...Object.keys(faces),'shapes'])ATLAS['beauty-'+n]={file:'../beauty/'+n+'.webp'}},
look(n=who){return S.fits[n].Makeup||{}},
is:(a,b)=>Object.keys({...a,...b}).every(p=>JSON.stringify(a[p])===JSON.stringify(b[p])),
set(m){change({...S.fits[who],Makeup:m})},
// Her features (parts with pick): eye shape, contacts, lip shape. Presets and the dice change the makeup and leave them as they are.
split(m,own){return Object.fromEntries(Object.entries(m).filter(([k])=>!!this.parts[k]?.pick===own))},
// A new piece starts with the part's first style and finish; a new shade, style or finish keeps the rest.
edit(p,o){const m=this.look();if(this.parts[p].pick)return this.set({...m,[p]:o});const now=m[p]||{shade:this.group(this.parts[p].tab||p).map(k=>m[k]?.shade).find(s=>s)},P=this.parts[p];this.set({...m,[p]:{style:Object.keys(P.styles)[0],finish:P.finishes[0],...now,shade:now.shade||this.palettes[P.palettes[0]][0],...o}})},
// Saves what is on her face, for any of the girls to wear again.
keep(){const m=copy(this.look()),L=S.makeup;this.part='presets';this.section='';if(!Object.values(m).some(Boolean))App.banner('Put some makeup on her first ♡');else if(L.some(q=>this.is(m,q.look)))App.banner('You already saved this one ♡');else{L.push({look:m});App.banner('Makeup saved ♡ Name it below. All three girls can wear it.')}render()},
// A part and those that share its tab, like top and bottom lashes.
group(p){return Object.keys(this.parts).filter(k=>k===p||this.parts[k].tab===p)},
random(){const any=l=>l[Math.random()*l.length|0],m=this.split(this.look(),true);for(const p in this.parts){const P=this.parts[p];if(P.pick)continue;m[p]=!p.startsWith('l')&&Math.random()<.08?null:{style:any(Object.keys(P.styles)),shade:p==='lashes'||p==='lower'?'black':any(this.palettes[P.palettes[p==='liner'?0:Math.random()*P.palettes.length|0]]),finish:any(P.finishes)}}this.set(m)},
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
draw(g,[img,own_],n,m={},hair){const F=this.shapes[n],O=this.own,me=O.girls[n],base=g,A=this.faces[n]||{melt:'#c08070',gain:{}},has=p=>m[p]!==undefined,own=(k,a=1)=>{const f=F[k];if(!f)return;g.globalAlpha=a;g.drawImage(img,f[0],f[1],f[2],f[3],f[4],f[5],f[2]/f[6],f[3]/f[6]);g.globalAlpha=1};
const put=(p,o)=>{const P=this.parts[p],v=m[p];if(!v)return;const st=P.styles[v.style]||Object.values(P.styles)[0],[,main,deep]=this.shades[v.shade]||this.shades[this.palettes[P.palettes[0]][0]],fin=this.finishes[v.finish]||{},gain=(A.gain[p]||1)*(v.sheer?.55:1);
for(const[k,c,a]of st.shapes)if(F[k])this.tint(g,img,F[k],this.mix(c==='deep'&&deep||main,A.melt,o?.melt||0),Math.min(1,a*gain),{...o,sparkle:c==='main'?fin.sparkle:0,big:v.finish==='glitter'});return fin};
if(has('blush')){own('cheeks');put('blush',{melt:.10,stain:.6})}
// Touching one eye product redraws the eye in layers, so what she was drawn with stays for the others. A new eye shape bends those same layers, so every liner, lash and shadow fits it.
const skin=()=>{own(has('shadow')?'bare':'lid');put('shadow',{melt:.10})},ink=()=>{const all=!has('liner')&&!has('lashes');all?own('own-ink'):has('liner')?put('liner'):own('own-liner');has('lower')?put('lower'):own('own-lower');all||(has('lashes')?put('lashes'):own('own-lash'))},
E=me&&O.eyes[m.eyes?.style],lens=me&&O.frames['lens-'+m.contacts?.style];
if(E||lens){const to=me.eyes.map(e=>this.bend(e,E));to.forEach(t=>this.ball(g,own_,lens||O.frames['iris-'+n],t,A.white));
if(E){const z=base.getTransform().a>3.2?6:3,k=n+z+JSON.stringify([m.eyes,m.shadow,m.liner,m.lashes,m.lower]),c=this.lids.get(k)||this.warp(k,z,to,f=>{g=f},[skin,ink]);g=base;g.drawImage(c,412,96,200,100)}else{skin();ink()}}
else if(A.even||has('shadow')||has('liner')||has('lashes')||has('lower')){skin();ink()}
const L=me&&O.lips[m.mouth?.style];if(L)this.mouth(g,own_,n,m,L,A,put);
else if(has('lips')){if(m.lips){if(m.lips.style==='stain'||m.lips.sheer)this.tint(g,img,F.lips,A.bareLips,1,{keep:1});const fin=put('lips',{keep:1,melt:.05});if(fin?.shine)own('lip-gloss',fin.shine)}else this.tint(g,img,F.lips,A.bareLips,1,{keep:1})}
put('glow',{glow:1});if(m.blush||m.glow)own('marks');if(hair)own('hair')},
// ---- her features (beauty/shapes.json). An eye: x = even steps across it, up and lo = its lids, iris = [middle x, y, radius], s = which side its outer corner is on.
lids:new Map(),
// Where the lids go for a new shape: her own width and tilt, with the shape's curves. Without a shape it is her own eye.
bend(e,E){const n=e.x.length-1,o={...e,x1:e.x,up1:e.up,lo1:e.lo};if(!E)return o;const w0=e.x[n]-e.x[0],w=w0*E.w,c=(e.x[0]+e.x[n])/2-e.s*w0*.04*(E.w-1),i=e.s>0?0:n,t=(e.up[i]-e.up[n-i])/w0+E.tilt,y=(e.up[0]+e.up[n])/2;
o.iris=[e.iris[0],e.iris[1],e.iris[2]*E.iris];o.x1=e.x.map((_,k)=>c-w/2+w*k/n);const line=k=>y+t*w*(.5-(e.s>0?k:n-k)/n),at=(a,k)=>a[e.s>0?k:n-k]*w;o.up1=e.x.map((_,k)=>line(k)-at(E.up,k)*1.16);o.lo1=e.x.map((_,k)=>line(k)+at(E.lo,k)*1.1);return o},
// The eyeball: white, a round iris resting on the lower lid as in her own eyes, and the shade of the upper lid. What the lids cover stays covered.
ball(g,img,f,t,white='#ece2e8'){const n=t.x.length-1,[cx,,r]=t.iris,x=cx+(t.x1[0]+t.x1[n]-t.x[0]-t.x[n])/2,k=Math.max(0,Math.min(n,Math.round((x-t.x1[0])/(t.x1[n]-t.x1[0])*n))),y=t.lo1[k]-r+.4,
lid=(a,o)=>a.map((v,i)=>[t.x1[i],v+o]),line=P=>P.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)),shape=(a,b)=>{g.beginPath();line([...a,...b.reverse()]);g.closePath()};g.save();shape(lid(t.up1,-.7),lid(t.lo1,.5));g.clip();g.fillStyle=white;g.fillRect(cx-40,y-40,80,80);
g.drawImage(img,f[0],f[1],f[2],f[3],x-r,y-r,2*r,2*r);g.fillStyle='#2a1420';g.globalAlpha=.055;for(let d=.6;d<5.4;d+=.6){shape(lid(t.up1,-1),lid(t.up1,d));g.fill()}g.restore()},
// Bends drawn layers from her own lids to the new ones, one thin column at a time: [skin, which eases out to nothing around the eye, ink, which keeps its height and moves with the lid].
warp(k,z,to,aim,jobs){const W=200*z,H=100*z,out=document.createElement('canvas'),o=out.getContext('2d'),c=document.createElement('canvas'),q=c.getContext('2d');c.width=out.width=W;c.height=out.height=H;o.imageSmoothingQuality='high';
jobs.forEach((job,ink)=>{q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);q.setTransform(z,0,0,z,-412*z,-96*z);aim(q);job();const mid=(to[0].x[to[0].x.length-1]+to[1].x[0])/2;
for(const t of to){const n=t.x.length-1,a0=t.x1[0],b0=t.x1[n],a=t.x[0],b=t.x[n],left=b<mid,L=left?412:mid,R=left?mid:612,far=ink?60:13,at=(l,x,X)=>{const u=Math.max(0,Math.min(n,(x-X[0])/(X[n]-X[0])*n)),i=Math.min(n-1,u|0);return l[i]+(l[i+1]-l[i])*(u-i)},ease=d=>d>=far?0:ink?1:(1-d/far)**2*(1+2*d/far);
for(let px=Math.round((L-412)*z);px<Math.round((R-412)*z);px++){const x=412+(px+.5)/z,d=x<a0?a0-x:x>b0?x-b0:0,sx=x<a0?x+(a-a0)*ease(d):x>b0?x+(b-b0)*ease(d):a+(x-a0)/(b0-a0)*(b-a),e=ease(d),u0=at(t.up,sx,t.x),l0=at(t.lo,sx,t.x),u1=u0+(at(t.up1,x,t.x1)-u0)*e,l1=l0+(at(t.lo1,x,t.x1)-l0)*e,
Y=v=>(v-96)*z,mid0=(u0+l0)/2,mid1=(u1+l1)/2,
// the lid and everything on it moves with the upper edge, the rest with the lower one; between them stays clear
up=ink?[[u0-34,u1-34],[u0,u1],[mid0,u1+mid0-u0]]:[[96,96],[Math.min(u0,u1)-12,Math.min(u0,u1)-12],[u0,u1],[mid0,u1+mid0-u0]],lo=ink?[[mid0,l1+mid0-l0],[l0,l1],[l0+34,l1+34]]:[[mid0,l1+mid0-l0],[l0,l1],[Math.max(l0,l1)+10,Math.max(l0,l1)+10],[196,196]];
for(const[K,top]of[[up,1],[lo,0]])for(let i=0;i<K.length-1;i++){let[s0,d0]=K[i],[s1,d1]=K[i+1];const r=(s1-s0)/(d1-d0);if(!(d1>d0))continue;if(top&&d1>mid1){d1=mid1;s1=s0+(d1-d0)*r}if(!top&&d0<mid1){s0+=(mid1-d0)*r;d0=mid1}
const y0=Math.round(Y(d0)),y1=Math.round(Y(d1));if(y1>y0&&s1>s0)o.drawImage(c,Math.max(0,Math.min(W-1,(sx-412)*z-.5)),Y(s0),1,(s1-s0)*z,px,y0,1,y1-y0)}}}});
// a fine lash line along the new lid, thickest in the middle
o.setTransform(z,0,0,z,-412*z,-96*z);o.fillStyle='#24111c';for(const t of to){const n=t.x1.length-1;o.beginPath();t.x1.forEach((x,i)=>o.lineTo(x,t.up1[i]-.15-.8*Math.sin(Math.PI*(.1+.8*i/n))));for(let i=n;i>=0;i--)o.lineTo(t.x1[i],t.up1[i]+.3);o.closePath();o.fill();
// and a soft one along the lower lid
o.strokeStyle='#7a463f';o.lineWidth=.55;o.lineJoin=o.lineCap='round';o.globalAlpha=.75;o.beginPath();t.x1.forEach((x,i)=>o.lineTo(x,t.lo1[i]+.1));o.stroke();o.globalAlpha=1}
c.width=0;this.lids.set(k,out);if(this.lids.size>16){const f=this.lids.keys().next().value;this.lids.get(f).width=0;this.lids.delete(f)}return out},
// New lips: her own go, then the shape in whatever lip colour and finish she has on.
mouth(g,img,n,m,[w,line],A){const O=this.own,me=O.girls[n],[x,y,wide,turn]=me.lips,s=m.mouth.style,f=O.frames['lips-'+s],gl=O.frames['gloss-'+s],W=wide*w,z=f[2]/W,b=O.frames['nolips-'+n],v=m.lips,P=this.parts.lips;g.drawImage(img,b[0],b[1],b[2],b[3],b[4],b[5],b[2]/b[6],b[3]/b[6]);
g.save();g.translate(x,y);g.rotate(turn*.6);const at=q=>[q[0],q[1],q[2],q[3],-W/2,-f[3]*line/z,z],tint=(c,a,o)=>this.tint(g,img,at(f),c,a,{keep:1,...o}),fin=v?this.finishes[v.finish]||{}:{shine:v===undefined?.75:.15};
if(v===undefined)tint(me.tone,1);else if(!v)tint(A.bareLips,1);else{const st=P.styles[v.style]||Object.values(P.styles)[0],c=(this.shades[v.shade]||this.shades[this.palettes[P.palettes[0]][0]])[1];if(v.style==='stain'||v.sheer)tint(A.bareLips,1);tint(this.mix(c,A.melt,.05),st.shapes[0][2]*(v.sheer?.55:1),{sparkle:fin.sparkle,big:v.finish==='glitter'})}
if(fin.shine){g.globalAlpha=Math.min(1,fin.shine);g.drawImage(img,gl[0],gl[1],gl[2],gl[3],-W/2+(gl[4]-f[4])/z,-f[3]*line/z+(gl[5]-f[5])/z,gl[2]/z,gl[3]/z)}g.restore()},
active(n,fit){return(this.faces[n]?.even||Object.keys(fit.Makeup||{}).length)&&this.shapes[n]},
sheet(n){return Promise.all([sheet('beauty-'+n),sheet('beauty-shapes')])},
// ---- the vanity: her whole face fills the stage. view = [middle, at least this wide, at least this high]
frame(){const b=$('stage'),r=Math.min(3,devicePixelRatio||1,1700/Math.max(b.clientWidth,b.clientHeight,1)),W=Math.max(1,b.clientWidth*r),H=Math.max(1,b.clientHeight*r),[y,w,h]=this.view,z=Math.min(W/w,H/h);return{W:Math.round(W),H:Math.round(H),z,x:W/2/z-511,y:H/2/z-y-UP}},
eye:[437,119,66,46],lip:[480,172,64,56],pair:[441,112,138,62],
get close(){return this.on&&this.near},
// Small portrait for a card: her own face, or only one eye, wearing it. Bent eyes take a moment, so those cards take turns and the screen stays smooth. [left, top, width, height]
async face(c,n,m,[l,t,w,h]=[417,58,188,188]){c.width=264;c.height=264*h/w;const k=n+'-base'+DOLLS[n].topBase+'-nh',[b,img]=await Promise.all([cut(k),this.sheet(n)]);if(m.eyes){await(this.turn=(this.turn||Promise.resolve()).then(()=>c.isConnected&&new Promise(r=>setTimeout(r))));if(!c.isConnected)return}const g=c.getContext('2d'),o=SPR[k].spriteSourceSize,z=264/w;g.imageSmoothingQuality='high';g.setTransform(z,0,0,z,-l*z,-t*z);g.drawImage(b,o.x,o.y);this.draw(g,img,n,m)},
// ---- the counter
open(){this.on=true;close=false;if(size==='down')resize('mid');kind='';render()},
leave(){this.on=false;kind='';render()},
tabs(){const m=this.look(),T=[['presets','Looks','M4 18.500h16V21H4zM3 7l5 4 4-7 4 7 5-4-1.800 10H4.800z'],...Object.entries(this.parts).filter(([,p])=>!p.tab).map(([k,p])=>[k,p.label,p.icon]),['soon','Soon',ICONS.more]];$('cats').style.setProperty('--n',5);
for(const[k,t,i]of T){const b=el('cats',t,()=>{this.part=k;this.section='';if(size==='down')resize('mid');render()},k===this.part);b.prepend(icon(i));b.setAttribute('aria-pressed',k===this.part);if(this.group(k).some(q=>m[q]))b.classList.add('done')}},
counter(){let p=this.part;const m=this.look();
if(p==='soon'){for(const k in this.soon){const[t,i]=this.soon[k],b=el('items','',()=>{});b.className='theme soon';b.disabled=true;b.append(icon(i));App.make('span',t+'\ncoming soon ✨',b)}return}
const card=(t,look,on=this.is(m,look),f=()=>this.set(copy(look)),view)=>{const b=el('items','',f,on);b.classList.add('theme','face',...view?['eye']:[]);b.setAttribute('aria-pressed',on);const c=document.createElement('canvas');b.append(c);this.face(c,who,look,view).catch(()=>0);App.make('span',(on?'✓ ':'')+t,b)};
if(p==='presets'){const me=this.split(m,true),paint=this.split(m,false),L=S.makeup,at=L.findIndex(q=>this.is(m,q.look)),head=t=>App.make('p',t,$('items'));
// Her own saved faces: any of the three girls can wear them. The one she has on can be named or deleted.
if(at>=0){const q=L[at],r=App.make('div','',$('items')),top=App.make('div','',r),inp=App.make('input',0,top);r.className='tray';inp.value=q.name||'';inp.placeholder='Name this makeup';inp.maxLength=24;inp.setAttribute('aria-label','Name this makeup');inp.onchange=()=>{q.name=inp.value.trim();Save.write(S);setTimeout(render,300)};
App.make('button','🗑 Delete',top,()=>{L.splice(at,1);render();App.banner('Makeup look deleted.',['Undo',()=>{L.splice(at,0,q);render()}])}).setAttribute('aria-label','Delete this makeup look')}
else if(Object.values(m).some(Boolean))el('items','♡ Save this makeup',()=>this.keep()).classList.add('wide');
if(L.length)head('My makeup');L.forEach((q,i)=>card(q.name||'My look '+(i+1),q.look));head('Ready-made');for(const q of this.presets)card(q.name,{...me,...q.look},this.is(paint,q.look));card('Her original face',{});return}
const pill=(t,on,f)=>el('kinds',t,f,on).setAttribute('aria-pressed',!!on),all=this.group(p),cards=this.parts[p].cards;
// Her features: a picture of each, and her own to go back to. Lip shape sits beside the lip colours.
if(all.some(k=>this.parts[k].pick)&&all.length>1)for(const k of all){const on=(this.section||p)===k;pill(this.parts[k].pick?this.parts[k].cards:'Color',on,()=>{this.section=k;render()})}
const go_=this.parts[this.section||p]?.pick?this.section||p:'';if(go_){const q=this.parts[go_],view=q.pick==='lips'?this.lip:q.pick==='eyes'?this.pair:this.eye;const{[go_]:_,...rest}=m;card('Her own',rest,!m[go_],()=>this.set(rest),view);for(const s in q.styles){const v={...rest,[go_]:{style:s}};card(q.styles[s].label,v,m[go_]?.style===s,()=>this.set(v),view)}return}
if(all.some(k=>this.parts[k].pick)&&!cards)App.make('i','',$('kinds'));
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
