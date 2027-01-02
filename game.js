// GLITTER.exe: outfits, drawing and the screen. Data lives in game.json, wardrobe.json and atlas.json.
// Everything wearable comes from wardrobe.json: add an entry there and it shows up in its rack, no code change.
// Its pictures live in shared atlases: atlas.json maps <doll>-<id> (plus -back, -tuck, -boot, -mask) to a frame and its exact spot on the 1024x1536 canvas.
// `over` = may go on top of a gown (`wide`), as a cape does. layering.priority sets the drawing order, layering.replaces lists the racks it takes off.
// Dolls, racks and backdrops come from game.json, themes from themes.json. Makeup is beauty.js; her place, PixiePage and time are world.js (rules) and life.js (screen).
let DOLLS={},RACK={},BG=[],THEMES=[],ITEM={},CATS={};
// Her own hairstyles belong to one doll (only); what the salon sells is for all three. S.front (long hair over her shoulders) and S.ears (hair behind her ears) hold for every style once chosen; until then each style has its own way.
// A style has a layer behind her and one in front; -full also brings the long locks over her shoulders.
const mine=(id,n=who)=>!ITEM[id].only||ITEM[id].only===n,front=i=>i.locks==='always'||(S.front??i.locks==='front'),tucked=i=>!!i&&i.ears!==false&&(S.ears??!!i.ears);
let S,who='bella',cat='Tops',undo=[],redo=[],look=-1;
const $=i=>document.getElementById(i),copy=o=>JSON.parse(JSON.stringify(o));
function el(p,t,f,on){const b=document.createElement('button');b.textContent=t;b.onclick=f;if(on)b.className='on';$(p).append(b);return b}
// fit.Makeup is the one entry that is not an item: see beauty.js. A look saved before makeup existed leaves her face as it is.
// A saved look may carry a name and the occasion it is for; neither is something she wears.
const dress=({name,for:o,...f})=>change('Makeup'in f?copy(f):{...copy(f),...S.fits[who].Makeup&&{Makeup:copy(S.fits[who].Makeup)}});
// Only what is hers: a piece from the shop she has not bought never stays in an outfit.
const paid=fit=>Object.fromEntries(Object.entries(fit).filter(([k,i])=>!ITEM[i]||!World.locked(i)));
function change(fit){undo.push([who,copy(S.fits[who])]);redo=[];S.fits[who]=paid(fit);render()}
// Undo and redo only ever touch the girl you are playing.
function step(a,b){const i=a.map(x=>x[0]).lastIndexOf(who);if(i<0)return;const[x]=a.splice(i,1);b.push([who,copy(S.fits[who])]);S.fits[who]=x[1];render()}
// The girl you pick is remembered, and a scene she is in the middle of waits for her.
function turn(g){look=-1;Vibe.aim();Life.prep=null;World.alt=null;who=S.who=g;World.turn(g);if(World.W.scene?.id==='pixie_hi')Object.assign(Life,{on:true,tab:'out',view:null})}
// Where an item goes in an outfit: its rack, or its own place there (leg warmers go with socks, a necklace with earrings).
// One piece in several colours: the others name the first one in `colorOf`, and each has its `swatch`. They share a tile, and buying one brings them all.
// Pieces sold as one: the others name the first one in `partOf`, and that one has the set's name in `bundle`. In the closet they are separate pieces.
const hue=id=>ITEM[id].colorOf||id,base=id=>ITEM[id].partOf||hue(id),colors=id=>Object.keys(ITEM).filter(i=>hue(i)===hue(id)),kit=id=>{const K=Object.keys(ITEM).filter(i=>ITEM[i].partOf===base(id));return K.length?[base(id),...K]:[id]},called=id=>ITEM[base(id)].bundle||ITEM[id].label,shade=(id,on)=>colors(id).find(i=>on.includes(i))||id;
function dots(id,b,pick){const L=colors(id);if(L.length<2)return;const r=App.make('span','',b);r.className='hues';for(const i of L){const d=App.make('span','',r);d.style.backgroundColor=ITEM[i].swatch;d.className=i===id?'on':'';d.setAttribute('role','button');d.setAttribute('aria-label',ITEM[i].label);d.onclick=e=>{e.stopPropagation();pick(i)}}}
const place=(c,id)=>{const s=ITEM[id].layering.slot;return RACK[c]?.places?.includes(s)?s:c};
const wear=(c,id)=>change(put(S.fits[who],c,id));
// The outfit with one piece put on, or taken off if it was on already.
function put(fit,c,id){const f=copy(fit),k=place(c,id);if(ITEM[id].original){delete f.Hair;return f}
if(f[k]===id)delete f[k];else{f[k]=id;if(ITEM[id].wide&&!ITEM[f.Jackets]?.over)delete f.Jackets;for(const r of ITEM[id].layering.replaces)delete f[r];for(const o in f)if(ITEM[f[o]]?.layering.replaces.includes(c))delete f[o]}return f}
function random(){if(Beauty.on)return Beauty.random();const f={},r=Math.random,pick=c=>{const l=CATS[c].filter(i=>mine(i)&&!ITEM[i].original&&!World.locked(i)),id=l[r()*l.length|0];if(id)f[place(c,id)]=id};
if(r()<.35)pick('Dresses');else{pick('Tops');pick(['Skirts','Skirts','Shorts','Jeans'][r()*4|0])}
if(r()<.7)pick('Hair');if(r()<.9)pick('Shoes');if(r()<.35)pick('Tights');else if(r()<.6)pick('Legwear');if(r()<.3)pick('Jackets');if(r()<.5)pick('Bags');if(r()<.2)pick('Hats');
if(r()<.5){const j=CATS.Jewelry[r()*CATS.Jewelry.length|0];if(j)f[place('Jewelry',j)]=j}dress(f)}
// What to draw, back to front. The doll's own clothes swap out with what she wears, so nothing baked in shows through.
function stack(n,fit){
const on=Object.values(fit).filter(id=>ITEM[id]&&mine(id,n)&&!ITEM[id].original).map(id=>ITEM[id]),is=c=>on.some(i=>i.cat===c),p=id=>n+'-'+id;
const top=is('Tops')||is('Dresses'),low=is('Skirts')||is('Jeans')||is('Shorts');
const off=Beauty.close&&Beauty.bald,hs=off?null:on.find(i=>i.cat==='Hair'),L=on.filter(i=>i.back&&(!off||i.cat!=='Hair')).sort((a,b)=>(b===hs)-(a===hs)).map(i=>p(i.id+'-back'));
L.push(p('base'+(top?DOLLS[n].topBase:'')+(is('Shoes')||is('Tights')||on.some(i=>i.cat==='Legwear'&&i.layering.slot!=='LegWarmers')?'-bare':'')+(hs||off?'-nh':'')));
const at=i=>i.layering.underShoes?.includes(fit.Shoes)?10:i.cat==='Tops'&&S.tuck&&low?25:i.cat==='Legwear'&&S.over?35:i.layering.supportsBootLayering&&S.boots&&is('Jeans')?36:i.layering.priority;
// Knee boots cut trousers at the knee; a shorter boot names its own trouser cut in layering.pants. Bulky boots have an -under picture for beneath long trousers.
const bt=on.find(i=>i.layering.supportsBootLayering),jn=on.find(i=>i.cat==='Jeans'),cut_=bt?.layering.pants,long=jn&&cut_&&SPR[p(jn.id+cut_)];
const short=on.some(i=>i.sleeves==='short'); // an armband sits below a short sleeve
const v=i=>i.layering.slot==='Armband'&&short&&SPR[p(i.id+'-low')]?'-low':i===hs?(front(i)?'-full':''):S.tuck&&low&&i.tuck?'-tuck':i===jn&&S.boots&&bt?(cut_?(long?cut_:''):'-boot'):i===bt&&long&&!S.boots&&SPR[p(i.id+'-under')]?'-under':'';
const draw=on.filter(i=>!off||!['Hair','Hats'].includes(i.cat)).map(i=>[at(i),p(i.id+v(i))]);if((top||is('Jackets')||is('Jewelry'))&&DOLLS[n].strand&&!hs&&!off&&!on.some(i=>i.layering.tucksHair))draw.push([70,p('hair')]);
// layering.tucksHair: a big collar that her own loose strands stay under.
// Hair behind her ears: they lie over it, and earrings hang free. Otherwise a few locks of whatever style she wears fall over them.
if(tucked(hs))draw.push([71,p('ears')]);else if(!off&&on.some(i=>i.layering.slot==='Earrings'))draw.push([73,p((hs?hs.id:'hair')+'-ear')]);
L.push(...draw.sort((a,b)=>a[0]-b[0]).map(d=>d[1]));
return L}
// Atlases load only when a piece on them is needed. Pieces are cut out once and kept small, oldest dropped first.
// The canvas is 70 taller than the art: room above her head for tall hair (those pieces sit at a negative y).
let ATLAS={},SPR={};const UP=70;const sheets=new Map(),cuts=new Map(),thumbs={};
function keep(m,k,v){m.delete(k);m.set(k,v);return v}
function sheet(a){if(sheets.has(a))return keep(sheets,a,sheets.get(a));
const get=t=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>t?setTimeout(()=>get(t-1).then(ok,no),600):no(a);i.src='atlas/'+ATLAS[a].file}),p=get(2);
p.catch(()=>sheets.delete(a));keep(sheets,a,p);if(sheets.size>10)sheets.delete(sheets.keys().next().value);return p}
async function cut(k){if(cuts.has(k))return keep(cuts,k,cuts.get(k));const s=SPR[k];if(!s)return null;
const i=await sheet(s.atlas);await i.decode?.().catch(()=>0);if(cuts.has(k))return cuts.get(k);
const f=s.frame,c=document.createElement('canvas');c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(i,f.x,f.y,f.width,f.height,0,0,f.width,f.height);return keep(cuts,k,c)}
let shown='',scene=null,lens=null;
// The last loaded pictures, drawn again for every step of a zoom. At the vanity the canvas holds only what the lens sees, at the screen's own sharpness.
function paint(l=lens){if(!scene)return;lens=l;const d=$('doll'),g=d.getContext('2d'),W=l?l.W:1024,H=l?l.H:1536+UP;if(d.width!==W||d.height!==H){d.width=W;d.height=H}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H)}
g.imageSmoothingQuality='high';if(l)g.setTransform(l.z,0,0,l.z,l.x*l.z,l.y*l.z);const{n,fit,pics,face}=scene;
for(const[c,x,y,base]of pics){g.drawImage(c,x,y+UP);if(base&&face){g.translate(0,UP);Beauty.draw(g,face,n,fit.Makeup,!base.endsWith('-nh'));g.translate(0,-UP)}}}
// Soft changes: what was there stays on top for a moment and fades. calm = she has asked her phone for less motion.
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function fade(c,ms){if(!ms||calm()||!c.width||!c.offsetWidth||document.body.classList.contains('cine'))return;const g=document.createElement('canvas');g.width=c.width;g.height=c.height;g.getContext('2d').drawImage(c,0,0);g.style.cssText=c.style.cssText;g.className='ghost';c.after(g);g.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'ease-out'}).onfinish=()=>{g.remove();g.width=0}}
const BACK=['backgroundImage','backgroundSize','backgroundPosition','backgroundRepeat','backgroundColor'],backdrop=()=>{const s=getComputedStyle($('stage'));return BACK.map(k=>s[k])};
function wash(old){const st=$('stage');if(calm()||document.body.classList.contains('cine')||backdrop().join()===old.join())return;st.querySelector('.wash')?.remove();const d=document.createElement('div');d.className='wash';BACK.forEach((k,i)=>d.style[k]=old[i]);st.prepend(d);d.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-in-out'}).onfinish=()=>d.remove()}
let flight=0;function zoom(){const to=Beauty.close?Beauty.frame():null,from=lens;cancelAnimationFrame(flight);if(!to||!from||matchMedia('(prefers-reduced-motion:reduce)').matches||from.W!==to.W||from.H!==to.H||Math.abs(from.z-to.z)+Math.abs(from.y-to.y)<.01)return paint(to);
const t0=performance.now(),go=t=>{const u=Math.min(1,Math.max(0,(t-t0)/320)),e=u*u*(3-2*u),z=from.z*(to.z/from.z)**e,mid=q=>q.H/2/q.z-q.y,y=mid(from)+(mid(to)-mid(from))*e;paint({...to,z,x:to.W/2/z-511,y:to.H/2/z-y});if(u<1)flight=requestAnimationFrame(go)};go(t0)}
// One outfit as pictures, back to front: [picture, x, y, body key, made here]. Under a jacket, a top's or dress's own sleeves are hidden so they never poke through.
async function compose(n,fit,want=stack(n,fit)){const jk=fit.Jackets,flat=[],mask=k=>{const it=ITEM[k.slice(n.length+1).replace(/-(tuck|back|boot)$/,'')];return jk&&['Tops','Dresses'].includes(it?.cat)?n+'-'+jk+(it.sleeves==='long'?'-mask':'-mask2'):''};
let bad=0;const get=k=>cut(k).catch(()=>{bad=1;return null});
const[face,pics]=await Promise.all([Beauty.active(n,fit)?Beauty.sheet(n).catch(()=>{bad=1;return null}):null,Promise.all(want.map(async k=>{const m=mask(k);return[k,await get(k),m,m&&await get(m)]}))]);
for(const[k,c,m,mc]of pics){if(!c)continue;const o=SPR[k].spriteSourceSize;let v=c;
if(mc){const q=SPR[m].spriteSourceSize,h=v=document.createElement('canvas');h.width=c.width;h.height=c.height;const x=h.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='destination-out';x.drawImage(mc,q.x-o.x,q.y-o.y)}
flat.push([v,o.x,o.y,k.startsWith(n+'-base')&&k,v!==c])}
return{flat,face,bad,keys:new Set(pics.flatMap(p=>[p[0],p[2]]))}}
// Cut-out pieces are big, so only the ones on show and the newest few stay. While a photo is being taken nothing is emptied, only let go.
let shooting=0;function trim(now,empty){for(const k of[...cuts.keys()]){if(cuts.size<=36)break;if(!now.has(k)){if(empty)cuts.get(k).width=0;cuts.delete(k)}}}
async function layers(n,fit){const want=stack(n,fit),key=want.join()+JSON.stringify(fit.Makeup||'');if(key===shown)return zoom();shown=key;
const box=$('stage'),slow=setTimeout(()=>{if(key===shown)box.classList.add('wait')},500),o=await compose(n,fit,want);clearTimeout(slow);
if(key!==shown)return;for(const p of scene?.pics||[])if(p[4])p[0].width=0;
fade($('doll'),scene&&!Beauty.on?scene.n===n?170:320:0);scene={n,fit,pics:o.flat,face:o.face,keys:o.keys};zoom();
const d=$('doll');d.dataset.k=key;d.setAttribute('aria-label',[DOLLS[n].name,...Object.values(fit).map(i=>ITEM[i]?.label).filter(Boolean)].join(', '));box.classList.remove('wait');if(o.bad)shown='';trim(o.keys,!shooting)}
// A small photo of any girl in any outfit, for her page and her posts. view = [left, top, width, height] on her picture.
async function photo(c,n,fit,[l,t,w,h]){shooting++;try{const o=await compose(n,fit),g=c.getContext('2d'),z=c.width/w;c.height=Math.round(c.width*h/w);g.imageSmoothingQuality='high';g.setTransform(z,0,0,z,-l*z,-t*z);
for(const[p,x,y,base,made]of o.flat){g.drawImage(p,x,y+UP);if(base&&o.face){g.translate(0,UP);Beauty.draw(g,o.face,n,fit.Makeup,!base.endsWith('-nh'));g.translate(0,-UP)}if(made)p.width=0}
trim(new Set([...o.keys,...scene?.keys||[]]))}finally{shooting--}}
// Rack pictures come from their own small atlases, so browsing never loads the full-size clothes.
// A picture sits in one place at a time, so a second one on the same screen needs its own name (at).
function thumb(id,at=''){const k=id+at;if(thumbs[k])return thumbs[k];const s=SPR['thumb-'+id],c=document.createElement('canvas'),f=s?.frame;if(!s)return c;c.width=f.width;c.height=f.height;
sheet(s.atlas).then(i=>c.getContext('2d').drawImage(i,f.x,f.y,f.width,f.height,0,0,f.width,f.height),()=>delete thumbs[k]);return thumbs[k]=c}
// New pieces: anything this player has not tapped yet. S.met = tapped, S.peek = seen in an opened rack (its tab dot goes, the piece keeps its own).
// Nothing to flag when adding clothes. For redrawn art, raise the item's "look" number and it counts as new again.
const tag=id=>ITEM[id].look?id+'~'+ITEM[id].look:id,isNew=id=>!S.met.includes(tag(id)),news=c=>(CATS[c]||[]).filter(id=>mine(id)&&!ITEM[id].colorOf&&isNew(id)&&!World.locked(id));
// Rack order: new pieces, her original, then kind by kind. Saves keep ids, so order never matters to them.
const shelf=c=>{const K=Object.keys(RACK[c].kinds||{}),at=id=>isNew(id)?-2:ITEM[id].original?-1:K.indexOf(ITEM[id].catalogGroup);return CATS[c].filter(id=>mine(id)&&!ITEM[id].colorOf&&!World.locked(id)).sort((a,b)=>at(a)-at(b))};
// The screen. kind = the filter chosen in this rack (each tab opens on All); where = what the grid shows now, so it only jumps to the top for something new.
// Close-up: zooms to what the open rack dresses. A rack's focus in game.json = [zoom, how far down her picture, 0 to 1].
let fold=false,close=false;function aim(){const[z,at]=close&&!Beauty.on&&RACK[cat].focus||[1,.5],m=(z-1)/2,b=$('stage'),h=Math.min(1,b.clientWidth*1606/1024/(b.clientHeight||1)),y=1-h+h*at;$('doll').style.transform=close&&!Beauty.on?`translateY(${Math.max(-m,Math.min(m,z*(.5-y)))*100}%) scale(${z})`:''}
let SOON='',kind='',where='',slide=false,stageWas=null,stood=0;
const ICONS={sift:'M3 4h18v2.800l-7 7.200v7l-4-2.500v-4.500L3 6.800z',lipstick:'M9 10.500V5.500L15 2v8.500zM8 11.500h8V15H8zM6.500 16h11v6h-11z',closet:'M12 3.500a2.500 2.500 0 0 1 1 4.800V10l8.500 6.500c1.200 1 .6 3-1 3h-17c-1.600 0-2.200-2-1-3L11 10V7l1-.5a1 1 0 1 0-1-1H9.500A2.500 2.500 0 0 1 12 3.500zM12 11.700 5 17.200h14z',more:'M12 2c.9 6 3.500 8.900 10 10-6.500 1.100-9.100 4-10 10-.9-6-3.500-8.900-10-10 6.500-1.100 9.100-4 10-10z',
tools:'M3 9.500h5v5H3zM9.500 9.500h5v5h-5zM16 9.500h5v5h-5z',hide:'M6 3.500 12 9.500l6-6L20.500 6l-6 6 6 6-2.500 2.500-6-6-6 6L3.500 18l6-6-6-6z',
near:'M10 2.500a7.500 7.500 0 1 0 4.600 13.400l5 5 1.900-1.900-5-5A7.500 7.500 0 0 0 10 2.500zm0 2.500a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM9 7h2v2h2v2h-2v2H9v-2H7V9h2z',far:'M10 2.500a7.500 7.500 0 1 0 4.600 13.400l5 5 1.900-1.900-5-5A7.500 7.500 0 0 0 10 2.500zm0 2.500a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM7 9h6v2H7z',
undo:'M9 4 3 9.500 9 15v-3.700h5a3.300 3.300 0 0 1 0 6.600H8V21h6a6.400 6.400 0 0 0 0-12.800H9z',redo:'M15 4l6 5.500L15 15v-3.700h-5a3.300 3.300 0 0 0 0 6.600h6V21h-6a6.400 6.400 0 0 1 0-12.800h5z',
clear:'M9 2.500h6l1 2h4.500V7h-17V4.500H8zM5 8.500h14L18 21.500H6zM9 11v8h1.500v-8zM13.500 11v8H15v-8z'};
// Her room: a theme and a backdrop. A theme is a list of style variables, so a player-made one could be applied the same way.
// S.home is the theme all three share; a girl with `own` in S.rooms has hers instead.
const room=(g=who)=>S.rooms[g].own?S.rooms[g]:S.home;let dressed='';
function decorate(){const t=THEMES.find(t=>t.id===room().theme)||THEMES[0],r=document.documentElement;if(dressed===t.id)return;dressed=t.id;r.removeAttribute('style');for(const k in t.vars)r.style.setProperty(k,t.vars[k]);
document.querySelector('meta[name=theme-color]')?.setAttribute('content',t.bar)}
function themeCard(t,on){const b=el('items','',()=>{Object.assign(room(),{theme:t.id,bg:0});render()},on);b.classList.add('theme');b.setAttribute('aria-pressed',!!on);b.style.setProperty('--preview',t.preview);App.make('span',(on?'✓ ':'')+t.name,b);return b}
function icon(d){const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',d);p.setAttribute('fill-rule','evenodd');s.append(p);return s}
// Trying a new piece on: its dot goes and it slides to its regular spot. If she already has it on, she keeps it on.
function tap(c,id){const first=isNew(id);if(first){S.met.push(tag(id));slide=!matchMedia('(prefers-reduced-motion:reduce)').matches}if(first&&Object.values(S.fits[who]).includes(id))render();else wear(c,id)}
// The theme cards, or the plain backdrops: Home, then Themes.
function looks(kind){const R=S.rooms,own=R[who].own,box=App.make('div','',$('items')),name=n=>DOLLS[n].name;box.className='tray';App.make('b',own?'Picking for '+name(who)+' only':'Picking for everyone ♡',box);
App.make('small','Give a girl her own theme:',box);const row=App.make('div','',box);for(const n in DOLLS){const b=App.make('button',name(n),row,()=>{const r=R[n];r.own=!r.own;if(r.own){r.theme=S.home.theme;r.bg=S.home.bg;if(n!==who)turn(n)}render()});b.className='switch';b.setAttribute('role','switch');b.setAttribute('aria-checked',!!R[n].own)}
if(own)App.make('button','Use this one for everyone',App.make('div','',box),()=>{S.home={theme:R[who].theme,bg:R[who].bg};for(const n in R)R[n].own=false;render()});
if(kind==='themes'){for(const t of THEMES)themeCard(t,t.id===dressed);const b=themeCard({name:SOON+'\ncoming soon ✨'});b.disabled=true}
else BG.forEach((g,i)=>{const b=el('items',i===room().bg?'✓':'',()=>{room().bg=i;render()});b.style.background=g;b.setAttribute('aria-label',i?'Backdrop '+i:'The theme’s own backdrop')})}
const spots=()=>new Map([...$('items').children].map(b=>[b.dataset.id,[b.offsetLeft,b.offsetTop]]));
// ---- what the closet shows for the open tab
function kinds(K,G){for(const k of G)el('kinds',k?K[k]:'All',()=>{kind=k;render()},k===kind)}
// A tile with her in the outfit, and its name.
function lookTile(f,name,on,go){const b=el('items','',go,on),c=App.make('canvas','',b);b.className+=' looktile';const v=Life.frame(f,[202,0,620,1600]);c.width=220;c.style.aspectRatio=v[2]+'/'+v[3];Life.snap(c,who,f,v);App.make('span',name,b);b.setAttribute('aria-label',name)}
// Her ready-made outfits (looks in world.json), one or more for each occasion. The girls change into theirs in the story when what they have on doesn't suit the place (World.dressed).
function presets(fit){const same=f=>Object.entries(f).every(([k,v])=>k==='name'||k==='for'||fit[k]===v);note('Ready-made for '+DOLLS[who].name+'. When you haven’t dressed a girl for something, she picks one of these herself. Tap to wear it, change what you like, then ♡ to make it yours.');
for(const f of World.looks[who]||[])lookTile(f,f.name+'\n'+World.occasionNames[f.for],same(f),()=>dress(f))}
// Saved looks. The one she just tapped can be named, or kept for an occasion: then it goes on in one tap before a plan, and she wears it when she turns up in her friends' stories.
function lookbook(fit){for(const[k,t]of[['','My looks'],['presets','Presets ✧']])el('kinds',t,()=>{kind=k;render()},k===kind);if(kind==='presets')return presets(fit);const B=S.books[who],O=World.occasionNames,f=B[look],todo=Object.keys(O).filter(o=>!B.some(f=>f.for===o)).map(o=>O[o]);
if(f){const r=App.make('div','',$('items')),top=App.make('div','',r),inp=App.make('input',0,top);r.className='tray';inp.value=f.name||'';inp.placeholder='Name this look';inp.maxLength=24;inp.setAttribute('aria-label','Name this look');inp.onchange=()=>{f.name=inp.value.trim();Save.write(S);setTimeout(render,300)};   // a moment later, so the button she taps next still gets the tap
App.make('button','🗑 Delete',top,()=>{const i=look;B.splice(i,1);look=-1;render();App.banner('Look deleted.',['Undo',()=>{B.splice(i,0,f);render()}])}).setAttribute('aria-label','Delete this look');
App.make('small','What’s it for?',r);const t=App.make('div','',r);for(const o in O)App.make('button',O[o],t,()=>{f.for=f.for===o?undefined:o;render()}).className=f.for===o?'on':'';}
B.forEach((f,i)=>lookTile(f,f.name||(O[f.for]?O[f.for]+' look':'Look '+(i+1)),i===look,()=>{look=i;dress(f);$('items').firstChild.scrollIntoView({block:'nearest'})}));
Vibe.card(fit,$('items'));
note(!B.length?'Tap ♡ beside her to keep a look, or start from one of her Presets.':'Tap a look to wear it, then name it or pick what it’s for. '+(todo.length?'Still without a look: '+todo.join(', ')+'.':'Every occasion has a look ✓')+' Your girls wear theirs when they show up in each other’s stories.')}
// What she has on, as a row of little pictures; the cross takes that one off. Not paid for yet comes first. The closet and the shops share it, and S.slim folds it away in both.
const pieces=f=>Object.values(f).filter(i=>ITEM[i]&&!ITEM[i].original).sort((a,b)=>World.locked(b)-World.locked(a));
function rail(box,f,off){const row=App.make('div','',box);row.className='rail';for(const i of pieces(f)){const c=App.make('button','',row,()=>off(i));c.className=World.locked(i)?'new':'';c.append(thumb(i,'rail'));App.make('i','✕',c);c.title=ITEM[i].label;c.setAttribute('aria-label','Take off '+ITEM[i].label)}return row}
function wearing(fit){const n=pieces(fit).length;if(!n)return;const b=App.make('div','',$('items'));b.className='wearing';const t=App.make('button',S.slim?'▸ Wearing '+n:'▾',b,()=>{S.slim=!S.slim;render()});t.className='fold';t.setAttribute('aria-label','What she’s wearing');t.setAttribute('aria-expanded',!S.slim);if(!S.slim)rail(b,fit,i=>change(Object.fromEntries(Object.entries(fit).filter(([,v])=>v!==i))))}
function rack(fit,worn,drawn){const{kinds:K={},soon={}}=RACK[cat],hair=cat==='Hair',ids=shelf(cat),of=id=>ITEM[id].catalogGroup,G=Object.keys(K).filter(g=>soon[g]||ids.some(i=>of(i)===g));if(!G.includes(kind))kind='';
if(!hair)Vibe.buttons();if(G.length>1&&ids.length>4)kinds(K,['',...G]);   // a rack that fits on one line needs no kinds
Vibe.bar($('items'),fit,['Shop 💎',()=>Life.open('room',['shop'])]);wearing(fit);if(!hair){if(Vibe.sifting)Vibe.tray($('items'));Vibe.card(fit,$('items'))}
const left=ids.filter(id=>(!kind||of(id)===kind)&&Vibe.fits(id));for(const one of left){const id=shade(one,worn),b=el('items','',()=>tap(cat,id),ITEM[id].original?!fit.Hair:worn.includes(id)),fresh=isNew(one);b.dataset.id=one;b.title=ITEM[id].label;b.setAttribute('aria-label',b.title+Vibe.label(id)+(fresh?', new':''));if(fresh)b.classList.add('new');b.append(thumb(id));Vibe.cues(id,b);dots(id,b,i=>{if(!worn.includes(i))tap(cat,i)})}
if(!left.length&&!hair&&Vibe.on.length)note('Nothing here is '+Vibe.on.map(t=>Vibe.says(t)).join(' + ')+(kind?' in '+K[kind]:'')+'. Try another rack, or take a filter off.');
const more=CATS[cat].filter(i=>mine(i)&&!ITEM[i].colorOf&&World.locked(i)).length;if(more)el('items','🛍 '+more+' more in the shops',()=>Life.open('room',['shop'])).classList.add('go');
if(kind&&!ids.some(i=>of(i)===kind))note(soon[kind]);
if(cat==='Jewelry'&&fit.Bracelet==='bangles'&&worn.some(id=>ITEM[id]?.sleeves==='long'))note('Bangles are under her long sleeves');
const w=who,t=cat;drawn.then(()=>{if(w===who&&t===cat)for(const a of new Set(CATS[t].map(i=>SPR[w+'-'+i]?.atlas)))if(a)sheet(a)})}
// Her gems, in the corner of the picture wherever she is.
function purse(){const b=$('purse'),W=World.W;b.hidden=!W;if(W){b.textContent=W.gems.toLocaleString('en-US')+' 💎';b.setAttribute('aria-label',W.gems+' gems. Go to the shops');b.onclick=()=>{if(!W.scene||Life.tab!=='out')Life.open('room',['shop'])}}
const t=$('till'),o=W&&Fitting.on&&Fitting.offer();t.hidden=!o;if(o){t.textContent=o[0];t.onclick=o[1];t.classList.toggle('on',!!o[2])}}
// How long hair is worn: over or behind her shoulders, over or behind her ears. The closet and the salon both offer it.
function styling(fit){const h=ITEM[fit.Hair],L=[];if(!h)return L;if(h.locks!=='always')L.push([front(h)?'Hair over':'Hair under',front(h),()=>S.front=!front(h)]);if(h.ears!==false&&!h.original)L.push([tucked(h)?'Behind ears':'Over ears',tucked(h),()=>S.ears=!tucked(h)]);return L}
function render(){const life=Life.on&&!Beauty.on;stageWas=where?backdrop():null;if(!life)for(const id of news(cat))if(!S.peek.includes(tag(id)))S.peek.push(tag(id));Save.write(S);const from=slide&&spots();slide=false;
if(Fitting.fit&&!Fitting.on)Fitting.leave();const sc=World.W?.scene,fit=sc?.g===who&&World.scenes[sc.id]?.dress?World.outfit(who,sc.place):Fitting.worn,worn=Object.values(fit),side=$('kinds').scrollLeft,at=$('items').scrollTop,pg=$('page').scrollTop;
for(const i of['dolls','modes','acts','wears','cats','kinds','items','page'])$(i).replaceChildren();$('film')?.remove();if(!life){$('cast')?.remove();$('stage').classList.remove('pair','crowd');document.body.classList.remove('cine','read')}$('page').hidden=true;$('items').hidden=false;document.body.classList.toggle('life',life);
for(const n in DOLLS)el('dolls',DOLLS[n].name,()=>{const first=n!==who&&!S.shared;turn(n);if(first){S.shared=1;App.banner('Same story, now as '+DOLLS[n].name+' ✧ It carries on right where you are.')}render()},n===who);
// The three parts of the game, always in the same spot. Tapping Home while at home goes back to her place.
for(const[t,pic,on,f]of[['Home',World.tabs.room[1],life,()=>life?Life.open():Life.back()],['Closet',ICONS.closet,!life&&!Beauty.on,()=>Beauty.on?Beauty.leave():Life.on?Life.leave():render()],['Beauty',ICONS.lipstick,Beauty.on,()=>{if(Beauty.on)return;Life.on=false;S.at='closet';Beauty.open()}]]){const b=el('modes',t,f,on);b.prepend(icon(pic));b.setAttribute('aria-pressed',on)}
purse();decorate();const drawn=layers(who,fit);$('stage').style.background=BG[room().bg];
// Outside the closet and the vanity, her world has the screen: see life.js.
if(life)return settle(Life.render(pg),from,side,at);
const act=(p,t,name,f)=>{const pic=ICONS[t],b=el(p,pic?'':t,f);if(pic)b.append(icon(pic));b.setAttribute('aria-label',b.title=name);return b};
// At the vanity the side buttons stay tucked away until she wants them (S.tools). The way back to the closet always shows.
const tools=!Beauty.on||S.tools;if(Beauty.on)act('acts',tools?'hide':'tools',tools?'Hide the buttons':'More buttons',()=>{S.tools=!S.tools;render()}).setAttribute('aria-expanded',!!tools);
if(tools){act('acts','undo','Undo',()=>step(undo,redo));act('acts','redo','Redo',()=>step(redo,undo));act('acts','🎲','Surprise me',random);act('acts','clear','Take everything off',()=>Beauty.on?Beauty.set({}):change(fit.Makeup?{Makeup:fit.Makeup}:{})).title=Beauty.on?'Back to her original face':'Take everything off';
const near=Beauty.on?Beauty.near:close;act('acts',near?'far':'near',near?'See all of her':'Close-up',()=>{if(Beauty.on)Beauty.near=!near;else close=!near;render()}).setAttribute('aria-pressed',near)}aim();
document.body.classList.toggle('vanity',Beauty.on);$('stage').classList.toggle('mirror',Beauty.close);
if(tools)act('wears','♡',Beauty.on?'Save this makeup':'Save this look',()=>{if(Beauty.on)return Beauty.keep();S.books[who].push({Makeup:{},...copy(fit)});cat='Lookbook';kind='';if(size==='down')resize('mid');render()}).className='heart';
// How things are worn (tucked, hair over, boots under…) folds away behind one button in the closet.
const F=[],flip=(t,on,f)=>F.push([t,on,f]),flips=()=>{for(const[t,on,f]of F)el('wears',t,()=>{f();render()},on).setAttribute('aria-pressed',on)};
if(Beauty.close&&tools)flip(Beauty.bald?'Hair away':'Hair on',Beauty.bald,()=>Beauty.bald=!Beauty.bald);
if(!Beauty.on)flip(S.tuck?'Tucked':'Untucked',S.tuck,()=>S.tuck=!S.tuck);
// Long hair: the ends lie over her clothes or fall behind her shoulders.
if(!Beauty.on)for(const w of styling(fit))flip(...w);
if(!Beauty.on&&fit.Jeans&&ITEM[fit.Shoes]?.layering.supportsBootLayering)flip(S.boots?'Boots over':'Boots under',S.boots,()=>S.boots=!S.boots);
if(!Beauty.on&&fit.Jeans&&(fit.Legwear||fit.LegWarmers))flip(S.over?'Socks over':'Socks under',S.over,()=>S.over=!S.over);
if(Beauty.on)flips();else{el('wears','Layers '+(fold?'▴':'▾'),()=>{fold=!fold;render()},fold).setAttribute('aria-expanded',fold);if(fold)flips()}
if(Beauty.on){Beauty.tabs();Beauty.counter();return settle('beauty-'+Beauty.part+Beauty.section,from,side,at)}
// Racks without art yet stay out of sight. A dot marks the racks with something new, until they are opened.
const tabs=Object.keys(CATS).filter(c=>c!=='Backdrop'&&(!CATS[c]||CATS[c].length));$('cats').style.setProperty('--n',Math.ceil(tabs.length/2));
for(const c of tabs){const b=el('cats',RACK[c].label||c,()=>{cat=c;kind='';if(size==='down')resize('mid');render()},c===cat);b.prepend(icon(RACK[c].icon));if(Vibe.on.length&&CATS[c]&&!shelf(c).some(i=>Vibe.fits(i)))b.classList.add('bare');if(news(c).some(id=>!S.peek.includes(tag(id)))){b.classList.add('new');b.setAttribute('aria-label',b.textContent+', new')}}
if(cat==='Lookbook')lookbook(fit);else rack(fit,worn,drawn);
settle(cat+kind+(cat==='Hair'||cat==='Lookbook'?who:''),from,side,at)}
// Keep the grid where it was while the same thing is on show, and slide pieces that moved.
function settle(now,from,side,at){if(stageWas)wash(stageWas);
// Somewhere new slides in gently from the side it sits on; a filter or a page inside the same tab just fades.
const order=now.startsWith('life-')?Object.keys(World.tabs).indexOf(Life.tab):now.startsWith('beauty')?200+Object.keys(Beauty.parts).indexOf(Beauty.part):100+Object.keys(CATS).indexOf(cat);if(where&&now!==where&&!calm()&&!World.W.scene){const dx=Math.sign(order-stood)*18;for(const i of['items','page'])if(!$(i).hidden)$(i).animate?.([{opacity:0,transform:dx?`translateX(${dx}px)`:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:210,easing:'cubic-bezier(.2,.7,.3,1)'})}stood=order;
$('items').scrollTop=now===where?at:0;$('kinds').scrollLeft=now===where||now.startsWith(cat)&&where.startsWith(cat)?side:0;where=now;
if(from){const to=spots();for(const b of $('items').children){const a=from.get(b.dataset.id),z=to.get(b.dataset.id);if(a&&(a[0]!==z[0]||a[1]!==z[1]))b.animate?.([{transform:`translate(${a[0]-z[0]}px,${a[1]-z[1]}px)`},{transform:'none'}],{duration:380,easing:'ease-in-out'})}}}
function note(t){const p=document.createElement('p');p.textContent=t;$('items').append(p)}
// The closet has three sizes: down (just the tabs, the most room for her), mid and up. Swipe its top part, or tap the little bar.
let size='mid';function resize(s){document.body.dataset.closet=size=s;$('grip').setAttribute('aria-expanded',s!=='down')}
const SIDE=matchMedia('(min-width:700px)'); // closet beside her: it has one size, nothing to swipe
{const box=$('closet'),pull=$('pull');let y=0,h=0,t=0,live=false,moved=false;
pull.addEventListener('pointerdown',e=>{if(e.button||SIDE.matches)return;live=true;moved=false;y=e.clientY;t=e.timeStamp;h=box.offsetHeight});
addEventListener('pointermove',e=>{if(!live)return;const d=y-e.clientY;if(!moved){if(Math.abs(d)<8)return;moved=true;box.classList.add('drag')}box.style.height=h+d+'px'});
const end=e=>{if(!live)return;live=false;if(!moved)return;const d=y-e.clientY,fast=Math.abs(d)/(e.timeStamp-t+1)>.2,cur=box.offsetHeight,H={};
for(const s of['down','mid','up']){box.style.height='';resize(s);H[s]=box.offsetHeight}
const L=Object.keys(H),was=L.reduce((a,b)=>Math.abs(H[b]-h)<Math.abs(H[a]-h)?b:a),near=L.reduce((a,b)=>Math.abs(H[b]-cur)<Math.abs(H[a]-cur)?b:a);
box.style.height=cur+'px';resize(e.type!=='pointercancel'&&fast&&near===was?L[Math.max(0,Math.min(2,L.indexOf(was)+Math.sign(d)))]:near);box.offsetHeight;box.classList.remove('drag');box.style.height=''};
addEventListener('pointerup',end);addEventListener('pointercancel',end);
// A swipe that starts on a tab is not a tap on it.
pull.addEventListener('click',e=>{if(moved){moved=false;e.stopPropagation();e.preventDefault()}},true);
$('grip').onclick=()=>resize({down:'mid',mid:'up',up:'mid'}[size])}
// Opens a saved game: the one she played last, or slot n.
function begin(n){World.alt=null;S=Save.load(Object.keys(DOLLS),n);Save.moments();S.peek??=[];S.met??=Object.keys(ITEM).map(id=>Save.first?tag(id):id);undo=[];redo=[];look=-1;cat='Tops';kind='';Beauty.on=false;Vibe.aim();Vibe.only('vibe','');Life.reset();
for(const n in S.fits)S.fits[n]=World.W?paid(S.fits[n]):S.fits[n];World.start(Object.keys(DOLLS),who=DOLLS[S.who]?S.who:S.world?.scene?.g||who);turn(who);Life.on=S.at!=='closet';if(World.W.scene){Life.on=true;Life.tab='out'}resize('mid');render()}
const json=u=>fetch(u).then(r=>{if(!r.ok)throw u;return r.json()});
Promise.all(['game.json','wardrobe.json','atlas.json','themes.json','beauty.json','beauty/faces.json','beauty/shapes.json','world.json','people.json','social.json','talk.json','story.json','places.json','scenes.json','semester.json'].map(json)).then(([g,w,a,t,b,f,own,...life])=>{World.load(...life);THEMES=t.themes;SOON=t.soon;
for(const d of g.dolls)DOLLS[d.id]=d;for(const r of g.racks){RACK[r.id]=r;CATS[r.id]=[]}for(const t in g.tabs){RACK[t]=g.tabs[t];CATS[t]=null}BG=g.backdrops;
ATLAS=a.atlases;SPR=a.sprites;Beauty.load(b,f,own);for(const i of w.items){ITEM[i.id]=i;(CATS[i.cat]??=[]).push(i.id)}
begin();App.start();new ResizeObserver(()=>{if(Beauty.close&&scene)paint(Beauty.frame())}).observe($('stage'))}).catch(e=>{console.error(e);$('stage').textContent='The wardrobe did not load. Please reopen the game.'});
