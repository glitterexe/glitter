// Everything the player keeps: outfits, looks, each girl's theme and backdrop, buttons and which new pieces she has seen. One record, readable by every past and future version.
// Rules: never rename or reuse an item id, a doll id or the KEY. To change the shape, add a step to STEPS; it runs once on older saves.
const Save={KEY:'glitter',STEPS:[
s=>s, // 0 -> 1: saves from before the game had versions, same shape
s=>{const own={hoops:'Earrings',bangles:'Bracelet'};for(const f of[...Object.values(s.fits),...Object.values(s.books||{}).flat()])for(const k in own)if(f[k]){delete f[k];f[own[k]]=k}return s}, // 1 -> 2: earrings and bracelets got their own places
s=>{delete s.locks;return s}, // 2 -> 3: hair over or under is one choice for every style
],
fresh(dolls,s={}){const o={bg:0,...s,fits:{...s.fits},books:{...s.books},format:Math.max(s.format||0,this.STEPS.length)};o.rooms={...s.rooms};for(const d of dolls){o.fits[d]??={};o.books[d]??=[];o.rooms[d]={theme:'classic',bg:o.bg,...o.rooms[d]}}return o},
read(text){const s=JSON.parse(text);if(!s||typeof s!=='object'||typeof s.fits!=='object'||!s.fits)throw Error('not a save');
for(let i=s.format||0;i<this.STEPS.length;i++)Object.assign(s,this.STEPS[i](s));return s},
load(dolls){this.dolls=dolls;for(const k of[this.KEY,this.KEY+'-backup']){let t=null;
try{t=localStorage.getItem(k);if(t)return this.fresh(dolls,this.read(t))}catch(e){try{if(t)localStorage.setItem(this.KEY+'-damaged',t)}catch(e){}}}this.first=true;return this.fresh(dolls)},
write(s){try{localStorage.setItem(this.KEY,JSON.stringify(s));return true}catch(e){if(!this.warned){this.warned=1;App.banner('This browser is not letting me save. Copy a save code from 💌 before you close.')}return false}},
// A copy from before each new version, in case an update ever goes wrong.
backup(){try{const t=localStorage.getItem(this.KEY);if(t){this.read(t);localStorage.setItem(this.KEY+'-backup',t)}}catch(e){}},
// Save codes move looks between the test game, the app and other phones. Restoring adds looks and never deletes any.
code:s=>'GLITTER1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({...s,met:undefined,peek:undefined})))),
merge(s,code){const m=/GLITTER1\.([A-Za-z0-9+/=]+)/.exec(code.replace(/\s/g,''));if(!m)throw Error('no code');
const n=this.fresh(this.dolls,this.read(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))))),o=this.fresh(this.dolls,{...n,books:s.books,met:s.met,peek:s.peek});
for(const d in n.books){const have=new Set((o.books[d]??=[]).map(x=>JSON.stringify(x)));o.books[d]=[...o.books[d],...n.books[d].filter(x=>!have.has(JSON.stringify(x)))]}return o}};
