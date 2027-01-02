// Everything the player keeps: outfits, looks, each girl's theme and backdrop, buttons and which new pieces she has seen. One record, readable by every past and future version.
// Up to SLOTS games side by side: the first is under KEY, the others under KEY-2, KEY-3. n = the one being played.
// Rules: never rename or reuse an item id, a doll id or the KEY. To change the shape, add a step to STEPS; it runs once on older saves.
const Save={KEY:'glitter',SLOTS:3,n:1,get key(){return this.at(this.n)},at(n){return n>1?this.KEY+'-'+n:this.KEY},STEPS:[
s=>s, // 0 -> 1: saves from before the game had versions, same shape
s=>{const own={hoops:'Earrings',bangles:'Bracelet'};for(const f of[...Object.values(s.fits),...Object.values(s.books||{}).flat()])for(const k in own)if(f[k]){delete f[k];f[own[k]]=k}return s}, // 1 -> 2: earrings and bracelets got their own places
s=>{delete s.locks;return s}, // 2 -> 3: hair over or under is one choice for every style
// 3 -> 4: one theme for everyone (home). It starts as the theme of the girl being played; another girl keeps hers only if she had been given a different one.
s=>{const R=s.rooms||{},h=R[s.who]||Object.values(R)[0];if(h){s.home={theme:h.theme,bg:h.bg||0};for(const r of Object.values(R))r.own=r.theme!=='classic'&&r.theme!==h.theme}return s},
],
fresh(dolls,s={}){const o={bg:0,...s,fits:{...s.fits},books:{...s.books},makeup:[...s.makeup||[]],home:{theme:'classic',bg:0,...s.home},format:Math.max(s.format||0,this.STEPS.length)};o.rooms={...s.rooms};for(const d of dolls){o.fits[d]??={};o.books[d]??=[];o.rooms[d]={theme:'classic',bg:o.bg,...o.rooms[d]}}return o},
read(text){const s=JSON.parse(text);if(!s||typeof s!=='object'||typeof s.fits!=='object'||!s.fits)throw Error('not a save');
for(let i=s.format||0;i<this.STEPS.length;i++)Object.assign(s,this.STEPS[i](s));return s},
load(dolls,n){this.dolls=dolls;this.first=false;try{this.n=n||+localStorage.getItem(this.KEY+'-slot')||1;localStorage.setItem(this.KEY+'-slot',this.n)}catch(e){}
for(const k of[this.key,this.key+'-backup']){let t=null;
try{t=localStorage.getItem(k);if(t)return this.fresh(dolls,this.read(t))}catch(e){try{if(t)localStorage.setItem(this.key+'-damaged',t)}catch(e){}}}this.first=true;return this.fresh(dolls)},
write(s){try{localStorage.setItem(this.key,JSON.stringify(s));return true}catch(e){if(!this.warned){this.warned=1;App.banner('This browser is not letting me save. Copy a save code from 💌 before you close.')}return false}},
// The checkpoint: her world as it was when the chapter she is in began. One per game.
mark(s,g){try{localStorage.setItem(this.key+'-mark',JSON.stringify({g,ch:s.world.me[g].ch,world:s.world}))}catch(e){}},
marked(g,ch){try{const m=JSON.parse(localStorage.getItem(this.key+'-mark'));return m&&m.g===g&&m.ch===ch?m:null}catch(e){return null}},
// ---- moments: the world as it was just before each scene, so she can go back and play one again for real (World.replay). Too big for localStorage, so they have a small database of their own; without one, replays still play.
// have = the ones this game has; 'undo' is the story she left the last time she went back.
have:new Set,get db(){return this._db??=new Promise((ok,no)=>{const r=indexedDB.open(this.KEY,1);r.onupgradeneeded=()=>r.result.createObjectStore('moments');r.onsuccess=()=>ok(r.result);r.onerror=no})},
async store(mode,f){try{const s=(await this.db).transaction('moments',mode).objectStore('moments'),r=f(s);return await new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=no})}catch(e){}},
async keep(k,v){const at=this.key+'/'+k,t=JSON.stringify(v);if(await this.store('readwrite',s=>s.put(t,at))&&at.startsWith(this.key+'/'))this.have.add(k)},
async moment(k){const t=await this.store('readonly',s=>s.get(this.key+'/'+k));return t?JSON.parse(t):null},
of:k=>IDBKeyRange.bound(k+'/',k+'0'),
async moments(){const k=this.key,L=await this.store('readonly',s=>s.getAllKeys(this.of(k)));if(k===this.key)this.have=new Set((L||[]).map(x=>x.slice(k.length+1)))},
// A copy from before each new version, in case an update ever goes wrong.
backup(){try{const t=localStorage.getItem(this.key);if(t){this.read(t);localStorage.setItem(this.key+'-backup',t)}}catch(e){}},
// Every slot: the saved game in it, or null. A new game goes in an empty one; what she has already seen in the closet stays seen, and her saved looks can come along.
list(){return Array.from({length:this.SLOTS},(_,i)=>{try{const t=localStorage.getItem(this.at(i+1));return t?this.read(t):null}catch(e){return null}})},
add(s,looks){const n=this.list().indexOf(null)+1;if(!n)return 0;this.store('readwrite',s=>s.delete(this.of(this.at(n))));try{for(const end of['-backup','-damaged','-mark'])localStorage.removeItem(this.at(n)+end);localStorage.setItem(this.at(n),JSON.stringify({fits:{},books:looks?s.books:{},makeup:looks?s.makeup:[],home:s.home,met:s.met,peek:s.peek,who:s.who}));return n}catch(e){return 0}},
drop(n){this.store('readwrite',s=>s.delete(this.of(this.at(n))));try{for(const end of['','-backup','-damaged','-mark'])localStorage.removeItem(this.at(n)+end)}catch(e){}},
// Save codes move looks between the test game, the app and other phones. Restoring adds looks and never deletes any.
code:s=>'GLITTER1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({...s,met:undefined,peek:undefined})))),
merge(s,code){const m=/GLITTER1\.([A-Za-z0-9+/=]+)/.exec(code.replace(/\s/g,''));if(!m)throw Error('no code');
const n=this.fresh(this.dolls,this.read(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))))),o=this.fresh(this.dolls,{...n,books:s.books,met:s.met,peek:s.peek,makeup:[...s.makeup,...n.makeup.filter(q=>!s.makeup.some(x=>JSON.stringify(x.look)===JSON.stringify(q.look)))]});
for(const d in n.books){const have=new Set((o.books[d]??=[]).map(x=>JSON.stringify(x)));o.books[d]=[...o.books[d],...n.books[d].filter(x=>!have.has(JSON.stringify(x)))]}return o}};
