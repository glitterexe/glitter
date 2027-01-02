// The Galleria (My place > Shops): a street of little shops (mall in world.json), each with its own racks. Anything in wardrobe.json with `gems` is on sale here and moves to her closet once it is hers.
// Clothes can be tried on. What she tries is never part of her real outfit (S.fits), so it is not saved, posted or worn anywhere, and it goes back on the rack when she leaves.
const Fitting={fit:null,g:null,
get on(){return!!this.fit&&this.g===who&&Life.on&&Life.tab==='room'&&Life.view?.[0]==='shop'},
// What the mirror shows.
get worn(){return this.on?this.fit:S.fits[who]},
// What she has on that is not hers yet, one for each thing to pay for (a set counts once).
unpaid(){return[...new Set(Object.values(this.fit||{}).filter(i=>ITEM[i]&&World.locked(i)).map(base))]},
get changed(){return this.on&&JSON.stringify(Object.entries(this.fit).sort())!==JSON.stringify(Object.entries(S.fits[who]).sort())},
// The mirror changes and the rack stays where it was under her finger.
show(f,id){const p=$('page'),y=()=>p.querySelector(`[data-piece="${id}"]`)?.getBoundingClientRect().top-p.getBoundingClientRect().top,from=y();this.fit=f;this.g=who;if(size==='up')resize('mid');render();p.scrollTop+=y()-from||0},
// Tap a piece to put it on, again to take it off. A set goes on and comes off together.
toggle(id){const K=kit(id),on=Object.values(this.worn),off=K.every(i=>on.includes(i));let f=this.worn;for(const i of K)if(off||!Object.values(f).includes(i))f=put(f,ITEM[i].cat,i);this.show(f,base(id))},
// Take one thing off in the mirror, hers or not.
drop(id){this.show(Object.fromEntries(Object.entries(this.worn).filter(([,i])=>i!==id)),base(id))},
buy(L){const cost=World.cost(L),n=World.W.gems;if(n<cost)return App.banner('That’s '+cost+' 💎. You need '+(cost-n)+' more.',['Earn gems',()=>Life.open('room',['shop','how'])]);
for(const id of L)World.own(id);this.keep();App.banner((L.length>1?'All yours':called(L[0])+' is yours')+' ♡ It’s in your closet, for all three girls.')},
// Everything she has on that is hers becomes her outfit; the rest stays in the mirror.
keep(){const left=this.unpaid(),f=this.fit;change(Object.fromEntries(Object.entries(f).filter(([k,i])=>!ITEM[i]||!World.locked(i))));this.fit=left.length?f:null;render()},
// Leaving the shop: whatever is not paid for goes back.
leave(){const L=this.unpaid(),f=this.fit,g=this.g;this.fit=null;if(L.length&&g===who)App.banner((L.length>1?L.length+' things':called(L[0]))+' went back on the rack.',['Go back',()=>{this.fit=f;this.g=g;Life.open('room',['shop'])}])},
// The one button that stays in view, on her picture: pay for what she is trying, or keep the outfit as it is now. Nothing when nothing changed.
offer(){if(!this.changed)return null;const L=this.unpaid(),cost=World.cost(L),n=cost-World.W.gems;return!L.length?['Wear it like this',()=>this.keep(),1]:n>0?[n+' 💎 short',()=>this.buy(L)]:['Buy'+(L.length>1?' all '+L.length:'')+' · '+cost+' 💎',()=>this.buy(L),1]},
// At the top of each shop: everything she has on, each with a cross to take it off. It scrolls away with the page, and shrinks to one line (S.slim).
bar(page){const mk=Life.mk,L=this.unpaid(),on=pieces(this.worn),b=mk('section','fitting',0,page),top=mk('div','till',0,b);
mk('button','fold',(S.slim?'▸ ':'▾ ')+(L.length?'Trying on · '+World.cost(L)+' 💎':'You’re wearing'+(S.slim?' '+on.length:'')),top,()=>{S.slim=!S.slim;render()}).setAttribute('aria-expanded',!S.slim);
if(this.changed)mk('button',0,'Undo all',top,()=>{this.fit=null;render()});
if(S.slim)return;
rail(b,this.worn,i=>this.drop(i));
if(World.mall.stores.find(s=>s.id===Life.view[1])?.cats?.includes('Hair')){const w=styling(this.worn);if(w.length){const r=mk('div','till',0,b);for(const[t,on,f]of w)mk('button',on?'on':'',t,r,()=>{f();render()}).setAttribute('aria-pressed',on)}}
if(!on.length)mk('small',0,'Nothing yet. Tap something to try it on.',b);
if(!L.length)return;const up=Object.keys(World.occasionNames).map(o=>[o,World.level(S.fits[who],{event:o}),World.level(this.fit,{event:o},true)]).filter(([,a,z])=>z>a).sort((a,b)=>b[2]-a[2]||b[2]-b[1]-a[2]+a[1]),d=mk('details',0,0,b);d.open=!!this.more;d.ontoggle=()=>this.more=d.open;
mk('summary',0,up.length?'★ Better for '+up.slice(0,2).map(u=>World.occasionNames[u[0]].toLowerCase()).join(' and ')+(up.length>2?', +'+(up.length-2)+' more':''):'What it does for you',d);
for(const[o,was,now]of up)mk('p','perk','★ '+World.occasionNames[o]+': '+'★'.repeat(was)+'☆'.repeat(3-was)+' → '+'★'.repeat(now)+'☆'.repeat(3-now),d);
for(const[name,text]of World.boasts(this.fit,true))mk('p','perk','✦ '+name+': '+text,d);if(d.childNodes.length<2)d.remove()}};
// The kinds a shop's racks are sorted into.
const KINDS={Dresses:'Dresses',Tops:'Tops',Skirts:'Bottoms',Shorts:'Bottoms',Jeans:'Bottoms',Jackets:'Jackets',Shoes:'Shoes',Jewelry:'Jewelry'},kindOf=i=>i.bundle?'Sets':KINDS[i.cat]||'Extras';
Object.assign(Home,{
shop(g,page,at,kind){const M=World.mall,sale=Object.values(ITEM).filter(i=>i.gems&&base(i.id)===i.id&&mine(i.id,g)),of=s=>!s.lines&&!s.cats?[]:sale.filter(i=>(!s.lines||s.lines.includes(i.line))&&(!s.cats||s.cats.includes(i.cat))).sort((a,b)=>World.locked(b.id)-World.locked(a.id)||b.gems-a.gems),s=M.stores.find(s=>s.id===at);
if(!s)return this.mall(g,page,M,sale,of);
$('kinds').replaceChildren();el('kinds','‹ Shops',()=>this.turn('shop'));const clothes=!['gifts','how'].includes(at);if(clothes)Fitting.bar(page);const sign=Life.mk('section','marquee '+s.id,0,page);Life.mk('h3',0,s.icon+' '+s.name,sign);Life.mk('p',0,s.text,sign);
if(s.id==='gifts')return this.gifts(g,page);if(s.id==='how')return this.earn(page);
const L=of(s),K=[...new Set(L.map(kindOf))],P=World.ranges[s.lines?.[0]];if(!L.length)return void Life.mk('p','hint','Opening soon ✨',sign);if(P?.perk)Life.mk('p','perk','✦ '+World.boast(P.perk,P.for),sign);
if(K.length>1)for(const k of['',...K])el('kinds',k||'Everything',()=>this.turn('shop',s.id,k),k===(kind||''));
this.shelf(page,L.filter(i=>!kind||kindOf(i)===kind));
for(const s of World.sets.filter(s=>s.of.some(id=>L.some(i=>i.id===id)))){const n=s.of.filter(id=>!World.locked(id)).length;Life.mk('p','perk','✦ '+s.name+' ('+n+' of '+s.of.length+' yours). All together: '+World.boast(s.perk,P.for),page)}},
// The street: every shop with its window, and what just came in.
mall(g,page,M,sale,of){const mk=Life.mk,W=World.W,hi=mk('section','marquee',0,page);mk('h3',0,'✧ '+M.name+' ✧',hi);mk('p',0,M.hello[World.day%M.hello.length],hi);Vibe.bar(page,Fitting.worn,['Closet ▸',()=>Life.dress(Vibe.goal)]);
if(Fitting.on)Fitting.bar(page);
const street=mk('div','street',0,page);for(const s of M.stores){const L=of(s),left=L.filter(i=>World.locked(i.id)),b=mk('button','store '+s.id,0,street,()=>this.turn('shop',s.id)),w=mk('span','window',0,b),show=(left.length?left:L).slice(0,3);
if(show.length)for(const i of show.flatMap(i=>kit(i.id)).slice(0,3))w.append(thumb(i,'window'));else mk('i',0,s.icon,w);mk('b',0,s.name,b);mk('small',0,L.length?(left.length?left.length+' to find · from '+Math.min(...left.map(i=>i.gems))+' 💎':'All yours ♡'):s.note||'Opening soon ✨',b)}
const goal=Vibe.goal&&sale.filter(i=>World.locked(i.id)&&World.wants(Vibe.goal.target).some(k=>i.vibes?.[k])).sort((a,b)=>a.gems-b.gems).slice(0,9),fresh=sale.filter(i=>i.collection===M.fresh&&!goal?.includes?.(i));
if(goal?.length){mk('h3','aisle','Good for '+Vibe.goal.title,page);this.shelf(page,goal)}if(fresh.length){mk('h3','aisle','Just in ✨',page);this.shelf(page,fresh)}},
shelf(page,L){const mk=Life.mk,on=Object.values(Fitting.worn),hit=i=>Vibe.goal&&World.wants(Vibe.goal.target).some(k=>i.vibes?.[k]),row=mk('div','shelf small',0,page);
for(const one of L){const i=ITEM[shade(one.id,on)],K=kit(i.id),own=!World.locked(i.id),trying=K.every(k=>on.includes(k)),b=mk('button','gift'+(trying?' trying':hit(i)?' hit':'')+(K.length>1?' set':''),0,row,()=>Fitting.toggle(i.id)),w=mk('span','window',0,b);b.dataset.piece=one.id;b.setAttribute('aria-pressed',trying);for(const k of K)w.append(thumb(k));
Vibe.cues(i.id,b);dots(i.id,b,c=>{if(!on.includes(c))Fitting.toggle(c)});mk('b',0,called(i.id),b);if(K.length>1)mk('small',0,K.length+' pieces',b);mk('span','cost'+(!own&&i.gems>World.W.gems?' dear':''),own?'Yours ✓':i.gems+' 💎',b)}},
earn(page){const c=Life.mk('section','card',0,page),q=World.gems;for(const[k,t]of[['daily','Do a little thing from Today (three a day)'],['alldaily','Do all three in a day'],['goal','Finish something on your story list'],['chapter','Finish a chapter'],['memory','Keep a memory'],['win','Win a style battle (double against Tiff)'],['egg','Find a Lobby secret'],['day','Start a new day']])Life.mk('p','todo','+'+q[k]+' 💎  '+t,c);
for(const k in World.ranges){const r=World.ranges[k],p=r.perk;if(p?.tip)Life.mk('p','todo','+'+p.tip+' 💎  Wear something from '+r.name+' where it fits, once a day',c);if(p?.rest)Life.mk('p','todo','+'+p.rest+' 💎  Sleep in something from '+r.name,c)}},
gifts(g,page){const W=World.W,mk=Life.mk,me=W.me[g],row=mk('div','shelf',0,page);for(const k in World.gifts){const q=World.gifts[k],b=mk('button','gift'+(W.gems<q.price?' dear':''),0,row,()=>{if(World.buy(g,k))App.banner('In your bag: '+q.label+'. Give it in Chat, or when you’re at the same place.');else App.banner('You need '+(q.price-W.gems)+' more 💎 for that.');render()});mk('i',0,q.icon,b);mk('b',0,q.label,b);mk('small',0,q.text,b);mk('span','cost',q.price+' 💎'+(me.bag[k]?' · you have '+me.bag[k]:''),b)}
mk('p','hint','Everyone has something they love. What you’ve learned about them is the best clue.',page)}});
