// Versions, patch notes and the update banner. version.json holds the notes, newest first; the top one is this version.
// Test version (channel dev): no offline copy. App (channel live): sw.js keeps every file on the phone and fetches only what changed.
const App={info:null,
make(tag,text,parent,f){const e=document.createElement(tag);if(text)e.textContent=text;if(f)e.onclick=f;parent?.append(e);return e},
// A banner says its piece and leaves by itself after a while, unless it is waiting for her (keep).
banner(text,...buttons){const b=$('banner'),keep=buttons[0]?.[2];b.replaceChildren();b.hidden=false;clearTimeout(this.bye);if(!keep)this.bye=setTimeout(()=>b.hidden=true,9000);this.make('span',text,b);for(const[t,f]of[...buttons,['✕',()=>{}]]){const x=this.make('button',t,b,()=>{b.hidden=true;f()});if(t==='✕')x.setAttribute('aria-label','Close')}},
async start(){try{this.info=await json('version.json')}catch(e){return}
$('news').onclick=()=>this.open();const now=this.info.notes[0].version;let seen=null,old=false;
try{seen=localStorage.getItem('glitter-version');old=!!Object.values(S.books).flat().length||Object.values(S.fits).some(f=>Object.keys(f).length)}catch(e){}
if(seen!==now){Save.backup();if(seen||old){$('news').className='new';this.banner('You got the new update! 💖',['See what’s new',()=>this.open()])}else this.seen()}
if(this.info.channel==='live')this.live()},
seen(){$('news').className='';try{localStorage.setItem('glitter-version',this.info.notes[0].version)}catch(e){}},
open(){this.seen();const d=$('panel'),mk=this.make,h=mk('header','',(d.replaceChildren(),d)),t=mk('h2','What’s new ✨',h);t.id='panel-title';mk('button','✕',h,()=>d.close()).setAttribute('aria-label','Close');
for(const n of this.info.notes){const c=mk('section','',d);c.className='note';mk('h3',n.title,c);mk('small','Version '+n.version+' · '+n.date,c);const u=mk('ul','',c);for(const x of n.items)mk('li',x,u)}
const s=mk('section','',d);s.className='note';mk('h3','My saves 💾',s);mk('button','New game & my games ▸',s,()=>{d.close();Life.open('room',['saves'])});const say=mk('p','Your looks save by themselves. A save code is a backup, and it moves your looks to another phone or to the app.',s);
const box=mk('textarea','',s);box.id='save-code';box.placeholder='Your save code shows here, or paste one';box.setAttribute('aria-label','Save code');const row=mk('div','',s);row.className='pair';
mk('button','Copy my code',row,async()=>{box.value=Save.code(S);box.select();try{await navigator.clipboard.writeText(box.value);say.textContent='Copied! Paste it somewhere safe, like Notes. 💕'}catch(e){say.textContent='Here is your code. Hold it to copy, then keep it somewhere safe.'}});
mk('button','Use this code',row,()=>{try{const n=Save.merge(S,box.value);Save.backup();S=n;undo=[];redo=[];World.start(Object.keys(DOLLS),who);render();say.textContent='Your looks are here! None of your other looks were removed. 💖'}catch(e){say.textContent='That code did not work. Check that you pasted all of it.'}});
this.foot=mk('p','GLITTER.exe '+this.info.notes[0].version+(this.info.channel==='live'?'':' · test version'),d);this.offline();d.showModal();d.scrollTop=0},
offline(){if(this.foot&&this.saved&&!/offline/.test(this.foot.textContent))this.foot.textContent+=' · ready to play offline ✓'},
async live(){if(!('serviceWorker'in navigator))return;navigator.storage?.persist?.().catch(()=>{});const sw=navigator.serviceWorker;let going=false;
sw.addEventListener('controllerchange',()=>{if(going)location.reload()});
try{const reg=await sw.register('sw.js',{updateViaCache:'none'});sw.ready.then(()=>{this.saved=true;this.offline()});
// A waiting worker means the whole new version is already on the phone, so updating is instant and works offline.
const offer=async()=>{if(!reg.waiting||!sw.controller)return;let n='';try{n=(await json('version.json?latest')).notes[0].title}catch(e){}
this.banner('New update ready'+(n?': '+n:'')+' 🎀',['Update',()=>{going=true;reg.waiting?.postMessage('update')},1])};
const watch=()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')offer()})};
offer();watch();reg.addEventListener('updatefound',watch);
const check=()=>{if(document.visibilityState==='visible')reg.update().then(offer,()=>{})};document.addEventListener('visibilitychange',check);setInterval(check,36e5)}catch(e){console.warn(e)}}};
