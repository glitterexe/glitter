// Her place: Today and the things in it, and the page each thing opens. Screen only; the rules are in world.js.
// A page is a function here, page(g, box, tab): which girl, where to draw, and which of its tabs is open. To add one: write it, then give it a thing in world.json (things: go = its name, or [name, tab]) and put that in the girls' homes.
const Home={
show(g,box,[name,...tab]){const h=World.homes[g];if(!name)return this.today(g,h);el('kinds','‹ Home',()=>Life.open());this[name](g,box,...tab)},
// The tabs across the top of a page. Returns the open one.
tabs(name,T,now){now=T[now]?now:Object.keys(T)[0];for(const k in T)el('kinds',T[k],()=>this.turn(name,k),k===now);return now},
turn(...view){Life.view=view;render()},
// What a thing says under its name, when that changes.
hints:{saves:()=>'Game '+Save.n+' of '+Save.SLOTS+' slots',shop:()=>World.W.gems+' 💎',scrapbook:g=>World.count(g,'mems')+' of '+Object.keys(World.mems).length+' memories',replay:()=>{const n=World.replays().length;return n?n+(n>1?' scenes':' scene')+' to watch again':'Nothing yet'}},
use(g,id){const t=World.things[id];if(t.do==='sleep')return Life.sleep(g);if(t.go==='closet')return Life.leave();if(t.go==='beauty'){Life.on=false;S.at='closet';return Beauty.open()}
if(t.go==='themes'){Life.open();Life.view=['themes'];return render()}   // half height, so she sees the new look
World.tabs[t.go]?Life.open(t.go):Life.open('room',[].concat(t.go))},
// ---- her games: up to three, each its own story from day one. She can switch, start another in an empty slot, or delete one (asked twice).
saves(g,box){const mk=Life.mk,L=Save.list(),free=L.includes(null),play=n=>{Save.write(S);this.sure=0;begin(n);App.banner('Game '+n+' is open ✧')};
mk('p','hint','You can have '+Save.SLOTS+' games at once. Each one saves by itself and has its own story, gems and outfits.',box);
L.forEach((s,i)=>{const n=i+1,now=n===Save.n,c=mk('section','card slotcard',0,box),W=s?.world,x=DOLLS[s?.who]?s.who:g;mk('h3',0,'Game '+n+(now?' · playing now':''),c);if(!s)return void mk('p','hint','Empty',c);
mk('p',0,(W?World.date(W.t).text+' · '+(W.me[x]?.fans||0).toLocaleString('en-US')+' followers · '+W.gems+' 💎':'Day one')+' · '+(k=>k+' saved look'+(k===1?'':'s'))(Object.values(s.books||{}).flat().length),c);const r=mk('div','chips',0,c);
if(this.sure===n){mk('span',0,'Delete this whole game? It can’t come back.',r);mk('button',0,'Yes, delete it',r,()=>{Save.drop(n);this.sure=0;render()});return void mk('button','on','Keep it',r,()=>{this.sure=0;render()})}
if(!now){mk('button','on','Play ▸',r,()=>play(n));mk('button',0,'Delete',r,()=>{this.sure=n;render()})}else mk('span','hint','To delete this one, open another game first.',r)});
const c=mk('section','card',0,box);mk('h3',0,'Start a new game ✧',c);if(!free)return void mk('p',0,'All '+Save.SLOTS+' games are in use. Delete one to start over.',c);
mk('p',0,'Day one again: new story, nobody knows you yet. The game you’re in now stays saved.',c);const r=mk('div','chips',0,c),go=looks=>{Save.write(S);const n=Save.add(S,looks);if(n)play(n)};
mk('button','on','Start fresh ▸',r,()=>go(false));mk('button',0,'Start, and bring my saved looks',r,()=>go(true))},
// ---- Today
// The story first: her chapter, how far along it is and the one thing that moves it on. Then what else is going on, and the little things.
today(g,h){const W=World.W,mk=Life.mk;const box=mk('section','today',0,$('items')),hd=mk('div','hd',0,box);mk('h3',0,World.date().text+' · '+World.date().slot,hd);const un=World.unread(g,false)+W.me[g].reqs.length;if(un)mk('button','purse bell','🔔 '+un,hd,()=>Life.open('web',['alerts'])).setAttribute('aria-label',un+' new alerts');mk('button','purse',W.gems+' 💎',hd,()=>Life.open('room',['shop']));
const ch=World.chapter(g),C=World.sem.chapters[ch],M=World.musts(g),next=World.step(g),cb=mk('button','chap',0,box,()=>Life.open('room',['diary','story']));mk('small',0,'Chapter '+(ch+1)+' of '+World.sem.chapters.length,cb);mk('b',0,C.title+' ▸',cb);
if(M.length){const d=mk('span','dots',0,cb);for(const q of M)mk('i',W.me[g].goals[q.id]!=null?'on':'',0,d);mk('small',0,M.filter(q=>W.me[g].goals[q.id]!=null).length+' of '+M.length+' done',d)}else mk('small',0,C.text,cb);const tip=next&&M.find(q=>W.me[g].goals[q.id]==null)?.tip;if(tip){const t=mk('button','pixtip',0,box,()=>Life.open('room',['help']));t.append(Life.mug('pixie',tip[0]));mk('span',0,tip[1],t);t.setAttribute('aria-label','Pixie says: '+tip[1]+'. Tap for more help')}
if(next)Life.step(next,box,'main');
const A=M.some(q=>q.quiet&&W.me[g].goals[q.id]==null)&&!W.scene?[]:World.agenda(g).filter(a=>!(a.plan&&a.plan===next?.plan)&&!(a.who&&a.who===next?.who&&a.go?.[0]==='chat')).slice(0,next?2:3);if(A.length)mk('p','hint','Also going on',box);for(const a of A)Life.step(a,box);const up=World.ahead(g);if(up&&up.e!==next?.skip)mk('button','soon','🗓 '+up.t,box,()=>Life.open('cal'));
const D=World.dailies(g),dl=mk('details','daily',0,box);dl.open=!!this.little;dl.ontoggle=()=>this.little=dl.open;mk('summary',0,'Little things · '+D.pick.filter(id=>D.done[id]===true).length+' of 3 · +'+World.gems.daily+' 💎 each',dl);for(const id of D.pick){const q=World.sem.daily.find(x=>x.id===id),ok=D.done[id]===true;mk('button',ok?'did':'',(ok?'✓ ':'○ ')+q.text,dl,()=>Life.take(q)).disabled=ok}
for(const id of h.things){const t=World.things[id];if(t.soon||t.if&&!World.test(t.if,{g}))continue;const b=el('items','',()=>this.use(g,id)),hint=this.hints[id]?.(g)??t.hint;b.className='thing';b.append(icon(t.icon||ICONS.more));App.make('span',t.label+(hint?'\n'+hint:''),b)}
},
// ---- the pages
themes(g,box,tab){looks(this.tabs('themes',RACK.Backdrop.kinds,tab))},
mag(g,page){const mk=Life.mk;const t=World.trend,c=mk('section','card',0,page),fit=S.fits[g],top=World.top(fit);mk('h3',0,'GLOSS zine ✧ this week: '+t.name,c);mk('p',0,t.text,c);
mk('p',0,top?'What you’re wearing right now is '+World.says(fit)+'.'+(top===t.vibe?' That’s the trend. Post it ✧':''):'You’re in your everyday clothes. Dress up and see how it reads.',c);
mk('p','hint','Everyone on PixiePage has their own taste. Read their page and watch what they like.',c)},
// Scrapbook: the memories she kept, and every scene the girls have lived through, by person, to play again.
scrapbook(g,box,tab,person){this[this.tabs('scrapbook',{memories:'Memories',replay:'↺ Replay scenes'},tab)](g,box,person)},
memories(g,box){const mk=Life.mk,K=World.W.kept[g]||{},M=World.mems,have=Object.keys(K).filter(i=>M[i]).sort((a,b)=>K[b]-K[a]),lost={};
mk('p','hint',have.length+' of '+Object.keys(M).length+' memories kept. Some only happen if you choose them.',box);
for(const id of have){const m=M[id],c=mk('section','card mem',0,box),pic=mk('div','shot',0,c),scene=World.sceneOf(id);pic.style.background=Life.scenery(m.place);if(m.who)pic.append(Life.face(m.who,52));mk('h3',0,m.title,c);mk('p',0,World.fill(m.text,{g}),c);mk('p','hint',Life.when(K[id]),c);
if(scene)mk('button',0,'↺ Play this scene',mk('div','chips',0,c),()=>Life.replay(scene,['scrapbook','memories']))}
for(const id in M)if(K[id]==null){const n=M[id].who?World.first(M[id].who):'';lost[n]=(lost[n]||0)+1}
const left=Object.entries(lost).map(([n,k])=>k+(n?' with '+n:' more'));if(left.length)mk('p','hint','Still out there: '+left.join(' · '),mk('section','card mem locked',0,box))},
// Who first, then their scenes. Go back = the moment before it was kept, so she can play it for real and go on from there.
replay(g,box,person){const mk=Life.mk,R=World.replays(),by={},name=n=>n==='girls'?'The girls':World.first(n),pic=(n,px)=>n==='girls'?World.girls.map(x=>Life.face(x,px*.7)):[Life.face(n,px)];for(const r of R)(by[r.who]??=[]).push(r);
if(!R.length)return void mk('p',0,'Scenes you’ve played show up here, so you can go back and try the other answers ♡',box);
const row=(r,c)=>{const q=World.scenes[r.id],live=Save.have.has(World.moment(g,r.id)),b=mk('button','line',0,c,()=>Life.replay(r.id,['scrapbook','replay',person]));mk('span','spot',0,b).style.background=Life.scenery(q.place);const t=mk('span','t',0,b);mk('b',0,q.title,t);mk('small',0,World.spots[q.place].name,t);mk('span','cost',live?'Go back ▸':'↺ Watch',b)};
if(S.undo){const c=mk('section','card',0,box);mk('p',0,'You went back and changed your story. The one you left is still here: '+S.undo+'.',c);mk('button',0,'↩ Return to it',mk('div','chips',0,c),async()=>{const k=await Save.moment('undo');if(!k)return App.banner('I couldn’t find it on this device.');Save.keep('undo',{world:S.world});S.undo=Life.when(S.world.t);World.rejoin(k.world,g);Life.open()})}
if(by[person]){const c=mk('section','card',0,box),h=mk('h3','who',0,c);h.append(...pic(person,34),name(person));for(const r of by[person])row(r,c);return void mk('p','hint','Go back: play it again, then choose if your story continues from there.',c)}
const c=mk('section','card',0,box);mk('h3',0,'Last one you played',c);row(R[0],c);const f=mk('div','folks',0,box);for(const n in by){const b=mk('button','',0,f,()=>this.turn('scrapbook','replay',n));mk('span','',0,b).append(...pic(n,56));mk('b',0,name(n),b);mk('small',0,by[n].length+' of '+World.replayable(n),b)}},
// Pixie knows how everything works (faq in world.json).
help(g,box){const mk=Life.mk,c=mk('section','card pix',0,box),say=(f,t,p)=>{const r=mk('div','said',0,p);r.append(Life.mug('pixie',f));mk('p','now',t,r)};say('wink','hi bestie!! i’m Pixie, i know where everything is. what do u need? ✧',c);
for(const q of World.faq){const d=mk('details','card',0,box);d.name='faq';mk('summary',0,q.q,d);say(q.face,q.a,d);if(q.go)mk('button','on','Show me ▸',mk('div','chips',0,d),()=>q.go[0]==='closet'?Life.leave():q.go[0]==='beauty'?(Life.on=false,S.at='closet',Beauty.open()):Life.open(q.go[0],q.go.length>1?q.go.slice(1):null))}},
// The shops: clothes by section (ranges in world.json), hair, makeup and presents. Anything in wardrobe.json with `gems` is on sale here, and moves to her closet once it is hers.
shop(g,page,tab){const W=World.W,mk=Life.mk,me=W.me[g];tab=this.tabs('shop',{clothes:'Clothes',hair:'Hair salon',beauty:'Beauty shop',gifts:'Gifts',how:'Earn gems'},tab);
const c=mk('section','card purse',0,page);mk('b',0,W.gems+' 💎',c);mk('small',0,'All three girls share these.',c);Vibe.bar(page,S.fits[g],['Closet ▸',()=>Life.dress(Vibe.goal)]);const hit=i=>Vibe.goal&&World.wants(Vibe.goal.target).some(k=>i.vibes?.[k]);
const sale=Object.values(ITEM).filter(i=>i.gems&&(!i.only||i.only===g)),rack=(name,o,L)=>{const c=mk('section','card rack',0,page);mk('h3',0,name,c);mk('p',0,o.text,c);if(!L.length)return void mk('p','hint','Coming soon ✨ about '+o.gems.join(' to ')+' 💎 a piece',c);
const row=mk('div','shelf',0,c);for(const i of L){const mine=!World.locked(i.id),b=mk('button','gift'+(!mine&&W.gems<i.gems?' dear':'')+(hit(i)?' hit':''),0,row,()=>this.offer(i.id));b.append(thumb(i.id));Vibe.cues(i.id,b);mk('b',0,i.label,b);mk('span','cost',mine?'Yours ✓':i.gems+' 💎',b)}};
if(tab==='clothes')for(const k in World.ranges)rack(World.ranges[k].name,World.ranges[k],sale.filter(i=>i.line===k));
else if(tab==='hair')rack('Hair salon',World.salon,sale.filter(i=>i.cat==='Hair'));
else if(tab==='beauty')rack('Beauty shop',World.beautyshop,[]);
else if(tab==='gifts'){const row=mk('div','shelf',0,page);for(const k in World.gifts){const q=World.gifts[k],b=mk('button','gift'+(W.gems<q.price?' dear':''),0,row,()=>{if(World.buy(g,k))App.banner('In your bag: '+q.label+'. Give it in Chat, or when you’re at the same place.');else App.banner('You need '+(q.price-W.gems)+' more 💎 for that.');render()});mk('i',0,q.icon,b);mk('b',0,q.label,b);mk('small',0,q.text,b);mk('span','cost',q.price+' 💎'+(me.bag[k]?' · you have '+me.bag[k]:''),b)}
mk('p','hint','Everyone has something they love. What you’ve learned about them is the best clue.',page)}
else{const c=mk('section','card',0,page),q=World.gems;for(const[k,t]of[['daily','Do a little thing from Today (three a day)'],['alldaily','Do all three in a day'],['goal','Finish something on your story list'],['chapter','Finish a chapter'],['memory','Keep a memory'],['win','Win a style battle'],['egg','Find a Lobby secret'],['day','Start a new day']])mk('p','todo','+'+q[k]+' 💎  '+t,c)}},
// She is asked before she buys, and a piece is new in her closet afterwards.
offer(id){const i=ITEM[id],n=World.W.gems;if(!World.locked(id))return App.banner(i.label+' is in your closet.',['Wear it',()=>{Life.leave();cat=i.cat;tap(cat,id)}]);
if(n<i.gems)return App.banner(i.label+' is '+i.gems+' 💎. You need '+(i.gems-n)+' more.',['Earn gems',()=>Life.open('room',['shop','how'])]);
App.banner('Buy '+i.label+' for '+i.gems+' 💎? You have '+n+'.',['Buy it',()=>{World.own(id);render();this.offer(id)}])},
// Every chapter: the one she is in with its list, the ones behind her, and a way back to where this one began.
story(g,page){const W=World.W,mk=Life.mk,C=World.sem.chapters,me=W.me[g],ch=me.ch,next=World.step(g),c=mk('section','card',0,page),line=(q,box,now)=>{const d=me.goals[q.id]!=null,p=mk('p','todo'+(d?' done':now?' now':''),(d?'✓ ':'○ ')+q.text,box);if(!d&&!now)mk('small',0,q.hint,p)};
mk('small',0,'Chapter '+(ch+1)+' of '+C.length,c);mk('h3',0,C[ch].title,c);mk('p',0,C[ch].text,c);const M=World.musts(g),X=World.sem.goals.filter(q=>q.ch===ch&&!q.must);let first=next;
for(const q of M){const now=first&&me.goals[q.id]==null;line(q,c,now);if(now){Life.step({...first,t:'Do this next'},c,'main');first=null}}if(M.length)mk('p','hint','Finish these to start chapter '+(ch+2)+'.',c);
if(X.length){const x=mk('section','card',0,page);mk('h3',0,'If you feel like it',x);for(const q of X)line(q,x)}
const old=mk('details','card',0,page);if(ch){mk('summary',0,'✓ Finished chapters',old);for(let i=ch-1;i>=0;i--){mk('b',0,'Chapter '+(i+1)+' · '+C[i].title,old);for(const q of World.sem.goals)if(q.ch===i&&me.goals[q.id]!=null)line(q,old)}}else old.remove();
const k=Save.marked(g,ch);if(k){const z=mk('section','card',0,page),r=(mk('h3',0,'Checkpoint',z),mk('p',0,'The start of this chapter: '+Life.when(k.world.t)+'.',z),mk('div','chips',0,z));
if(this.sure==='mark'){mk('span',0,'Go back there? Everything since then is undone, for all three girls. Your outfits and looks stay.',r);mk('button',0,'Yes, go back',r,()=>{this.sure=0;const own=W.owned;S.world=k.world;S.world.owned=[...new Set([...k.world.owned,...own])];World.start(World.girls,g);World.turn(g);Life.reset();Life.open()});mk('button','on','Stay here',r,()=>{this.sure=0;render()})}
else mk('button',0,'↺ Go back to it',r,()=>{this.sure='mark';render()})}},
yearbook(g,page){const W=World.W,mk=Life.mk;const me=W.me[g],T=World.sem.traits[World.trait(g)]||World.sem.unknown,c=mk('section','card year',0,page);mk('h3',0,'Westbrook 2000 ✧ '+World.name(g),c);c.append(Life.face(g,84));mk('p','best',T.best,c);
mk('p',0,'Known as '+T.title+(me.love?' · with '+World.first(me.love):'')+(W.flags['queen@'+g]!=null?' · Snow Queen':'')+'.',c);mk('p','hint','Memories '+World.count(g,'mems')+' · Friends '+World.count(g,'pals')+' · Lobby secrets '+World.count(g,'eggs'),c);
mk('h3',0,'Signatures',page);let n=0;for(const id of World.ids){const t=!World.P[id].page&&World.sign(g,id);if(!t)continue;n++;const b=mk('section','card sig',0,page);b.append(Life.face(id,40));mk('p',0,World.fill(t,{g,who:id}),b)}
mk('p','hint',n?'What people write changes as things change between you.':'Nobody has signed it yet. People sign once they know you.',page)},
// Her diary: the story so far and what is next (story), what she wrote (entries), who she knows (people) and the clues she has picked up (secrets). All from semester.json.
diary(g,page,tab){const W=World.W,mk=Life.mk,me=W.me[g],Sm=World.sem,ch=World.chapter(g);tab=this.tabs('diary',{story:'Story',entries:'Entries',people:'People',secrets:'Secrets'},tab);
if(tab==='entries'){for(const[t,id]of[...me.diary].reverse()){const e=Sm.entries.find(e=>e.id===id);if(!e)continue;const c=mk('section','card leaf',0,page);mk('p','hint',Life.when(t),c);mk('p',0,World.fill(e.text,{g}),c)}if(!me.diary.length)mk('p','hint','Nothing written yet. Go live a little ♡',page)}
else if(tab==='story')this.story(g,page);
else if(tab==='secrets'){const C=W.clues||{},H=World.hidden;mk('p','hint',Object.keys(W.eggs).length+' of '+H.length+' Lobby secrets found. Say the word in the Lobby (PixiePage › Lobby) and see what happens.',page);
for(const e of H){const f=W.eggs[e.id]!=null;if(!f&&C[e.id]==null)continue;const c=mk('section','card'+(f?'':' leaf'),0,page);mk('h3',0,f?'✧ “'+e.hear[0]+'”':'A clue',c);mk('p',0,f?e.text:e.clue,c)}
mk('p','hint','Clues turn up when you stay a while somewhere, and when you do things with friends.',page)}
else{for(const n of World.ids){const r=W.rel[g][n],p=World.P[n];if(p.page||r.f<1)continue;const c=mk('section','card',0,page),k=r.know.filter(x=>World.interests[x]).map(x=>World.interests[x]),t=r.know.filter(x=>x[0]==='~').map(x=>World.first(x.slice(1)));
mk('h3',0,p.name,c);mk('p',0,World.stageNames[World.stage(g,n)]+Life.feel(r),c);Life.bar(g,n,c);if(k.length)mk('p',0,'I asked about: '+k.join(', ')+'.',c);if(t.length)mk('p',0,'Told me about: '+t.join(', ')+'.',c)}
if(!page.childNodes.length)mk('p',0,'Dear diary… I haven’t really met anyone yet. Time to go online ♡',page)}}};
