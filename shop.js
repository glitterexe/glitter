// The shop (My place): clothes by section (ranges in world.json), hair, makeup and presents. Anything in wardrobe.json with `gems` is on sale here and moves to her closet once it is hers.
// Clothes can be tried on. What she tries is never part of her real outfit (S.fits), so it is not saved, posted or worn anywhere, and it goes back on the rack when she leaves.
const Fitting={fit:null,g:null,
get on(){return!!this.fit&&this.g===who&&Life.on&&Life.tab==='room'&&Life.view?.[0]==='shop'},
// What the mirror shows.
get worn(){return this.on?this.fit:S.fits[who]},
// Pieces she has on that are not hers yet.
unpaid(){return Object.values(this.fit||{}).filter(i=>ITEM[i]&&World.locked(i))},
price:L=>L.reduce((n,i)=>n+ITEM[i].gems,0),
// Tap a piece to put it on, again to take it off. The rack stays where it was under her finger.
toggle(id){const p=$('page'),y=()=>p.querySelector(`[data-piece="${base(id)}"]`)?.getBoundingClientRect().top-p.getBoundingClientRect().top,from=y();this.fit=put(this.worn,ITEM[id].cat,id);this.g=who;if(size==='up')resize('mid');render();p.scrollTop+=y()-from||0},
buy(L){const cost=this.price(L),n=World.W.gems;if(n<cost)return App.banner('That’s '+cost+' 💎. You need '+(cost-n)+' more.',['Earn gems',()=>Life.open('room',['shop','how'])]);
for(const id of L)World.own(id);this.keep();App.banner((L.length>1?'All yours':ITEM[L[0]].label+' is yours')+' ♡ It’s in your closet, for all three girls.')},
// Everything she has on that is hers becomes her outfit; the rest stays in the mirror.
keep(){const left=this.unpaid(),f=this.fit;change(Object.fromEntries(Object.entries(f).filter(([k,i])=>!left.includes(i))));this.fit=left.length?f:null;render()},
// Leaving the shop: whatever is not paid for goes back.
leave(){const L=this.unpaid(),f=this.fit,g=this.g;this.fit=null;if(L.length&&g===who)App.banner((L.length>1?L.length+' pieces':ITEM[L[0]].label)+' went back on the rack.',['Go back',()=>{this.fit=f;this.g=g;Life.open('room',['shop'])}])},
// The bar that stays in view (what it costs, buy, take off), then the mirror card: each piece and what it does for her.
card(page){if(!this.on)return;const mk=Life.mk,L=this.unpaid(),bar=mk('div','fitting',0,page),c=mk('section','card',0,page);
if(L.length)mk('button','on',(L.length>1?'Buy all '+L.length:'Buy it')+' · '+this.price(L)+' 💎',bar,()=>this.buy(L));else mk('button','on','Wear this ▸',bar,()=>this.keep());mk('button',0,'Take it off',bar,()=>{this.fit=null;render()});
mk('h3',0,'In the mirror ✧',c);for(const id of L){const r=mk('p','piece',0,c);mk('span',0,ITEM[id].label,r);mk('button','mini',ITEM[id].gems+' 💎 ✕',r,()=>this.toggle(id)).setAttribute('aria-label','Take off '+ITEM[id].label)}
for(const[name,text]of World.boasts(this.fit,true))mk('p','perk','✦ '+name+': '+text,c)}};
Object.assign(Home,{
shop(g,page,tab){const W=World.W,mk=Life.mk;tab=this.tabs('shop',{clothes:'Clothes',hair:'Hair salon',beauty:'Beauty shop',gifts:'Gifts',how:'Earn gems'},tab);
Fitting.card(page);const c=mk('section','card purse',0,page);mk('b',0,W.gems+' 💎',c);mk('small',0,'All three girls share these.',c);Vibe.bar(page,Fitting.worn,['Closet ▸',()=>Life.dress(Vibe.goal)]);
const sale=Object.values(ITEM).filter(i=>i.gems&&!i.colorOf&&mine(i.id,g)),of=k=>sale.filter(i=>i.line===k);
if(tab==='clothes'){const open=Object.keys(World.ranges).filter(k=>of(k).length);for(const k of[...open,...Object.keys(World.ranges).filter(k=>!open.includes(k))])this.rack(page,World.ranges[k].name,World.ranges[k],of(k))}
else if(tab==='hair')this.rack(page,'Hair salon',World.salon,sale.filter(i=>i.cat==='Hair'));
else if(tab==='beauty')this.rack(page,'Beauty shop',World.beautyshop,[]);
else if(tab==='gifts')this.gifts(g,page);
else{const c=mk('section','card',0,page),q=World.gems;for(const[k,t]of[['daily','Do a little thing from Today (three a day)'],['alldaily','Do all three in a day'],['goal','Finish something on your story list'],['chapter','Finish a chapter'],['memory','Keep a memory'],['win','Win a style battle'],['egg','Find a Lobby secret'],['day','Start a new day']])mk('p','todo','+'+q[k]+' 💎  '+t,c)}},
rack(page,name,o,L){const mk=Life.mk,c=mk('section','card rack',0,page);mk('h3',0,name,c);mk('p',0,o.text,c);if(!L.length)return void mk('p','hint','Coming soon ✨ about '+o.gems.join(' to ')+' 💎 a piece',c);
if(o.perk)mk('p','perk','✦ Wearing one: '+World.boast(o.perk,o.for),c);const on=Object.values(Fitting.worn),hit=i=>Vibe.goal&&World.wants(Vibe.goal.target).some(k=>i.vibes?.[k]),row=mk('div','shelf',0,c);
for(const one of L){const i=ITEM[shade(one.id,on)],own=!World.locked(i.id),b=mk('button','gift'+(on.includes(i.id)?' trying':hit(i)?' hit':''),0,row,()=>Fitting.toggle(i.id));b.dataset.piece=one.id;b.setAttribute('aria-pressed',on.includes(i.id));b.append(thumb(i.id));Vibe.cues(i.id,b);dots(i.id,b,c=>{if(!on.includes(c))Fitting.toggle(c)});mk('b',0,i.label,b);mk('span','cost',own?'Yours ✓':i.gems+' 💎',b)}
for(const s of World.sets.filter(s=>s.of.some(id=>L.some(i=>i.id===id)))){const n=s.of.filter(id=>!World.locked(id)).length;mk('p','perk','✦ '+s.name+' set ('+n+' of '+s.of.length+' yours). All together: '+World.boast(s.perk,o.for),c)}},
gifts(g,page){const W=World.W,mk=Life.mk,me=W.me[g],row=mk('div','shelf',0,page);for(const k in World.gifts){const q=World.gifts[k],b=mk('button','gift'+(W.gems<q.price?' dear':''),0,row,()=>{if(World.buy(g,k))App.banner('In your bag: '+q.label+'. Give it in Chat, or when you’re at the same place.');else App.banner('You need '+(q.price-W.gems)+' more 💎 for that.');render()});mk('i',0,q.icon,b);mk('b',0,q.label,b);mk('small',0,q.text,b);mk('span','cost',q.price+' 💎'+(me.bag[k]?' · you have '+me.bag[k]:''),b)}
mk('p','hint','Everyone has something they love. What you’ve learned about them is the best clue.',page)}});
