// GLITTER.exe: outfits, drawing and the screen. Data lives in game.json, wardrobe.json and atlas.json.
// Everything wearable comes from wardrobe.json: add an entry there and it shows up in its rack, no code change.
// Its pictures live in shared atlases: atlas.json maps <doll>-<id> (plus -back, -tuck, -boot, -mask) to a frame and its exact spot on the 1024x1536 canvas.
// layering.priority sets the drawing order, layering.replaces lists the racks it takes off.
// Dolls, racks and backdrops come from game.json.
let DOLLS={},RACK={},TAGS={},BG=[],ITEM={},CATS={};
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
let shown='',lastCat='';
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
const shelf=c=>sortCatalogRack(CATS[c].filter(id=>mine(id)).map(id=>ITEM[id]),RACK[c]?.sort).map(i=>i.id);
function render(){Save.write(S);
const at=$('cats').scrollLeft,ia=cat===lastCat?$('items').scrollLeft:0;lastCat=cat;for(const i of['dolls','acts','cats','items'])$(i).innerHTML='';requestAnimationFrame(()=>{$('cats').scrollLeft=at;$('items').scrollLeft=ia});
for(const n in DOLLS)el('dolls',DOLLS[n].name,()=>{who=n;render()},n===who);
const drawn=layers(who,S.fits[who]);$('stage').style.background=BG[S.bg];
el('acts','↶ Undo',()=>step(undo,redo));el('acts','↷ Redo',()=>step(redo,undo));el('acts','🎲 Surprise',random);
// Long hair: the ends lie over her clothes or fall behind her shoulders, remembered per style.
const hr=ITEM[S.fits[who].Hair];if(hr&&hr.locks!=='always')el('acts',front(hr)?'Hair over ✓':'Hair under',()=>{S.locks={...S.locks,[hr.id]:!front(hr)};render()});
el('acts',S.tuck?'Tucked ✓':'Untucked',()=>{S.tuck=!S.tuck;render()});if(CATS.Jeans.includes(S.fits[who].Jeans))el('acts',S.over?'Legwear over ✓':'Legwear under',()=>{S.over=!S.over;render()});
if(S.fits[who].Jeans&&ITEM[S.fits[who].Shoes]?.layering.supportsBootLayering)el('acts',S.boots?'Boots over ✓':'Boots under',()=>{S.boots=!S.boots;render()});
el('acts','Reset',()=>change({}));
el('acts','♡ Save',()=>{S.books[who].push(copy(S.fits[who]));cat='Lookbook';render()});
for(const c in CATS)el('cats',RACK[c]?.label||c,()=>{cat=c;render()},c===cat);
if(cat==='Backdrop')BG.forEach((g,i)=>el('items',i===S.bg?'✓':'',()=>{S.bg=i;render()}).style.background=g);
else if(cat==='Lookbook'){S.books[who].forEach((f,i)=>el('items','Look '+(i+1),()=>change(copy(f))));
if(S.books[who].length)el('items','Delete last',()=>{S.books[who].pop();render()});else $('items').innerHTML='<p>Tap ♡ Save to keep a look.</p>'}
else{let was='';for(const id of shelf(cat)){const k=RACK[cat]?.sort,g=k&&catalogGroup(ITEM[id],k);if(g&&g!==was){const t=document.createElement('span');t.className='tag';t.textContent=TAGS[was=g];$('items').append(t)}const b=el('items','',()=>wear(cat,id),ITEM[id].original?!S.fits[who].Hair:Object.values(S.fits[who]).includes(id));b.setAttribute('aria-label',ITEM[id].label);b.title=ITEM[id].label;b.append(thumb(id))}
const w=who,t=cat;drawn.then(()=>{if(w===who&&t===cat)for(const a of new Set(CATS[t].map(i=>SPR[w+'-'+i]?.atlas)))if(a)sheet(a)})
if(cat==='Jewelry'&&S.fits[who].bangles&&Object.values(S.fits[who]).some(id=>ITEM[id]?.sleeves==='long')){const p=document.createElement('p');p.textContent='Bangles are under her long sleeves';$('items').append(p)}
if(!shelf(cat).length)$('items').innerHTML='<p>Send me art to fill this rack ✨</p>'}}
const json=u=>fetch(u).then(r=>{if(!r.ok)throw u;return r.json()});
Promise.all(['game.json','wardrobe.json','atlas.json'].map(json)).then(([g,w,a])=>{
for(const d of g.dolls)DOLLS[d.id]=d;for(const r of g.racks){RACK[r.id]=r;CATS[r.id]=[]}CATS.Lookbook=CATS.Backdrop=null;TAGS=g.tags;BG=g.backdrops;
ATLAS=a.atlases;SPR=a.sprites;for(const i of w.items){ITEM[i.id]=i;(CATS[i.cat]??=[]).push(i.id)}
S=Save.load(Object.keys(DOLLS));render();App.start()}).catch(e=>{console.error(e);$('stage').textContent='The wardrobe did not load. Please reopen the game.'});
