// Her life outside the closet: PixiePage, PixieChat, the calendar and going out (places and the scenes that happen there). Screen only; the rules are in world.js.
// The closet panel shows its tabs (tabs in world.json). Buttons go in #items, anything to read goes in #page.
// view = what the open tab shows, like ['who', 'dex'], ['post', 12] or ['chat', 'dex'].
const Life={on:true,tab:'room',view:null,all:true,pick:null,re:null,was:'',shots:new Map(),line:Promise.resolve(),FULL:[222,40,580,1560],FACE:[376,60,270,270],
mk(tag,cls,text,parent,f){const e=App.make(tag,text||'',parent,f);if(cls)e.className=cls;return e},
open(tab='room',view=null){Beauty.on=false;this.on=true;S.at='home';this.tab=tab;this.view=view;this.pick=this.re=this.told=null;if(tab==='room')World.W.me[who].at=null;resize(tab==='room'&&!view?'mid':'up');render()},
// From the closet or the vanity, back to whatever she was doing.
back(){Beauty.on=false;this.on=true;S.at='home';resize(this.tab==='room'&&!this.view?'mid':'up');render()},
reset(){this.tab='room';this.view=this.prep=this.pick=this.re=this.cm=this.told=null},
// Back to the closet; when she is dressing for something, it opens on what suits that.
leave(o='',k='event'){this.on=false;S.at='closet';Vibe.only(k,o);if(o&&!CATS[cat])cat='Tops';resize('mid');render()},
go(n){n.new=0;const[k,a]=n.go||['web'];if(k==='room')return this.open('room',n.go.slice(1));if(k==='out'){World.go(who,a);return this.open('out')}this.open(k==='chat'||k==='cal'?k:'web',k==='chat'||k==='post'||k==='who'?[k,a]:a?[a]:null)},
when(t){const d=World.date(t);return d.text+' · '+d.slot},
feel(r){return(r.w>=40?' · warm':'')+(r.a>=40?' · sparks ♡':'')+(r.t>=40?' · trusts me':'')+(r.p>=30?' · respects me':'')+(r.u>=30?' · unfinished business':'')+(r.r>=30?' · rivals':'')},
// The like bar and the smaller feelings under it.
bar(g,n,box){const r=World.W.rel[g][n],l=World.like(g,n),mk=this.mk,m=mk('div','meter',0,box),i=mk('i',l<0?'no':'',0,m),dots=(t,v)=>{const k=Math.round(Math.min(100,v||0)/20);return t+' '+'●'.repeat(k)+'○'.repeat(5-k)};
i.style.left=(l<0?50+l/2:50)+'%';i.style.width=Math.abs(l)/2+'%';m.setAttribute('role','img');m.setAttribute('aria-label','Like bar: '+l);
mk('p','hint',World.first(n)+' '+World.likeNames.find(q=>l<=q[0])[1]+' ('+(l>0?'+':'')+l+')',box);mk('p','hint',[dots('Trust',r.t),...World.P[n].romance?[dots('Sparks',r.a)]:[],dots('Respect',r.p),dots('Tension',Math.max(r.u||0,r.r||0))].join('   '),box)},
// The whole of her, head to toe; a gown gets a wider picture (wide in wardrobe.json).
frame(fit,v=this.FULL){return Object.values(fit||{}).some(i=>ITEM[i]?.wide)?[82,0,860,1600]:v},
// ---- pictures. A girl's photo is drawn from her outfit by the game's own renderer, one at a time, and kept small.
// People without a character model yet get a placeholder; give them "doll" in people.json and they are drawn the same way.
snap(c,n,fit,view){const k=n+JSON.stringify(fit)+view[0]+c.width,put=s=>{c.height=s.height;c.getContext('2d').drawImage(s,0,0)},hit=this.shots.get(k);if(hit)return put(hit);
return this.line=this.line.then(async()=>{if(!c.isConnected)return;const h=this.shots.get(k);if(h)return put(h);await photo(c,n,fit,view);
const s=document.createElement('canvas');s.width=c.width;s.height=c.height;s.getContext('2d').drawImage(c,0,0);this.shots.set(k,s);if(this.shots.size>40)this.shots.delete(this.shots.keys().next().value)}).catch(()=>{})},
face(id,px=40){const s=document.createElement('span'),p=World.P[id],look=World.W.npc[id]?.look||p?.look,doll=DOLLS[id]?id:DOLLS[p?.doll]&&p.doll;s.className='ava'+(id===who||World.W.on.includes(id)?' here':'');s.style.width=s.style.height=px+'px';
if(doll){const c=document.createElement('canvas');c.width=px*2;s.append(c);this.snap(c,doll,World.W.me[id]?.pic||p?.look||{},this.FACE)}
else if(p.photo){const im=document.createElement('img');im.src='people/'+id+'/'+p.photo+'.webp';im.alt='';s.append(im)}
else if(look){const k=document.createElement('span');k.className='kit';for(const f of['face'+look.face,'hair'+look.hair]){const im=document.createElement('img');im.src='kit/'+look.kit+'/'+f+'.webp';im.alt='';k.append(im)}s.append(k)}
else{s.style.background='linear-gradient(135deg,'+p.color+')';s.style.fontSize=px*.42+'px';s.textContent=p.name[0];s.title='Photo coming soon'}return s},
// A copy of an item's closet picture, for outfits laid out flat.
lay(id){const c=document.createElement('canvas'),s=SPR['thumb-'+id],f=s?.frame;if(!s)return c;c.width=f.width;c.height=f.height;sheet(s.atlas).then(i=>c.getContext('2d').drawImage(i,f.x,f.y,f.width,f.height,0,0,f.width,f.height),()=>0);return c},
// ---- the screen
render(pg){if(World.alt&&!(World.alt.scene&&this.tab==='out'))World.alt=null;const W=World.W,g=who;if(!W.scene&&World.closed(g,W.me[g].at))W.me[g].at=null;if(!W.scene){World.journal(g);if(W.me[g].turned)this.turnPage(g)}   // the party is over: she is home
const d=World.date(),st=$('stage'),page=$('page'),sc=W.scene,at=sc&&this.tab==='out'?sc.place:World.room(g),sp=World.spots[at];document.body.classList.remove('vanity');st.classList.remove('mirror');if(!sc||this.tab!=='out'){st.classList.remove('pair','crowd');$('cast')?.remove()}$('doll').style.transform='';
st.dataset.when=(sp?sp.name+' · ':'')+d.mark+' '+d.text+' · '+d.slot;if(sp)st.style.background=this.scenery(at);
// A scene that matters takes the whole screen (film). Reading tabs on a phone get the room instead of her picture (read in style.css).
this.gain();
const cine=!!sc&&this.tab==='out'&&World.scenes[sc.id].kind!=='generic';document.body.classList.toggle('cine',cine);document.body.classList.toggle('read',!cine&&['web','chat','cal'].includes(this.tab));
if(cine){this.cast(sc);this.film(sc);return'life-film'}
if(W.newmem){const m=World.mems[W.newmem];delete W.newmem;if(m)App.banner('✧ Memory kept: '+m.title,['Scrapbook',()=>this.open('room',['scrapbook'])])}
// In a scene the stage belongs to the people in it; otherwise the clock is there.
if(sc&&this.tab==='out')this.cast(sc);else el('acts','Pass time ▸',()=>{World.pass(g);if(!World.slot){App.banner('Good morning ☀ '+World.date().text);return this.open()}render()}).title='Move to the next part of the day';
$('cats').style.setProperty('--n',Object.keys(World.tabs).length);
for(const t in World.tabs){const[label,pic]=World.tabs[t],b=el('cats',label,()=>this.open(t),t===this.tab);b.prepend(icon(pic));b.setAttribute('aria-pressed',t===this.tab);
if(t==='web'&&World.unread(g,false)+W.me[g].reqs.length||t==='chat'&&(World.unread(g,true)||Object.values(W.chats[g]).some(c=>c.conv))||t==='out'&&(sc||W.cal.some(e=>e.g===g&&e.scene&&e.state==='yes'&&e.t===W.t)))b.classList.add('new')}
const key=this.tab+(this.view||[]).join()+(sc?sc.at+sc.i:'');this[this.tab](g,page);if(!sc&&!this.prep&&(this.tab!=='room'||this.view)&&page.childNodes.length){const a=World.agenda(g).find(a=>a.plan);if(a){const s=this.step(a,page,'next');page.prepend(s)}}
if(page.childNodes.length){page.hidden=false;$('items').hidden=true;page.scrollTop=this.down||this.tab==='chat'&&this.view?page.scrollHeight:key===this.was?pg:0}this.down=false;this.was=key;return'life-'+key},
room(g,page){Home.show(g,page,this.view||[])},
// The end of a chapter: what she did, what comes next, and a checkpoint she can come back to (Save.mark).
turnPage(g){if($('turned'))return;const W=World.W,ch=W.me[g].turned,C=World.sem.chapters,mk=this.mk,o=mk('div',0,0,document.body),c=mk('section','card',0,o);o.id='turned';mk('small',0,'Chapter '+ch+' complete ✧ +'+World.gems.chapter+' 💎',c);mk('h3',0,C[ch-1].title,c);
for(const q of World.musts(g,ch-1))mk('p','todo done','✓ '+q.text,c);mk('hr',0,0,c);mk('small',0,ch<C.length-1?'Next':'The rest is yours',c);mk('h3',0,'Chapter '+(ch+1)+' · '+C[ch].title,c);mk('p',0,C[ch].text,c);
mk('button','on','Start chapter '+(ch+1)+' ▸',c,()=>{delete W.me[g].turned;o.remove();Save.mark(S,g);this.open()}).focus()},
// One step from her agenda, as a button: who or what it is about, what to do, and where. Tapping it takes her straight there.
step(a,box,cls=''){const mk=this.mk,b=mk('button','step '+cls+(a.hot?' hot':''),0,box,()=>this.take(a));if(a.who)b.append(this.face(a.who,38));else mk('i',0,a.hot||a.lead?'✧':a.gem?'○':a.sleep?'☾':a.wait?'☁':'✉',b);const t=mk('span','t',0,b);mk('b',0,a.t,t);mk('small',0,a.s,t);mk('span','cost',a.skip?'Skip to it ▸':a.ask?'Ask ▸':a.dress?'Get dressed ▸':a.wait?'Pass time ▸':a.at>World.slot?'Wait ▸':a.lead&&(a.lead.next||a.lead.slot>World.slot)?'Wait ▸':'Go ▸',b);return b},
take(a){const g=who;this.told=null;if(a.dress)return World.level(S.fits[g],{event:World.gloss.dress})?this.open('web',['feed']):this.dress(this.glossGoal());if(a.skip){World.skip(g,a.skip);return this.open()}if(a.plan){if(a.plan.scene)return this.ready(a.plan);World.join(g,a.plan);return this.open('chat',['chat',a.plan.who])}
if(a.play){for(const t=World.day*4+(a.at||0);World.W.t<t;)World.pass(g);return this.ready({play:a.play,title:a.t,place:'home',slot:World.slot})}if(a.lead)return this.ready(a.lead);if(a.sleep)return this.sleep(g);if(a.wait){World.pass(g);return render()}const[k,...v]=a.go;this.open(k,v.length?v:null)},
sleep(g){Vibe.aim();World.W.me[g].at=null;World.sleep(g);App.banner('Good morning ☀ '+World.date().text);this.open()},
// ---- PixieChat: the buddy list, then one conversation
chat(g,page){const W=World.W,me=W.me[g],mk=this.mk,id=this.view?.[1];if(id)return this.thread(g,id,page);
const top=mk('div','site',0,page),fresh=n=>W.chats[g][n].conv||W.notes.some(x=>x.new&&x.g===g&&x.go?.[0]==='chat'&&x.go[1]===n),L=[...World.ids,...World.girls].filter(n=>n!==g&&!World.P[n]?.page&&(DOLLS[n]?W.chats[g][n].log.length:me.friends.includes(n)||W.chats[g][n].log.length)).sort((a,b)=>!!fresh(b)-!!fresh(a)||W.on.includes(b)-W.on.includes(a));
mk('b',0,World.site.chat,top);mk('small',0,'my buddy list',top);
for(const n of L){const b=mk('button','line'+(fresh(n)?' on':''),0,page,()=>this.open('chat',['chat',n])),t=(b.append(this.face(n,44)),mk('span','t',0,b));mk('b',0,World.name(n),t);mk('small',0,DOLLS[n]?'♡ bestie':W.on.includes(n)?'● online':'☾ '+World.away(n),t);if(fresh(n))mk('small',0,'✉ new message',t)}
if(!L.length)mk('p',0,'No buddies yet. Add friends on PixiePage ♡',page)},
thread(g,n,page){const W=World.W,mk=this.mk,c=W.chats[g][n],on=W.on.includes(n),hd=mk('div','top',0,page),t=(hd.append(this.face(n,44)),mk('div','t',0,hd)),log=mk('div','log',0,page);el('kinds','‹ Buddies',()=>this.open('chat'));
for(const x of W.notes)if(x.g===g&&x.go?.[0]==='chat'&&x.go[1]===n)x.new=0;
const pal=!!DOLLS[n];mk('button','name',World.name(n),t,()=>this.open('web',['who',n]));if(!pal){mk('small',0,on?'● online':'☾ away: “'+World.away(n)+'”',t);
const md=World.P[n].moods?.[W.npc[n].mood]?.text;if(md&&World.stage(g,n)>1)mk('small',0,World.first(n)+' '+md,t);if(World.P[n].feels)this.bar(g,n,page);if(!World.P[n].page)this.facts(g,n,page);
}let day=-1;for(const m of c.log){if((m.t/4|0)!==day){day=m.t/4|0;mk('div','day',World.date(m.t).text,log)}if(m.note)mk('div','day news',m.text,log);else mk('div','say'+(m.by===g?' me':'')+(m.auto?' auto':''),(m.auto?'☾ away: ':'')+m.text,log)}if(!c.log.length)mk('div','day','No messages yet.',log);
const plan=World.plan(g,n),r=mk('div','answers',0,page);if(plan)return void mk('button','on',plan.scene?'It’s time. Go to '+World.spots[plan.place].name+' ✧':'Join: '+plan.title+' ✧',r,()=>{if(plan.scene)return this.ready(plan);World.join(g,plan);render()});
const next=W.cal.find(e=>e.g===g&&e.who===n&&e.state==='yes'&&e.t>W.t);if(next)mk('p','tell','✧ Plan: '+next.title+' · '+this.when(next.t)+'. It’s in your Calendar. Pass time until then and a button to go shows up right here.',page);
if(c.conv){for(const o of World.choices(g,n))mk('button',o.if?.know?'knew':0,o.text,r,()=>{World.choose(g,n,o);render()});return}
if(n==='pixie')mk('button','on','Ask Pixie how something works ✧',mk('div','chips',0,page),()=>this.open('room',['help']));if(pal)return void mk('p','hint','She’ll text when something happens. Or find her in the living room: check Today in My place.',page);if(!W.me[g].friends.includes(n))return void mk('p','hint','Add '+World.first(n)+' as a friend to message them.',page);
const T=World.topics(g,n),open=this.pick&&T.find(t=>t[0]===this.pick);r.className='chips';
if(open){mk('button',0,'‹',r,()=>{this.pick=null;render()}).setAttribute('aria-label','Back');for(const[a,label]of open[2])mk('button',0,label,r,()=>{this.pick=null;World.speak(g,n,open[0],a);render()})}
else for(const[k,label,args,done]of T)mk('button',0,label,r,()=>{if(args)this.pick=k;else World.speak(g,n,k);render()}).disabled=done;
const ask=T.find(t=>t[0]==='ask'),left=ask?.[2].some(i=>i[1][0]!=='✓');if(ask?.[3]&&left&&!open){const c=mk('div','card wait',0,page);mk('p',0,W.chats[g][n].wait.some(q=>q[0]==='ask')?World.first(n)+' will answer when they’re back online.':'That’s enough questions for one '+World.calendar.slots[World.slot].toLowerCase()+'. Let some time go by, then ask '+World.first(n)+' something else.',c);mk('button','on','Pass time ▸',mk('div','chips',0,c),()=>{World.pass(g);render()})}
if(open&&open[0]==='gossip'&&open[2].some(i=>i[1][0]==='✎'))mk('p','hint','✎ = '+World.first(n)+' knows something you don’t. They only tell you once they trust you a little.',page);
mk('p','hint',T.every(t=>t[3])?'You’ve talked about everything today. Tomorrow’s another day ♡':on?(T.some(t=>t[0]==='meet')?'Hang out online starts right now. Meet up makes a plan for later, somewhere on campus.':''):World.first(n)+' is away and will answer when they’re back online.',page)},
// Her notes on one person: everything she has learned, how she found out, and how much there is still to know.
facts(g,n,box,open){const mk=this.mk,K=World.known_(g,n),all=World.P[n].interests.length;if(!all)return;const d=mk('details','facts',0,box),key=n;d.open=open||this.noted===key;d.ontoggle=()=>{if(!open)this.noted=d.open?key:this.noted===key?'':this.noted};
const s=mk('summary',0,'✎ What I know about '+World.first(n)+' ',d);mk('b',0,'●'.repeat(K.length)+'○'.repeat(all-K.length),s);
for(const k of K){const p=mk('p',0,0,d);mk('b',0,k.t,p);mk('small',0,'“'+k.says+'”',p);mk('small','hint',k.from,p)}
if(K.length<all)mk('p','hint',World.shown(g,n).some(i=>!World.W.rel[g][n].know.includes(i.id))?(K.length?'Still '+(all-K.length)+' to find out. ':'Nothing yet! ')+'Ask in Chat, talk in person, do things together, or get their friends to gossip.':'That’s all '+World.first(n)+' tells just anybody. The other '+(all-K.length)+' come out once you’re closer, or when a friend slips up.',d)},
// ---- replays (World.replay): she comes back to the page she picked it from.
async replay(id,from){const k=World.moment(who,id),then=Save.have.has(k)?await Save.moment(k):null;this.from=from;World.replay(who,id,then);this.open('out')},
// The end of a scene she went back to: on from here, or back to her own story. Nothing is changed until she says so.
ended(w){World.alt=null;const g=who,mk=this.mk,o=mk('div',0,0,document.body),c=mk('section','card',0,o),day=World.date(w.t),shut=f=>()=>{o.remove();f()};o.id='turned';mk('small',0,'End of scene ✧',c);mk('h3',0,'Keep this version?',c);
mk('p',0,'Your story can go on from right here: '+day.text+', '+day.slot.toLowerCase()+'. Whatever came after it happens again, your way, for all three girls. Your outfits, looks and shop clothes stay.',c);
mk('button','on','Continue from here ▸',c,shut(()=>{const old=S.world;Save.keep('undo',{world:old});S.undo=this.when(old.t);World.rejoin(w,g);this.open()})).focus();mk('button',0,'Back to where I was',c,shut(()=>this.open('room',this.from||['scrapbook','replay'])))},
// On with the scene: her answer, or the next line. Leaving one waits for her, except a replay, which just ends.
next(o){const sc=World.W.scene,w=World.alt;o?World.choice(o):World.tap();if(w&&!w.scene)return this.ended(w);sc.re&&World.W.scene!==sc?this.open('room',this.from||['scrapbook','replay']):!World.W.scene&&sc.place==='home'?this.open():this.nextLine()},
quit(){this.shot='';if(World.alt){World.alt=null;return this.open('room',this.from||['scrapbook','replay'])}if(World.W.scene.re){World.finish();return this.open('room',this.from||['scrapbook','replay'])}this.open()},
// A place's picture (or its painted stand-in until there is art), dimmed in the evening if it was painted in daylight.
scenery(s){const p=World.spots[s],d=p.dark?.[World.slot]||0,c=`rgb(38 22 78/${d})`;return(d?`linear-gradient(${c},${c}),`:'')+(p.art?`url(places/${p.art===true?s:p.art}.webp) ${p.pos||'50%'}/cover,`:'')+p.bg},
// ---- going out: the map, then a place (who is there, what to do), then a scene
// ---- getting ready. Before anything she walks into (a plan from her calendar, or a lead: someone with something to say somewhere), she sees what the place and the person like,
// how her outfit does (stars), and can change or shop with that in view (Vibe.aim). prep = the plan or lead she is getting ready for; it lapses when time moves on (since) or she switches girls.
ready(e){this.prep=e;this.since=World.W.t;this.open('out')},
dress(goal){const t=goal.target;Vibe.aim(goal);this.leave(t.vibe||t.event,t.vibe?'vibe':'event')},
stars(fit,t,box){const n=World.level(fit,t),p=this.mk('p','stars',0,box);this.mk('b',0,Vibe.stars(n),p);p.append(' '+Vibe.tip(fit,t));return n},
wear(g,s,box,n,dress){const mk=this.mk,T=n&&World.P[n].taste||{},line=(t,K)=>{if(!K.length)return;const f=mk('p','field',0,box);mk('b',0,t,f);for(const k of K)Vibe.chip(k,f)};
line('The look here',dress?World.occasions[dress]:World.code(s));if(n)line(World.first(n)+' likes',Object.keys(T).filter(k=>T[k]>=1.2));
const o=dress||World.spots[s].wear,goal=o&&{title:dress?World.occasionNames[dress].toLowerCase():World.spots[s].name,target:{event:o},back:()=>this.open('out')};if(o)this.stars(S.fits[g],goal.target,box);
const r=mk('div','chips',0,box),f=S.books[g].find(f=>f.for===o)||o&&World.preset(g,o);if(f)mk('button','on','Wear '+(f.name?'“'+f.name+'”':'my '+World.occasionNames[f.for]+' look'),r,()=>{dress(f)});
mk('button',0,'Change outfit',r,()=>goal?this.dress(goal):this.leave());if(goal)mk('button',0,'Shop for it 💎',r,()=>{Vibe.aim(goal);this.open('room',['shop'])})},
out(g,page){const W=World.W,me=W.me[g],mk=this.mk,s=me.at,sp=World.spots[s];if(W.scene)return this.scene(g,page);
const e=this.prep,lead=e&&!e.scene;if(e&&this.since===W.t&&(lead||W.cal.includes(e))){const c=mk('section','card',0,page),q=World.scenes[e.id||e.play],need=q?.strict&&World.level(S.fits[g],{event:q.dress})<2,hid=lead&&!e.play&&(q?.any||World.P[e.who]?.secret?.includes(e.place))&&!q?.dress,done=()=>{this.prep=null;Vibe.aim()};
mk('h3',0,'Getting ready ✧',c);mk('p',0,(lead&&!e.play?hid?'Something’s happening':q?(q.dress?q.title:World.first(e.who)+' has something to say'):'Time with '+World.first(e.who):e.title)+' · '+World.spots[e.place].name+(lead&&(e.next||e.slot>World.slot)?' · '+(e.next?'tomorrow, ':'')+World.calendar.slots[e.slot].toLowerCase():''),c);this.wear(g,e.place,c,hid?0:e.who,q?.dress);if(need)mk('p','tell','This one’s a dress-up night. Put on something '+World.occasionNames[q.dress].toLowerCase()+' first ♡',c);
const r=mk('div','answers',0,page);mk('button','on','I’m ready ▸',r,()=>{done();e.play?World.play(g,e.play):lead?World.follow(g,e):World.arrive(g,e);render()}).disabled=!!need;return void mk('button',0,'Not yet',r,()=>{done();render()})}this.prep=null;
if(sp&&sp.open&&!sp.open[World.slot]){me.at=null;App.banner(sp.name+' is closed for the night. You head home.');return render()}
if(!sp){const now=World.leads(g).filter(l=>l.slot===World.slot),r=mk('div','chips',0,page);mk('span','slot','You’re in '+World.wearing(g),r);mk('button',0,'Change outfit',r,()=>this.leave());mk('span','hint','★ = how your outfit suits each place',r);for(const a of World.areas){const c=mk('section','card',0,page),soon=a.spots.filter(id=>World.spots[id].soon);mk('h3',0,a.name,c);mk('p',0,a.about,c);
for(const id of a.spots){const p=World.spots[id],later=World.early(g,id);if(p.soon||World.closed(g,id)&&!later&&!World.today(g,id).length)continue;if(later){const b=mk('button','line',0,c),t=(mk('span','spot',0,b).style.background=this.scenery(id),mk('span','t',0,b));b.disabled=true;mk('b',0,p.name,t);mk('small',0,'🔒 Opens in chapter '+(World.gate[id]+1),t);continue}const shut=p.open&&!p.open[World.slot],due=World.today(g,id).length,new_=!shut&&now.find(l=>l.place===id),b=mk('button','line'+(due?' on':''),0,c,()=>{World.closed(g,id)?this.ready(World.today(g,id)[0]):new_?this.ready(new_):(World.go(g,id),render())}),t=(p.art&&(mk('span','spot',0,b).style.background=this.scenery(id)),mk('span','t',0,b));b.disabled=!!p.soon||shut;const see=World.there(id).filter(n=>!World.P[n].secret?.includes(id)&&World.P[n].at);mk('b',0,(due||new_?'✧ ':'')+p.name,t);mk('small',0,shut?'closed right now':new_?(World.P[new_.who].secret?.includes(id)||World.scenes[new_.id].any?'Something’s happening here':World.first(new_.who)+' has something to say'):p.about,t);if(!shut&&p.wear){const s=mk('small','look',Vibe.stars(World.level(S.fits[g],{event:p.wear}))+' ',t);for(const k of World.code(id))Vibe.chip(k,s)}if(!shut&&see.length){const r=mk('span','whos',0,t);for(const n of see)r.append(this.face(n,30))}if(new_)b.classList.add('fresh')}
if(soon.length){const d=mk('details',0,0,c);mk('summary',0,'Coming soon ✨ ('+soon.length+')',d);mk('p','hint',soon.map(id=>World.spots[id].name).join(' · '),d)}}return}
el('kinds','‹ Map',()=>{World.go(g,null);this.told=null;render()});el('kinds','Go home',()=>this.open());
const at=World.room(g),R=World.spots[at],go=r=>{me.room=r;this.told=this.drink=null;render()};
if(sp.rooms)for(const r of[s,...sp.rooms])el('kinds',World.spots[r].tab,()=>go(r),r===at||R.door===r);
const c=mk('section','card',0,page),here=World.around(s,at);mk('h3',0,R.name,c);mk('p',0,R.about,c);this.wear(g,at,c);if(this.told)mk('p','tell',this.told,c);
for(const e of World.today(g,s))mk('button','on','✧ '+e.title,mk('div','answers',0,c),()=>this.ready(e));
for(const e of W.cal)if(e.g===g&&e.scene&&e.state==='yes'&&e.t===W.t&&e.place!==s)mk('button','on','✧ It’s time: '+e.title+'. Go there ▸',mk('div','answers',0,c),()=>{World.closed(g,e.place)?this.ready(e):(World.go(g,e.place),render())});
if(R.to)return void mk('button','on','Walk up to the rope ▸',mk('div','answers',0,page),()=>{this.told=World.knock(g,at);render()});
if(R.menu)this.serve(g,s,R,page);const else_=World.there(s).filter(n=>!here.includes(n));
if(here.length)mk('p','field',0,c).append(mk('b',0,'Here right now'));else mk('p','hint',else_.length?World.first(else_[0])+' is here tonight, in the '+World.spots[sp.seats[else_[0]]].name.replace('The ','')+'.':'Nobody you know is here right now. People come and go through the day.',c);
// A ✧ means they have something new to say here; otherwise it is small talk, once each part of the day.
for(const n of here){const r=W.rel[g][n],done=r.said.irl===W.t,new_=!done&&World.open(g,s,'talk',n).length,b=mk('button','line'+(new_?' on':''),0,c,()=>{World.talk(g,n);render()}),t=(b.append(this.face(n,44)),mk('span','t',0,b));b.disabled=done;
mk('b',0,(new_?'✧ ':'')+'Talk to '+World.first(n),t);mk('small',0,done?'You two just talked. Give it a while.':World.P[n].role,t)}
const row=mk('div','chips',0,page);if(sp.with)for(const n of here){const r=W.rel[g][n];{if(this.giving===n){for(const[k,c]of Object.entries(W.me[g].bag))if(c>0&&World.gifts[k])mk('button','on',World.gifts[k].icon+' '+World.gifts[k].label,row,()=>{W.me[g].bag[k]--;this.giving=null;this.told='You give '+World.first(n)+' the '+World.gifts[k].label.toLowerCase()+'. “'+World.give(g,n,k)+'”';render()});mk('button',0,'Never mind',row,()=>{this.giving=null;render()})}
else if(Object.values(W.me[g].bag).some(c=>c>0))mk('button',0,'🎁 Give '+World.first(n)+' a gift',row,()=>{this.giving=n;render()})}
if(World.stage(g,n)&&World.like(g,n)>=0&&r.said.hang!==W.t)mk('button','on',sp.with.label+' with '+World.first(n),row,()=>{this.told=World.hang(g,n,s);render()})}
mk('button',row.childNodes.length?'':'on',(R.do||sp.do).label,row,()=>{this.told=World.linger(g,s,at);render()});mk('p','hint','Staying a while passes the time.',page)},
// The bar: pick a drink, then who it is for.
serve(g,s,R,page){const W=World.W,mk=this.mk,c=mk('section','card',0,page),d=R.menu.find(d=>d.id===this.drink);mk('h3',0,'Order a drink',c);if(W.me[g].sip===W.t)return void mk('p','hint','You’ve got a drink. Come back in a while.',c);
const give=n=>{this.drink=null;this.told=World.order(g,d,n);render()},r=mk('div','menu',0,c);
if(d){mk('p',0,d.icon+' '+d.label+'. Who’s it for?',r);mk('button','on','Me',r,()=>give());for(const n of World.there(s))mk('button',0,'Send it to '+World.first(n),r,()=>give(n));return void mk('button',0,'Something else',r,()=>{this.drink=null;render()})}
for(const d of R.menu)mk('button',W.gems<d.price?'dear':'',d.icon+' '+d.label+' · '+(d.price?d.price+' 💎':'free')+(d.zero?' · zero proof':''),r,()=>{W.gems<d.price?App.banner('You need '+(d.price-W.gems)+' more 💎 for that.'):this.drink=d.id;render()})},
// The people in the scene stand beside her; whoever is speaking is lit and in front. Someone without a full-body picture (body in people.json) shows as a round portrait.
// They stay on the stage from line to line: only who comes, goes or moves over is touched. Nobody walks in before their picture is ready.
cast(sc){const st=$('stage'),old=$('cast'),c=old||this.mk('div',0,0,st),by=sc.lines[sc.i]?.[0],B=n=>World.body(n,sc.place),tall=sc.cast.filter(n=>B(n)||DOLLS[n]),had=new Map([...c.children].filter(f=>f.dataset.n).map(f=>[f.dataset.n,f])),
size=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.bottom,h:e.id==='doll'?Math.min(r.height,r.width*1606/1024):r.height}},from=old&&!calm()?[$('doll'),...had.values()].map(e=>[e,size(e)]):[];
c.id='cast';st.classList.toggle('pair',tall.length>0);st.classList.toggle('crowd',tall.length>1);
for(const n of sc.cast){const fit=!B(n)&&DOLLS[n]&&World.outfit(n,sc.place),pic=B(n)||JSON.stringify(fit||'');let f=had.get(n);if(f?.dataset.pic!==pic)f=null;else had.delete(n);
if(!f){let ready;f=this.mk('figure','soon',0,c);f.dataset.n=n;f.dataset.pic=pic;if(B(n)){const im=this.mk('img',0,0,f);im.src='people/'+n+'/'+pic+'.webp';im.alt=World.first(n);ready=im.decode()}
else if(fit){const cv=this.mk('canvas',0,0,f);cv.width=420;const v=this.frame(fit);f.style.aspectRatio=v[2]+'/'+v[3];ready=this.snap(cv,n,fit,v)}else f.append(this.face(n,84));
this.mk('figcaption',0,World.first(n),f);const show=()=>f.classList.replace('soon','in');Promise.resolve(ready).then(show,show)}
f.classList.toggle('on',n===by);f.classList.toggle('off',!!by&&n!==by);if(tall.includes(n)){f.classList.add('tall');f.style.setProperty('--k',World.P[n]?.tall||(DOLLS[n]?.92:1));f.style.setProperty('--i',tall.indexOf(n));f.style.setProperty('--of',tall.length)}}
for(const f of had.values()){delete f.dataset.n;if(calm())f.remove();else f.animate({opacity:0},{duration:240,easing:'ease-out',fill:'forwards'}).onfinish=()=>f.remove()}
for(const[e,a]of from){if(e.id!=='doll'&&!e.dataset.n)continue;this.going.get(e)?.cancel();const z=size(e),dx=a.x-z.x,dy=a.y-z.y,k=a.h/z.h;if(Math.abs(dx)+Math.abs(dy)>4)this.going.set(e,e.animate([{transform:`translate(${dx}px,${dy}px) scale(${k})`},{transform:'none'}],{duration:480,easing:'cubic-bezier(.22,.8,.3,1)',composite:'add'}))}},
going:new WeakMap,
// Everyone who turns up later in a scene is fetched when it starts.
warm(sc){const q=World.scenes[sc.id],put=(n,s)=>{if(!World.P[n])return;const b=World.body(n,s);for(const u of[b,World.P[n].faces&&'faces'])if(u)Object.assign(new Image,{src:'people/'+n+'/'+u+'.webp'})};let s=sc.place;for(const n of q.cast)put(n,s);for(const d of Object.values(q.nodes)){s=d.place||s;for(const n of d.cast||[])put(n,s)}},
// The next line of a scene that fills the screen: only the scene is drawn again, not the whole game behind it.
nextLine(){const sc=World.W.scene;if(!sc||!$('film')||!document.body.classList.contains('cine'))return render();Save.write(S);this.gain();$('film').remove();$('stage').style.background=this.scenery(sc.place);this.cast(sc);this.film(sc)},
// Through the rest of a scene another girl already played: the first answer each time.
skim(){for(let k=0;World.W.scene&&k<400;k++){const o=World.options();o.length?World.choice(o[0]):World.tap()}this.shot='';render()},
// What just came in, on a pill that floats up.
gain(){const W=World.W;if(W.learned){const[n,i]=W.learned.pop(),e=(document.querySelector('.gain.news')?.remove(),this.mk('button','gain news',World.news(n,i),document.body,()=>{e.remove();if(!W.scene)this.open('room',['diary','people'])}));delete W.learned;setTimeout(()=>e.remove(),4200)}if(!W.gained&&!W.grew)return;const t=[W.gained&&'+'+W.gained+' 💎',W.grew&&(W.grew>0?'+':'')+W.grew+' followers'].filter(Boolean).join(' · ');delete W.gained;delete W.grew;document.querySelector('.gain:not(.news)')?.remove();const e=this.mk('div','gain',t,document.body);setTimeout(()=>e.remove(),2200)},
// ---- a scene that matters, full screen: the place, the people, one line at a time in a box, then her choices. ✕ leaves it for later; it waits under Go out.
film(sc){const mk=this.mk,q=World.scenes[sc.id],O=World.options(),f=mk('div',0,0,$('stage')),l=sc.lines[sc.i],key=sc.id+sc.place;f.id='film';
if(this.shot!==key){if(sc.at===q.start&&!sc.i)this.warm(sc);this.shot=key;mk('div','veil',0,f)}
if(sc.at===q.start&&!sc.i&&q.title){const p=mk('div','plate',0,f);mk('b',0,(sc.re||World.alt?'↺ ':'')+q.title,p);mk('small',0,World.spots[sc.place]?.name||'',p)}
mk('button','later','✕',f,e=>{e.stopPropagation();this.quit()}).setAttribute('aria-label',sc.re||World.alt?'Stop the replay':'Leave for now. The scene waits for you.');
if(!sc.re&&!World.alt&&sc.echo)mk('button','later skip','Skip ▸▸',f,e=>{e.stopPropagation();this.skim()}).title='Another girl has already played this one';
const t=mk('div','talk',0,f);
const face=l&&l[0]&&this.mug(l[0],l[3]);if(face){face.classList.add('bust');if(this.by!==l[0])face.classList.add('pop');t.append(face)}this.by=l&&l[0];t.classList.toggle('asking',O.length>0);const box=mk('div','box',0,t);const w=mk('div','w',0,box);if(sc.said&&!sc.i)mk('p','old','You: '+sc.said,w);
if(l){if(l[0]){const h=mk('p','by',0,w);mk('b',0,World.first(l[0]),h);if(l[2])mk('i',0,' '+l[2],h)}mk('p',l[0]?'now':'now tell',l[1],w)}
if(O.length){const r=mk('div','opts',0,t);for(const o of O)mk('button',o.if?.know?'knew':0,o.text,r,e=>{e.stopPropagation();this.next(o)})}else{mk('span','go','▸',box);f.onclick=()=>this.next()}},
// Their portrait for this line, cut out of its background (faces in people.json; made by bust_art.py). In a scene that matters it stands on top of the words.
mug(n,face){const F=World.P[n]?.faces;if(!F)return null;const i=Math.max(0,F.list.indexOf(face)),c=F.across,r=Math.ceil(F.list.length/c),e=document.createElement('span');e.className='mug';e.style.background=`url(people/${n}/faces.webp) ${i%c/(c-1)*100}% ${(i/c|0)/(r-1||1)*100}%/${c*100}% ${r*100}%`;return e},
// One line at a time, with the two before it still in sight; at the end of a node, her choices.
scene(g,page){const sc=World.W.scene,mk=this.mk,O=World.options(),box=mk('section','card vn',0,page),next=()=>this.next();if(size==='up')resize('mid');
if(sc.said&&!sc.i)mk('p','old','You: '+sc.said,box);for(const l of sc.lines.slice(Math.max(0,sc.i-2),sc.i))mk('p','old',(l[0]?World.first(l[0])+': ':'')+l[1],box);
const l=sc.lines[sc.i];if(l){if(l[0]){const h=mk('p','by',0,box);mk('b',0,World.first(l[0]),h);if(l[2])mk('i',0,' '+l[2],h)}const t=mk('div','said',0,box),m=l[0]&&this.mug(l[0],l[3]);if(m)t.append(m);mk('p',l[0]?'now':'now tell',l[1],t)}
if(O.length){const r=mk('div','answers',0,page);for(const o of O)mk('button',o.if?.know?'knew':0,o.text,r,()=>this.next(o))}else{box.onclick=next;mk('button','on','Next ▸',mk('div','chips',0,page),next)}},
// ---- calendar: the clock, plans, what repeats, and what is still to come
cal(g,page){const W=World.W,mk=this.mk,d=World.date(),c=mk('section','card',0,page),s=mk('div','chips',0,(mk('h3',0,d.text+', '+d.y,c),c)),wd=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
World.calendar.slots.forEach((n,i)=>mk('span','slot'+(i===World.slot?' on':''),World.calendar.marks[i]+' '+n,s));
const r=mk('div','chips',0,c);mk('button','on','Pass time ▸',r,()=>{World.pass(g);render()});mk('button',0,'Sleep till morning',r,()=>this.sleep(g));
const p=mk('section','card',0,page),E=W.cal.filter(e=>e.g===g).sort((a,b)=>a.t-b.t);mk('h3',0,'My plans',p);
for(const e of E){mk('p',0,(e.state==='yes'?'✓ ':'')+e.title+' · '+this.when(e.t)+(e.t>W.t?' · '+World.until(e.t):''),p);const row=mk('div','chips',0,p);if(e.state==='asked'){mk('button','on','I’ll be there ♡',row,()=>{e.state='yes';World.bump(W.rel[g][e.who],{w:1});render()});mk('button',0,'Can’t make it',row,()=>{e.state='no';W.cal=W.cal.filter(x=>x!==e);render()})}
else if(e.t>W.t)mk('button','on','Skip to it ▸',row,()=>{World.skip(g,e);this.open()});else mk('button','on','Go ▸',row,()=>this.take({plan:e}))}
if(!E.length)mk('p','hint','Nothing planned. Invitations show up here.',p);
const w=mk('details','card',0,page),B=W.me[g].friends.filter(n=>World.P[n]?.bday);mk('summary',0,'Every week, and birthdays',w);mk('p',0,'GLOSS trend this week: '+World.trend.name,w);for(const[a,b,t]of World.calendar.weekly)mk('p',0,wd[a]+'s, '+World.calendar.slots[b].toLowerCase()+': '+t,w);
if(B.length)mk('p',0,'Birthdays: '+B.map(n=>World.first(n)+' '+World.P[n].bday.join('/')).join(', '),w);
const z=mk('details','card',0,page);mk('summary',0,'Coming soon ✨',z);for(const x of World.soon)mk('p',0,'♡ '+x,z)}};
