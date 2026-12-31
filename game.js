// GLITTER.exe: outfits, drawing and the screen. Data lives in game.json, wardrobe.json and atlas.json.
// Everything wearable comes from wardrobe.json: add an entry there and it shows up in its rack, no code change.
// Its pictures live in shared atlases: atlas.json maps <doll>-<id> (plus -back, -tuck, -boot, -mask) to a frame and its exact spot on the 1024x1536 canvas.
// layering.priority sets the drawing order, layering.replaces lists the racks it takes off.
// Dolls, racks and backdrops come from game.json.
let DOLLS={},RACK={},BG=[],ITEM={},CATS={};
// Hairstyles belong to one doll (only). A style has a layer behind her and one in front; -full also brings the long locks over her shoulders.
const mine=(id,n=who)=>!ITEM[id].only||ITEM[id].only===n,front=i=>i.locks==='always'||(S.locks?.[i.id]??i.locks==='front');
let S,who='bella',cat='Tops',undo=[],redo=[];
const $=i=>document.getElementById(i),copy=o=>JSON.parse(JSON.stringify(o));
function el(p,t,f,on){const b=document.createElement('button');b.textContent=t;b.onclick=f;if(on)b.className='on';$(p).append(b);return b}
function change(fit){undo.push([who,copy(S.fits[who])]);redo=[];S.fits[who]=fit;render()}
function step(a,b){const x=a.pop();if(!x)return;b.push([x[0],copy(S.fits[x[0]])]);who=x[0];S.fits[who]=x[1];render()}
// Where an item goes in an outfit: its rack, or its own place there (leg warmers go with socks, a necklace with earrings).
const place=(c,id)=>{const s=ITEM[id].layering.slot;return RACK[c]?.places?.includes(s)?s:c};
function wear(c,id){const f=copy(S.fits[who]),k=place(c,id);if(ITEM[id].original){delete f.Hair;return change(f)}
if(f[k]===id)delete f[k];else{f[k]=id;for(const r of ITEM[id].layering.replaces)delete f[r];for(const o in f)if(ITEM[f[o]]?.layering.replaces.includes(c))delete f[o]}change(f)}
function random(){const f={},r=Math.random,pick=c=>{const l=CATS[c].filter(i=>mine(i)&&!ITEM[i].original),id=l[r()*l.length|0];if(id)f[place(c,id)]=id};
if(r()<.35)pick('Dresses');else{pick('Tops');pick(['Skirts','Skirts','Shorts','Jeans'][r()*4|0])}
if(r()<.7)pick('Hair');if(r()<.9)pick('Shoes');if(r()<.35)pick('Tights');else if(r()<.6)pick('Legwear');if(r()<.3)pick('Jackets');if(r()<.5)pick('Bags');
if(r()<.5){const j=CATS.Jewelry[r()*CATS.Jewelry.length|0];if(j)f[place('Jewelry',j)]=j}change(f)}
// What to draw, back to front. The doll's own clothes swap out with what she wears, so nothing baked in shows through.
function stack(n,fit){
const on=Object.values(fit).filter(id=>ITEM[id]&&mine(id,n)&&!ITEM[id].original).map(id=>ITEM[id]),is=c=>on.some(i=>i.cat===c),p=id=>n+'-'+id;
const top=is('Tops')||is('Dresses'),low=is('Skirts')||is('Jeans')||is('Shorts');
const hs=on.find(i=>i.cat==='Hair'),L=on.filter(i=>i.back).sort((a,b)=>(b===hs)-(a===hs)).map(i=>p(i.id+'-back'));
L.push(p('base'+(top?DOLLS[n].topBase:'')+(is('Shoes')||is('Tights')||on.some(i=>i.cat==='Legwear'&&i.layering.slot!=='LegWarmers')?'-bare':'')+(hs?'-nh':'')));
const at=i=>i.layering.underShoes?.includes(fit.Shoes)?10:i.cat==='Tops'&&S.tuck&&low?25:i.cat==='Legwear'&&S.over?35:i.layering.supportsBootLayering&&S.boots&&is('Jeans')?36:i.layering.priority;
// Knee boots cut trousers at the knee; a shorter boot names its own trouser cut in layering.pants. Bulky boots have an -under picture for beneath long trousers.
const bt=on.find(i=>i.layering.supportsBootLayering),jn=on.find(i=>i.cat==='Jeans'),cut_=bt?.layering.pants,long=jn&&cut_&&SPR[p(jn.id+cut_)];
const v=i=>i===hs?(front(i)?'-full':''):S.tuck&&low&&i.tuck?'-tuck':i===jn&&S.boots&&bt?(cut_?(long?cut_:''):'-boot'):i===bt&&long&&!S.boots&&SPR[p(i.id+'-under')]?'-under':'';
const draw=on.map(i=>[at(i),p(i.id+v(i))]);if((top||is('Jackets')||is('Jewelry'))&&DOLLS[n].strand&&!hs&&!on.some(i=>i.layering.tucksHair))draw.push([70,p('hair')]);
// layering.tucksHair: a big collar that her own loose strands stay under.
// Earrings sit in her hair: a few locks of whatever style she wears fall over them.
if(on.some(i=>i.layering.slot==='Earrings'))draw.push([73,p((hs?hs.id:'hair')+'-ear')]);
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
let shown='';
async function layers(n,fit){const want=stack(n,fit),key=want.join();if(key===shown)return;shown=key;
const jk=fit.Jackets,box=$('stage'),slow=setTimeout(()=>{if(key===shown)box.className='wait'},500);
// Under a jacket, a top's or dress's own sleeves are hidden so they never poke through.
const mask=k=>{const it=ITEM[k.slice(n.length+1).replace(/-(tuck|back|boot)$/,'')];return jk&&['Tops','Dresses'].includes(it?.cat)?n+'-'+jk+(it.sleeves==='long'?'-mask':'-mask2'):''};
let bad=0;const get=k=>cut(k).catch(()=>{bad=1;return null});
const pics=await Promise.all(want.map(async k=>{const m=mask(k);return[k,await get(k),m,m&&await get(m)]}));clearTimeout(slow);
if(key!==shown)return;
const d=$('doll'),g=d.getContext('2d');g.clearRect(0,0,d.width,d.height);
for(const[k,c,m,mc]of pics){if(!c)continue;const o=SPR[k].spriteSourceSize;let v=c;
if(mc){const q=SPR[m].spriteSourceSize,h=v=document.createElement('canvas');h.width=c.width;h.height=c.height;const x=h.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='destination-out';x.drawImage(mc,q.x-o.x,q.y-o.y)}
g.drawImage(v,o.x,o.y+UP);if(v!==c)v.width=0}
d.dataset.k=key;d.setAttribute('aria-label',[DOLLS[n].name,...Object.values(fit).map(i=>ITEM[i]?.label).filter(Boolean)].join(', '));box.className='';if(bad)shown='';
const now=new Set(pics.flatMap(p=>[p[0],p[2]]));for(const k of[...cuts.keys()]){if(cuts.size<=36)break;if(!now.has(k)){cuts.get(k).width=0;cuts.delete(k)}}}
// Rack pictures come from their own small atlases, so browsing never loads the full-size clothes.
function thumb(id){if(thumbs[id])return thumbs[id];const s=SPR['thumb-'+id],c=document.createElement('canvas'),f=s?.frame;if(!s)return c;c.width=f.width;c.height=f.height;
sheet(s.atlas).then(i=>c.getContext('2d').drawImage(i,f.x,f.y,f.width,f.height,0,0,f.width,f.height),()=>delete thumbs[id]);return thumbs[id]=c}
// Rack order: her original first, then kind by kind. Saves keep ids, so order never matters to them.
const shelf=c=>{const K=Object.keys(RACK[c].kinds||{}),at=id=>ITEM[id].original?-1:K.indexOf(ITEM[id].catalogGroup);return CATS[c].filter(id=>mine(id)).sort((a,b)=>at(a)-at(b))};
// The screen. kind = the filter chosen in this rack (each tab opens on All); where = what the grid shows now, so it only jumps to the top for something new.
let kind='',where='';
function icon(d){const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',d);p.setAttribute('fill-rule','evenodd');s.append(p);return s}
function render(){Save.write(S);const fit=S.fits[who],worn=Object.values(fit),kinds=$('kinds').scrollLeft,at=$('items').scrollTop;
for(const i of['dolls','acts','wears','cats','kinds','items'])$(i).replaceChildren();
for(const n in DOLLS)el('dolls',DOLLS[n].name,()=>{who=n;render()},n===who);
const drawn=layers(who,fit);$('stage').style.background=BG[S.bg];
const act=(p,t,name,f)=>{const b=el(p,t,f);b.setAttribute('aria-label',b.title=name)};
act('acts','↶','Undo',()=>step(undo,redo));act('acts','↷','Redo',()=>step(redo,undo));act('acts','🎲','Surprise me',random);act('acts','🗑','Take everything off',()=>change({}));
act('wears','♡','Save this look',()=>{S.books[who].push(copy(fit));cat='Lookbook';kind='';if(size==='down')resize('mid');render()});
const flip=(t,on,f)=>el('wears',t,()=>{f();render()},on).setAttribute('aria-pressed',on);
flip(S.tuck?'Tucked':'Untucked',S.tuck,()=>S.tuck=!S.tuck);
// Long hair: the ends lie over her clothes or fall behind her shoulders, remembered per style.
const hr=ITEM[fit.Hair];if(hr&&hr.locks!=='always')flip(front(hr)?'Hair over':'Hair under',front(hr),()=>S.locks={...S.locks,[hr.id]:!front(hr)});
if(fit.Jeans&&ITEM[fit.Shoes]?.layering.supportsBootLayering)flip(S.boots?'Boots over':'Boots under',S.boots,()=>S.boots=!S.boots);
if(fit.Jeans&&(fit.Legwear||fit.LegWarmers))flip(S.over?'Socks over':'Socks under',S.over,()=>S.over=!S.over);
// Racks without art yet stay out of sight. A dot marks the racks she is wearing something from.
const tabs=Object.keys(CATS).filter(c=>!CATS[c]||CATS[c].length);$('cats').style.setProperty('--n',Math.ceil(tabs.length/2));
for(const c of tabs){const b=el('cats',RACK[c].label||c,()=>{cat=c;kind='';if(size==='down')resize('mid');render()},c===cat);b.prepend(icon(RACK[c].icon));if(worn.some(i=>ITEM[i]?.cat===c))b.classList.add('worn')}
if(cat==='Backdrop')BG.forEach((g,i)=>{const b=el('items',i===S.bg?'✓':'',()=>{S.bg=i;render()});b.style.background=g;b.setAttribute('aria-label','Scene '+(i+1))});
else if(cat==='Lookbook'){S.books[who].forEach((f,i)=>el('items','Look '+(i+1),()=>change(copy(f))));
if(S.books[who].length)el('items','Delete last',()=>{S.books[who].pop();render()});else note('Tap ♡ beside her to keep a look.')}
else{const{kinds:K={},soon={}}=RACK[cat],ids=shelf(cat),of=id=>ITEM[id].catalogGroup,G=Object.keys(K).filter(g=>soon[g]||ids.some(i=>of(i)===g));if(!G.includes(kind))kind='';
// A rack that fits on one line needs no filters.
if(G.length>1&&ids.length>4)for(const g of['',...G])el('kinds',g?K[g]:'All',()=>{kind=g;render()},g===kind);
for(const id of ids)if(!kind||of(id)===kind){const b=el('items','',()=>wear(cat,id),ITEM[id].original?!fit.Hair:worn.includes(id));b.setAttribute('aria-label',b.title=ITEM[id].label);b.append(thumb(id))}
if(kind&&!ids.some(i=>of(i)===kind))note(soon[kind]);
const w=who,t=cat;drawn.then(()=>{if(w===who&&t===cat)for(const a of new Set(CATS[t].map(i=>SPR[w+'-'+i]?.atlas)))if(a)sheet(a)});
if(cat==='Jewelry'&&fit.Bracelet==='bangles'&&worn.some(id=>ITEM[id]?.sleeves==='long'))note('Bangles are under her long sleeves')}
const now=cat+kind+(cat==='Hair'||cat==='Lookbook'?who:'');$('items').scrollTop=now===where?at:0;$('kinds').scrollLeft=now.startsWith(cat)&&where.startsWith(cat)?kinds:0;where=now}
function note(t){const p=document.createElement('p');p.textContent=t;$('items').append(p)}
// The closet has three sizes: down (just the tabs, the most room for her), mid and up. Swipe its top part, or tap the little bar.
let size='mid';function resize(s){document.body.dataset.closet=size=s;$('grip').setAttribute('aria-expanded',s!=='down')}
{const box=$('closet'),pull=$('pull');let y=0,h=0,t=0,live=false,moved=false;
pull.addEventListener('pointerdown',e=>{if(e.button)return;live=true;moved=false;y=e.clientY;t=e.timeStamp;h=box.offsetHeight});
addEventListener('pointermove',e=>{if(!live)return;const d=y-e.clientY;if(!moved){if(Math.abs(d)<8)return;moved=true;box.classList.add('drag')}box.style.height=h+d+'px'});
const end=e=>{if(!live)return;live=false;if(!moved)return;const d=y-e.clientY,fast=Math.abs(d)/(e.timeStamp-t+1)>.2,cur=box.offsetHeight,H={};
for(const s of['down','mid','up']){box.style.height='';resize(s);H[s]=box.offsetHeight}
const L=Object.keys(H),was=L.reduce((a,b)=>Math.abs(H[b]-h)<Math.abs(H[a]-h)?b:a),near=L.reduce((a,b)=>Math.abs(H[b]-cur)<Math.abs(H[a]-cur)?b:a);
box.style.height=cur+'px';resize(e.type!=='pointercancel'&&fast&&near===was?L[Math.max(0,Math.min(2,L.indexOf(was)+Math.sign(d)))]:near);box.offsetHeight;box.classList.remove('drag');box.style.height=''};
addEventListener('pointerup',end);addEventListener('pointercancel',end);
// A swipe that starts on a tab is not a tap on it.
pull.addEventListener('click',e=>{if(moved){moved=false;e.stopPropagation();e.preventDefault()}},true);
$('grip').onclick=()=>resize({down:'mid',mid:'up',up:'mid'}[size])}
const json=u=>fetch(u).then(r=>{if(!r.ok)throw u;return r.json()});
Promise.all(['game.json','wardrobe.json','atlas.json'].map(json)).then(([g,w,a])=>{
for(const d of g.dolls)DOLLS[d.id]=d;for(const r of g.racks){RACK[r.id]=r;CATS[r.id]=[]}for(const t in g.tabs){RACK[t]=g.tabs[t];CATS[t]=null}BG=g.backdrops;
ATLAS=a.atlases;SPR=a.sprites;for(const i of w.items){ITEM[i.id]=i;(CATS[i.cat]??=[]).push(i.id)}
S=Save.load(Object.keys(DOLLS));resize('mid');render();App.start()}).catch(e=>{console.error(e);$('stage').textContent='The wardrobe did not load. Please reopen the game.'});
