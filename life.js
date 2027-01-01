// Her life outside the closet: PixiePage, PixieChat, the calendar and going out (places and the scenes that happen there). Screen only; the rules are in world.js.
// The closet panel shows its tabs (tabs in world.json). Buttons go in #items, anything to read goes in #page.
// view = what the open tab shows, like ['who', 'dex'], ['post', 12] or ['chat', 'dex'].
const Life={on:true,tab:'room',view:null,all:true,pick:null,re:null,was:'',shots:new Map(),line:Promise.resolve(),FULL:[222,40,580,1560],FACE:[376,60,270,270],
mk(tag,cls,text,parent,f){const e=App.make(tag,text||'',parent,f);if(cls)e.className=cls;return e},
open(tab='room',view=null){Beauty.on=false;this.on=true;S.at='home';this.tab=tab;this.view=view;this.pick=this.re=this.told=null;if(tab==='room')World.W.me[who].at=null;resize(tab==='room'&&!view?'mid':'up');render()},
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
// ---- pictures. A girl's photo is drawn from her outfit by the game's own renderer, one at a time, and kept small.
// People without a character model yet get a placeholder; give them "doll" in people.json and they are drawn the same way.
snap(c,n,fit,view){const k=n+JSON.stringify(fit)+view[0]+c.width,put=s=>{c.height=s.height;c.getContext('2d').drawImage(s,0,0)},hit=this.shots.get(k);if(hit)return put(hit);
this.line=this.line.then(async()=>{if(!c.isConnected)return;const h=this.shots.get(k);if(h)return put(h);await photo(c,n,fit,view);
const s=document.createElement('canvas');s.width=c.width;s.height=c.height;s.getContext('2d').drawImage(c,0,0);this.shots.set(k,s);if(this.shots.size>40)this.shots.delete(this.shots.keys().next().value)}).catch(()=>{})},
face(id,px=40){const s=document.createElement('span'),p=World.P[id],look=World.W.npc[id]?.look||p?.look,doll=DOLLS[id]?id:DOLLS[p?.doll]&&p.doll;s.className='ava'+(id===who||World.W.on.includes(id)?' here':'');s.style.width=s.style.height=px+'px';
if(doll){const c=document.createElement('canvas');c.width=px*2;s.append(c);this.snap(c,doll,World.W.me[id]?.pic||p?.look||{},this.FACE)}
else if(p.photo){const im=document.createElement('img');im.src='people/'+id+'/'+p.photo+'.webp';im.alt='';s.append(im)}
else if(look){const k=document.createElement('span');k.className='kit';for(const f of['face'+look.face,'hair'+look.hair]){const im=document.createElement('img');im.src='kit/'+look.kit+'/'+f+'.webp';im.alt='';k.append(im)}s.append(k)}
else{s.style.background='linear-gradient(135deg,'+p.color+')';s.style.fontSize=px*.42+'px';s.textContent=p.name[0];s.title='Photo coming soon'}return s},
// A copy of an item's closet picture, for outfits laid out flat.
lay(id){const c=document.createElement('canvas'),s=SPR['thumb-'+id],f=s?.frame;if(!s)return c;c.width=f.width;c.height=f.height;sheet(s.atlas).then(i=>c.getContext('2d').drawImage(i,f.x,f.y,f.width,f.height,0,0,f.width,f.height),()=>0);return c},
// ---- the screen
render(pg){const W=World.W,g=who;if(!W.scene&&World.spots[W.me[g].at]?.invite)W.me[g].at=null;   // the party is over: she is home
const d=World.date(),st=$('stage'),page=$('page'),sc=W.scene,at=W.me[g].at,sp=World.spots[at];document.body.classList.remove('vanity');st.classList.remove('mirror','pair','crowd');$('doll').style.transform='';
st.dataset.when=(sp?sp.name+' · ':'')+d.mark+' '+d.text+' · '+d.slot;if(sp)st.style.background=this.scenery(at);
// A scene that matters takes the whole screen (film). Reading tabs on a phone get the room instead of her picture (read in style.css).
if(W.gained||W.grew){const t=[W.gained&&'+'+W.gained+' 💎',W.grew&&(W.grew>0?'+':'')+W.grew+' followers'].filter(Boolean).join(' · ');delete W.gained;delete W.grew;const e=this.mk('div','gain',t,document.body);setTimeout(()=>e.remove(),2200)}
const cine=!!sc&&this.tab==='out'&&World.scenes[sc.id].kind!=='generic';document.body.classList.toggle('cine',cine);document.body.classList.toggle('read',!cine&&['web','chat','cal'].includes(this.tab));
if(cine){this.cast(sc);this.film(sc);return'life-film'}
if(W.newmem){const m=World.mems[W.newmem];delete W.newmem;if(m)App.banner('✧ Memory kept: '+m.title,['Scrapbook',()=>this.open('room',['scrapbook'])])}
// In a scene the stage belongs to the people in it; otherwise the doors and the clock are there.
if(sc&&this.tab==='out')this.cast(sc);else{const door=(t,i,f)=>{const b=el('wears',t,f);b.className='door';b.prepend(icon(ICONS[i]))};door('Closet','closet',()=>this.leave());door('Beauty','lipstick',()=>{this.on=false;S.at='closet';Beauty.open()});
el('acts','Pass time ▸',()=>{World.pass(g);if(!World.slot){App.banner('Good morning ☀ '+World.date().text);return this.open()}render()}).title='Move to the next part of the day'}
$('cats').style.setProperty('--n',Object.keys(World.tabs).length);
for(const t in World.tabs){const[label,pic]=World.tabs[t],b=el('cats',label,()=>this.open(t),t===this.tab);b.prepend(icon(pic));b.setAttribute('aria-pressed',t===this.tab);
if(t==='web'&&World.unread(g,false)+W.me[g].reqs.length||t==='chat'&&(World.unread(g,true)||Object.values(W.chats[g]).some(c=>c.conv))||t==='out'&&(sc||W.cal.some(e=>e.g===g&&e.scene&&e.state==='yes'&&e.t===W.t)))b.classList.add('new')}
const key=this.tab+(this.view||[]).join()+(sc?sc.at+sc.i:'');this[this.tab](g,page);if(!sc&&(this.tab!=='room'||this.view)&&page.childNodes.length){const a=World.agenda(g).find(a=>!a.go||a.go[0]!==this.tab);if(a){const s=this.step(a,page,'next');page.prepend(s)}}
if(page.childNodes.length){page.hidden=false;$('items').hidden=true;page.scrollTop=this.down||this.tab==='chat'&&this.view?page.scrollHeight:key===this.was?pg:0}this.down=false;this.was=key;return'life-'+key},
room(g,page){Home.show(g,page,this.view||[])},
// One step from her agenda, as a button: who or what it is about, what to do, and where. Tapping it takes her straight there.
step(a,box,cls=''){const mk=this.mk,b=mk('button','step '+cls+(a.hot?' hot':''),0,box,()=>this.take(a));if(a.who)b.append(this.face(a.who,38));else mk('i',0,a.hot||a.lead?'✧':a.gem?'○':a.sleep?'☾':a.wait?'☁':'✉',b);const t=mk('span','t',0,b);mk('b',0,a.t,t);mk('small',0,a.s,t);mk('span','cost',a.gem?'+'+a.gem+' 💎':a.lead&&a.lead.slot>World.slot?'Wait ▸':'Go ▸',b);return b},
take(a){const g=who;this.told=null;if(a.plan){if(a.plan.scene)return this.ready(a.plan);World.join(g,a.plan);return this.open('chat',['chat',a.plan.who])}
if(a.play)return this.ready({play:a.play,title:a.t,place:'home',slot:World.slot});if(a.lead)return this.ready(a.lead);if(a.sleep)return this.sleep(g);if(a.wait){World.pass(g);return render()}const[k,...v]=a.go;this.open(k,v.length?v:null)},
sleep(g){Vibe.aim();World.W.me[g].at=null;World.sleep(g);App.banner('Good morning ☀ '+World.date().text);this.open()},
// ---- PixiePage
web(g,page){const W=World.W,me=W.me[g],mk=this.mk,v=this.view?.[0]||'feed',n=World.unread(g,false)+me.reqs.length;
for(const[k,t]of[['feed','Feed'],['me','My page'],['people','People'],['lobby','Lobby'],['alerts','Alerts'+(n?' ('+n+')':'')]])el('kinds',t,()=>this.open('web',[k]),k===v);
const top=mk('div','site',0,page);mk('b',0,World.site.name,top);mk('small',0,World.site.tag,top);
if(v==='feed')this.feed(g,page);else if(v==='me')this.who(g,page);else if(v==='who')this.who(this.view[1],page);else if(v==='people')this.people(g,page);else if(v==='alerts')this.alerts(g,page);else if(v==='lobby')this.hall(g,page);
else{const p=W.feed.find(p=>p.id===this.view[1]);p?this.card(p,page):mk('p',0,'That post is gone.',page)}},
feed(g,page){const W=World.W,me=W.me[g],mk=this.mk,row=mk('div','row',0,page),inp=mk('input',0,0,row);inp.placeholder='What’s up, '+World.first(g)+'?';inp.maxLength=140;inp.setAttribute('aria-label','Your status');
mk('button',0,'Post',row,()=>{const t=inp.value.trim();if(t){World.share(g,t);render()}});mk('button','on','Post my outfit ✧',row,()=>{World.share(g,inp.value.trim()||'outfit of the day ✧',S.fits[g]);render()});
const sw=mk('div','chips',0,page);mk('button',this.all?'on':'','Everyone',sw,()=>{this.all=true;render()});mk('button',this.all?'':'on','Friends',sw,()=>{this.all=false;render()});
const L=W.feed.filter(p=>this.all||p.by===g||me.friends.includes(p.by)).slice(-30).reverse();for(const p of L)this.card(p,page);if(!L.length)mk('p',0,'Nothing here yet. Pass some time and see who posts ✧',page)},
// A style battle under someone's outfit: what the challenge wants, how hers does, and a way to go and dress for it. A rival can also be let win.
duel(g,p,tx){const mk=this.mk,b=p.battle,t=World.aimOf(p),v=b.vs[g],n=World.first(p.by),h=mk('p','field',0,tx);mk('b',0,'Style battle ✧ '+(b.name||World.vibes[t.vibe].name),h);for(const k of World.wants(t))Vibe.chip(k,h);if(b.text)mk('p','hint',b.text,tx);
if(v)return void mk('p','win',v[2]?'You let '+n+' have this one.':(v[1]?'You win! ✧ ':'So close. ')+'You '+v[0]+' · '+n+' '+b.score,tx);this.stars(S.fits[g],t,tx);const r=mk('div','chips',0,tx);
mk('button','on','Battle with my outfit ✧',r,()=>{World.battle(g,p);render()});mk('button',0,'Dress for it ▸',r,()=>this.dress({title:b.name||'Style battle',target:t,back:()=>this.open('web',['post',p.id])}));
if(World.P[p.by].rival)mk('button',0,'Let her have this one',r,()=>{World.battle(g,p,1);render()});},
// One post: who, when, her photo if it is an outfit, likes, comments, and a place to answer once. How she means it is the tone.
card(p,box){const g=who,mk=this.mk,c=mk('article','card',0,box),hd=mk('header',0,0,c);hd.append(this.face(p.by,40));mk('button','name',World.name(p.by),hd,()=>this.open('web',['who',p.by]));mk('small',0,this.when(p.t),hd);
const body=mk('div','body',0,c);if(p.fit&&DOLLS[p.by]){const ph=mk('div','photo',0,body),cv=mk('canvas',0,0,ph);ph.style.background=BG[p.bg||0];cv.width=224;cv.setAttribute('role','img');cv.setAttribute('aria-label',World.first(p.by)+'’s outfit');this.snap(cv,p.by,p.fit,this.FULL)}
else if(p.fit){const l=mk('div','lay',0,body);l.setAttribute('role','img');l.setAttribute('aria-label',World.first(p.by)+'’s outfit: '+Object.values(p.fit).map(i=>ITEM[i]?.label).filter(Boolean).join(', '));for(const id of Object.values(p.fit))if(ITEM[id])l.append(this.lay(id))}
else if(p.pic&&World.P[p.by]){const im=mk('img',0,0,mk('div','photo',0,body));im.src='people/'+p.by+'/'+p.pic+'.webp';im.alt=World.first(p.by)+'’s photo';im.loading='lazy'}
const tx=mk('div','text',0,body);mk('p',0,p.text,tx);mk('button','like'+(p.likes.includes(g)?' on':''),'♥ '+World.hearts(p),tx,()=>{World.heart(g,p);render()}).setAttribute('aria-label','Like, '+World.hearts(p)+' so far');
if(p.battle)this.duel(g,p,tx);else if(p.by===g&&p.fit&&p.stars!=null)mk('p','stars',Vibe.stars(p.stars)+' '+World.says(p.fit),tx);
// Under her own post she can answer each person's comment once.
p.com.forEach((m,i)=>{const l=mk('p','com'+(m.to?' re':''),0,tx);mk('b',0,World.first(m.by)+': ',l);l.append(m.text);if(!World.answerable(g,p,m))return;
if(this.re!==p.id+'.'+i)return void mk('button','mini','Reply',l,()=>{this.re=p.id+'.'+i;render()});
const row=mk('div','reply',0,tx),inp=mk('input',0,0,row);inp.placeholder='Answer '+World.first(m.by)+'… then pick how you mean it';inp.maxLength=120;inp.setAttribute('aria-label','Your reply');
for(const t of World.tonesFor(g,m.by))mk('button',0,World.tones[t].label,row,()=>{this.re=null;World.back(g,p,m,t,inp.value.trim());render()})});
// The box to comment opens when she wants it, so the feed stays easy to read.
if(p.by!==g&&!(p.said||[]).includes(g)){if(this.cm!==p.id)return void mk('button','like','💬 Comment',tx,()=>{this.cm=p.id;render()});const row=mk('div','reply',0,tx),inp=mk('input',0,0,row);inp.placeholder='Say something… then pick how you mean it';inp.maxLength=120;inp.setAttribute('aria-label','Your comment');
for(const t of World.tonesFor(g,p.by))mk('button',0,World.tones[t].label,row,()=>{World.remark(g,p,t,inp.value.trim());render()})}},
// A page: hers (with everything she can change) or someone else's (with what she has found out so far).
who(id,page){const W=World.W,g=who,mk=this.mk,girl=!!DOLLS[id],p=World.P[id],me=W.me[id],mine=id===g,r=!girl&&W.rel[g][id],my=W.me[g],c=mk('section','card',0,page),hd=mk('div','top',0,c);if(r)World.visit(g,id);
hd.append(this.face(id,64));const t=mk('div','t',0,hd);mk('b',0,World.name(id),t);mk('small',0,girl?(mine?'that’s you ✧':''):p.role+(p.age?' · '+p.age+' · '+p.pron:''),t);
mk('small',0,mine||W.on.includes(id)?'● online now':'☾ away: “'+(girl?me.away:World.away(id))+'”',t);
const F=(k,v)=>{if(!v)return;const f=mk('p','field',0,c);mk('b',0,k,f);f.append(v)},names=l=>l.map(i=>World.interests[i.id||i]).join(', ');
if(girl){F('Mood',me.mood);F('Status',me.status);F('Listening to',me.song);F('About me',me.bio);F('Interests',names(me.interests));F('Known as',(World.sem.traits[World.trait(id)]||World.sem.unknown).title);if(mine){F('Page views',String(me.views));F('Style battles won',String(me.wins||0))}}
if(girl||p.fans)F('Followers',World.fans(id).toLocaleString('en-US')+(mine?' · #'+(World.board().indexOf(g)+1)+' at Westbrook':''));if(mine)this.board(g,page);
else{const sh=World.shown(g,id),hid=p.interests.length-sh.length;F('Status',World.status(id));F('About me',p.bio);F('Who I’d like to meet',p.meet);F('Interests',names(sh)+(hid?' · +'+hid+' you don’t know yet':''));
if(!p.page){const K=r.know.filter(x=>x[0]==='@'&&!p.secret?.includes(x.slice(1))).map(x=>World.spots[x.slice(1)].name),now=World.spots[W.at[id]];F('Around campus',(now&&my.friends.includes(id)&&!p.secret?.includes(W.at[id])?'At '+now.name+' right now. ':'')+(K.length?'You’ve run into each other at '+K.join(', ')+'.':''));
F('You two',World.stageNames[World.stage(g,id)]+this.feel(r));this.bar(g,id,c)}
if(p.extra){const row=mk('div','chips',0,c),own=W.npc[id].look;mk('button',0,'Give '+World.first(id)+' a new hairdo ✂',row,()=>{const l=own||p.look;W.npc[id].look={...l,hair:l.hair%12+1};render()});if(own)mk('button',0,'Back to their own hair',row,()=>{delete W.npc[id].look;render()})}
else if(p.look);else if(p.pics){mk('p','field',0,c).append(mk('b',0,'Photos'));const gl=mk('div','pics',0,c);for(const k of p.pics){const im=mk('img',0,0,gl);im.src='people/'+id+'/'+k+'.webp';im.alt='';im.loading='lazy'}}else F('Photos','coming soon ✨');
const row=mk('div','chips',0,c),fr=my.friends.includes(id);
if(fr)mk('button',0,'Friends ✓',row).disabled=true;else if(my.reqs.includes(id))mk('button','on','Accept friend request ♡',row,()=>{World.befriend(g,id);render()});
else if(my.asked[id]!=null)mk('button',0,'Request sent…',row).disabled=true;else mk('button','on','Add friend',row,()=>{World.add(g,id);render()});
if(fr&&!p.page&&World.lines[id])mk('button','on','Message',row,()=>this.open('chat',['chat',id]))}
if(p?.hears)this.word(id,g,page);
// top friends say a lot: his are whoever he is closest to right now
const tops=girl?me.top.filter(n=>World.P[n]):World.tops(id,g);
if(tops.length||mine){const f=mk('p','field',0,c);mk('b',0,girl?'Top 8':'Top friends',f);if(!tops.length)f.append('Nobody yet. Pick them under Edit my page.');const row=mk('div','chips',0,c);tops.forEach((n,i)=>mk('button',n===g?'on':'',(i+1)+'. '+(n===g?'You ✧':World.first(n)),row,()=>{if(n!==g)this.open('web',['who',n])}))}
if(girl&&me.wall.length){mk('h3',0,'Comments',page);for(const m of[...me.wall].reverse()){const b=mk('section','card sig',0,page);b.append(this.face(m.by,40));mk('p',0,m.text,b);mk('p','hint',World.first(m.by)+' · '+this.when(m.t),b)}}
if(mine){const e=mk('section','card',0,page),box=(k,label,max)=>{const f=mk('p','field',0,e);mk('b',0,label,f);const i=mk('input',0,0,f);i.value=me[k];i.maxLength=max;i.setAttribute('aria-label',label);i.onchange=()=>{me[k]=i.value.trim();render()}},
pills=(label,list,on,f)=>{mk('p','field',0,e).append(mk('b',0,label));const row=mk('div','chips',0,e);for(const x of list)mk('button',on(x)?'on':'',World.interests[x]||(World.P[x]?(me.top.includes(x)?me.top.indexOf(x)+1+'. ':'')+World.first(x):x),row,()=>{f(x);render()})};
mk('h3',0,'Edit my page',e);const row=mk('div','chips',0,e);mk('button',W.battles===false?'':'on','Style battles: '+(W.battles===false?'off':'on'),row,()=>{W.battles=W.battles===false;render()});mk('button','on','Use my look right now as my picture',row,()=>{me.pic=copy(S.fits[g]);render()});if(me.pic)mk('button',0,'Back to my first picture',row,()=>{me.pic=null;render()});
box('bio','About me',120);box('away','Away message',60);pills('Mood',World.moods,x=>me.mood===x,x=>me.mood=x);if(!me.love)pills('Status',World.statuses,x=>me.status===x,x=>me.status=x);
pills('Top 8: tap in the order you want them. People notice.',me.friends.filter(n=>World.lines[n]&&!World.P[n]?.page&&n!=='pixie'),x=>me.top.includes(x),x=>{const i=me.top.indexOf(x);i<0?me.top.length<8&&me.top.push(x):me.top.splice(i,1)});
pills('Listening to',World.songs,x=>me.song===x,x=>me.song=x);pills('Interests (up to 6)',World.pickable,x=>me.interests.includes(x),x=>{const i=me.interests.indexOf(x);i<0?me.interests.length<6&&me.interests.push(x):me.interests.splice(i,1)})}
const L=W.feed.filter(q=>q.by===id).slice(-3).reverse();if(L.length)mk('h3',0,mine?'My posts':World.first(id)+'’s posts',page);for(const q of L)this.card(q,page)},
// What people are saying about her, on the page of someone who hears everything.
word(id,g,page){const F=World.W.flags,anon=World.P[id].page;if(anon&&(F.whispers_on==null||F.whispers_end!=null))return;const mk=this.mk,c=mk('section','card word',0,page),L=World.gossip(g,anon&&F.whispers_kind!=null);
mk('h3',0,anon?'Filed under: '+World.first(g)+' ✧':'What people are saying about you',c);mk('p','hint',anon?'we see everything ✧':'Cruz stands at a door all night. He hears all of it.',c);mk('p',0,World.talkOf(g),c);
for(const q of L)mk('p','com '+q.mood,(q.mood==='good'?'♡ ':q.mood==='bad'?'⚡ ':'· ')+q.text,c);if(!L.length)mk('p',0,'Nothing yet. Give them something.',c)},
// Who Westbrook follows: the top five, and her wherever she is.
board(g,page){const mk=this.mk,B=World.board(),i=B.indexOf(g),c=mk('section','card board',0,page),ol=(mk('h3',0,'Most followed at Westbrook',c),mk('ol',0,0,c));
for(const n of new Set([...B.slice(0,5),...B.slice(Math.max(0,i-1),i+2)])){const li=mk('li',n===g?'me':'',0,ol);li.value=B.indexOf(n)+1;mk('b',0,World.first(n),li);mk('span',0,World.fans(n).toLocaleString('en-US'),li)}
mk('p','hint','Followers come from outfits that commit to a look, style battles, goals, and a little drama.',c)},
people(g,page){const me=World.W.me[g],mk=this.mk,X=World.ids.filter(n=>World.P[n].extra);for(const id of[...World.ids.filter(n=>!X.includes(n)),...World.girls.filter(x=>x!==g),0,...X]){if(!id){mk('h3',0,'Lobby regulars',page);continue}const p=World.P[id],b=mk('button','line',0,page,()=>this.open('web',['who',id])),t=(b.append(this.face(id,44)),mk('span','t',0,b));
mk('b',0,World.name(id),t);mk('small',0,(p?p.role:'')+(World.fans(id)?' · '+World.fans(id).toLocaleString('en-US')+' followers':''),t);mk('small',0,me.friends.includes(id)?'friend ♡':me.reqs.includes(id)?'wants to be friends!':me.asked[id]!=null?'request sent':'',t)}},
// The Lobby: who is there, a place to type, and what was said, newest first.
hall(g,page){const W=World.W,mk=this.mk,c=mk('section','card',0,page),here=World.here(),row=(mk('h3',0,World.lobby.name,c),mk('p',0,World.lobby.about,c),mk('div','chips',0,c));
for(const n of here){const b=mk('button','who',0,row,()=>this.open('web',['who',n]));b.append(this.face(n,30));mk('span',0,World.first(n),b)}if(!here.length)mk('p','hint','Nobody’s here right now. Try another time of day.',c);
const log=mk('div','log',0,page);for(const m of W.room.slice(-14)){const d=mk('div',m.by?'say'+(m.by===g?' me':''):'day',0,log);if(m.by&&m.by!==g)mk('b',0,World.first(m.by)+': ',d);d.append(m.text)}
const r=mk('div','row',0,page),inp=mk('input',0,0,r),send=()=>{const t=inp.value.trim();if(t){World.shout(g,t);this.down=true;render()}};inp.placeholder='Say something to the room…';inp.maxLength=120;inp.setAttribute('aria-label','Your message');inp.onkeydown=e=>{if(e.key==='Enter')send()};mk('button','on','Send',r,send);
mk('p','hint','Psst: some words do things in here. Secrets found: '+Object.keys(W.eggs).length+' of '+World.secrets,page);},
alerts(g,page){const W=World.W,me=W.me[g],mk=this.mk,N=W.notes.filter(n=>n.g===g&&n.go?.[0]!=='chat').reverse();   // messages show in Chat
for(const id of me.reqs){const c=mk('section','card',0,page);mk('p',0,World.name(id)+' wants to be your friend.',c);const r=mk('div','chips',0,c);
mk('button','on','Accept ♡',r,()=>{World.befriend(g,id);render()});mk('button',0,'See page',r,()=>this.open('web',['who',id]));mk('button',0,'Not now',r,()=>{me.reqs=me.reqs.filter(x=>x!==id);render()})}
const SIGN={post:'💬',who:'♡',room:'✓',out:'✧',cal:'🗓'},day=t=>{const d=World.day-(t>>2);return d<1?'Today':d<2?'Yesterday':'Earlier'};let last;
if(N.some(n=>n.new))mk('button','mini','Mark all read',mk('div','chips',0,page),()=>{for(const n of N)n.new=0;render()});
for(const n of N){if(day(n.t)!==last)mk('h3','when',last=day(n.t),page);const b=mk('button','line alert'+(n.new?' on':''),0,page,()=>this.go(n)),t=(mk('i',0,SIGN[n.go?.[0]]||'✧',b),mk('span','t',0,b));mk('b',0,n.text+(n.n>1?' ×'+n.n:''),t);mk('small',0,this.when(n.t),t)}
if(!N.length&&!me.reqs.length)mk('p',0,'Nothing new yet. Post something, or pass some time ✧',page);for(const n of N)n.new=0},
// ---- PixieChat: the buddy list, then one conversation
chat(g,page){const W=World.W,me=W.me[g],mk=this.mk,id=this.view?.[1];if(id)return this.thread(g,id,page);
const top=mk('div','site',0,page),fresh=n=>W.chats[g][n].conv||W.notes.some(x=>x.new&&x.g===g&&x.go?.[0]==='chat'&&x.go[1]===n),L=[...World.ids,...World.girls].filter(n=>n!==g&&!World.P[n]?.page&&(DOLLS[n]?W.chats[g][n].log.length:me.friends.includes(n)||W.chats[g][n].log.length)).sort((a,b)=>!!fresh(b)-!!fresh(a)||W.on.includes(b)-W.on.includes(a));
mk('b',0,World.site.chat,top);mk('small',0,'my buddy list',top);
for(const n of L){const b=mk('button','line'+(fresh(n)?' on':''),0,page,()=>this.open('chat',['chat',n])),t=(b.append(this.face(n,44)),mk('span','t',0,b));mk('b',0,World.name(n),t);mk('small',0,DOLLS[n]?'♡ bestie':W.on.includes(n)?'● online':'☾ '+World.away(n),t);if(fresh(n))mk('small',0,'✉ new message',t)}
if(!L.length)mk('p',0,'No buddies yet. Add friends on PixiePage ♡',page)},
thread(g,n,page){const W=World.W,mk=this.mk,c=W.chats[g][n],on=W.on.includes(n),hd=mk('div','top',0,page),t=(hd.append(this.face(n,44)),mk('div','t',0,hd)),log=mk('div','log',0,page);el('kinds','‹ Buddies',()=>this.open('chat'));
for(const x of W.notes)if(x.g===g&&x.go?.[0]==='chat'&&x.go[1]===n)x.new=0;
const pal=!!DOLLS[n];mk('button','name',World.name(n),t,()=>this.open('web',['who',n]));if(!pal){mk('small',0,on?'● online':'☾ away: “'+World.away(n)+'”',t);
const md=World.P[n].moods?.[W.npc[n].mood]?.text;if(md&&World.stage(g,n)>1)mk('small',0,World.first(n)+' '+md,t);if(World.P[n].feels)this.bar(g,n,page);
}let day=-1;for(const m of c.log){if((m.t/4|0)!==day){day=m.t/4|0;mk('div','day',World.date(m.t).text,log)}mk('div','say'+(m.by===g?' me':'')+(m.auto?' auto':''),(m.auto?'☾ away: ':'')+m.text,log)}if(!c.log.length)mk('div','day','No messages yet.',log);
const plan=World.plan(g,n),r=mk('div','answers',0,page);if(plan)return void mk('button','on',plan.scene?'It’s time. Go to '+World.spots[plan.place].name+' ✧':'Join: '+plan.title+' ✧',r,()=>{if(plan.scene)return this.ready(plan);World.join(g,plan);render()});
const next=W.cal.find(e=>e.g===g&&e.who===n&&e.state==='yes'&&e.t>W.t);if(next)mk('p','tell','✧ Plan: '+next.title+' · '+this.when(next.t)+'. It’s in your Calendar. Pass time until then and a button to go shows up right here.',page);
if(c.conv){for(const o of World.choices(g,n))mk('button',0,o.text,r,()=>{World.choose(g,n,o);render()});return}
if(pal)return void mk('p','hint','She’ll text when something happens. Or have her over: check Today in My place.',page);if(!W.me[g].friends.includes(n))return void mk('p','hint','Add '+World.first(n)+' as a friend to message them.',page);
const T=World.topics(g,n),open=this.pick&&T.find(t=>t[0]===this.pick);r.className='chips';
if(open){mk('button',0,'‹',r,()=>{this.pick=null;render()}).setAttribute('aria-label','Back');for(const[a,label]of open[2])mk('button',0,label,r,()=>{this.pick=null;World.speak(g,n,open[0],a);render()})}
else for(const[k,label,args,done]of T)mk('button',0,label,r,()=>{if(args)this.pick=k;else World.speak(g,n,k);render()}).disabled=done;
mk('p','hint',T.every(t=>t[3])?'You’ve talked about everything today. Tomorrow’s another day ♡':on?(T.some(t=>t[0]==='meet')?'Hang out online starts right now. Meet up makes a plan for later, somewhere on campus.':''):World.first(n)+' is away and will answer when they’re back online.',page)},
// ---- replays (World.replay): she comes back to the page she picked it from.
replay(id,from){World.replay(who,id);this.from=from;this.open('out')},
// On with the scene: her answer, or the next line. Leaving one waits for her, except a replay, which just ends.
next(o){const sc=World.W.scene;o?World.choice(o):World.tap();sc.re&&World.W.scene!==sc?this.open('room',this.from||['scrapbook','replay']):render()},
quit(){if(World.W.scene.re){World.finish();return this.open('room',this.from||['scrapbook','replay'])}this.open()},
// A place's picture (or its painted stand-in until there is art), dimmed in the evening if it was painted in daylight.
scenery(s){const p=World.spots[s],d=p.dark?.[World.slot]||0,c=`rgb(38 22 78/${d})`;return(d?`linear-gradient(${c},${c}),`:'')+(p.art?`url(places/${s}.webp) ${p.pos||'50%'}/cover,`:'')+p.bg},
// ---- going out: the map, then a place (who is there, what to do), then a scene
// Before a plan, a moment to get ready: what the place calls for, what they like, what she has on.
// ---- getting ready. Before anything she walks into (a plan from her calendar, or a lead: someone with something to say somewhere), she sees what the place and the person like,
// how her outfit does (stars), and can change or shop with that in view (Vibe.aim). prep = the plan or lead she is getting ready for.
ready(e){this.prep=e;this.open('out')},
dress(goal){const t=goal.target;Vibe.aim(goal);this.leave(t.vibe||t.event,t.vibe?'vibe':'event')},
stars(fit,t,box){const n=World.level(fit,t),p=this.mk('p','stars',0,box);this.mk('b',0,Vibe.stars(n),p);p.append(' '+Vibe.tip(fit,t));return n},
wear(g,s,box,n){const mk=this.mk,T=n&&World.P[n].taste||{},line=(t,K)=>{if(!K.length)return;const f=mk('p','field',0,box);mk('b',0,t,f);for(const k of K)Vibe.chip(k,f)};
line('The look here',World.code(s));if(n)line(World.first(n)+' likes',Object.keys(T).filter(k=>T[k]>=1.2));
const o=World.spots[s].wear,goal=o&&{title:World.spots[s].name,target:{event:o},back:()=>this.open('out')};if(o)this.stars(S.fits[g],goal.target,box);
const r=mk('div','chips',0,box),f=S.books[g].find(f=>f.for===o);if(f)mk('button','on','Wear '+(f.name||'my '+World.occasionNames[f.for]+' look'),r,()=>{dress(f)});
mk('button',0,'Change outfit',r,()=>goal?this.dress(goal):this.leave());if(goal)mk('button',0,'Shop for it 💎',r,()=>{Vibe.aim(goal);this.open('room',['shop'])})},
out(g,page){const W=World.W,me=W.me[g],mk=this.mk,s=me.at,sp=World.spots[s];if(W.scene)return this.scene(g,page);
const e=this.prep,lead=e&&!e.scene;if(e&&(lead?World.slot<=e.slot:W.cal.includes(e))){const c=mk('section','card',0,page),q=World.scenes[e.id],hid=lead&&!e.play&&(q?.any||World.P[e.who]?.secret?.includes(e.place)),done=()=>{this.prep=null;Vibe.aim()};
mk('h3',0,'Getting ready ✧',c);mk('p',0,(lead&&!e.play?hid?'Something’s happening':q?World.first(e.who)+' has something to say':'Time with '+World.first(e.who):e.title)+' · '+World.spots[e.place].name+(lead&&e.slot>World.slot?' · '+World.calendar.slots[e.slot].toLowerCase():''),c);this.wear(g,e.place,c,hid?0:e.who);
const r=mk('div','answers',0,page);mk('button','on','I’m ready ▸',r,()=>{done();e.play?World.play(g,e.play):lead?World.follow(g,e):World.arrive(g,e);render()});return void mk('button',0,'Not yet',r,()=>{done();render()})}this.prep=null;
if(sp&&sp.open&&!sp.open[World.slot]){me.at=null;App.banner(sp.name+' is closed for the night. You head home.');return render()}
if(!sp){const now=World.leads(g).filter(l=>l.slot===World.slot),r=mk('div','chips',0,page);mk('span','slot','You’re in '+World.wearing(g),r);mk('button',0,'Change outfit',r,()=>this.leave());mk('span','hint','★ = how your outfit suits each place',r);for(const a of World.areas){const c=mk('section','card',0,page),soon=a.spots.filter(id=>World.spots[id].soon);mk('h3',0,a.name,c);mk('p',0,a.about,c);
for(const id of a.spots){if(World.spots[id].soon||World.spots[id].invite&&!World.today(g,id).length)continue;const p=World.spots[id],shut=p.open&&!p.open[World.slot],due=World.today(g,id).length,new_=!shut&&now.find(l=>l.place===id),b=mk('button','line'+(due?' on':''),0,c,()=>{p.invite?this.ready(World.today(g,id)[0]):new_?this.ready(new_):(World.go(g,id),render())}),t=(p.art&&(mk('span','spot',0,b).style.background=this.scenery(id)),mk('span','t',0,b));b.disabled=!!p.soon||shut;const see=World.there(id).filter(n=>!World.P[n].secret?.includes(id)&&World.P[n].at);mk('b',0,(due||new_?'✧ ':'')+p.name,t);mk('small',0,shut?'closed right now':new_?(World.P[new_.who].secret?.includes(id)||World.scenes[new_.id].any?'Something’s happening here':World.first(new_.who)+' has something to say'):p.about,t);if(!shut&&p.wear){const s=mk('small','look',Vibe.stars(World.level(S.fits[g],{event:p.wear}))+' ',t);for(const k of World.code(id))Vibe.chip(k,s)}if(!shut&&see.length){const r=mk('span','whos',0,t);for(const n of see)r.append(this.face(n,30))}if(new_)b.classList.add('fresh')}
if(soon.length){const d=mk('details',0,0,c);mk('summary',0,'Coming soon ✨ ('+soon.length+')',d);mk('p','hint',soon.map(id=>World.spots[id].name).join(' · '),d)}}return}
el('kinds','‹ Map',()=>{World.go(g,null);this.told=null;render()});el('kinds','Go home',()=>this.open());
const c=mk('section','card',0,page),here=World.there(s);mk('h3',0,sp.name,c);mk('p',0,sp.about,c);this.wear(g,s,c);if(this.told)mk('p','tell',this.told,c);
for(const e of World.today(g,s))mk('button','on','✧ '+e.title,mk('div','answers',0,c),()=>this.ready(e));
for(const e of W.cal)if(e.g===g&&e.scene&&e.state==='yes'&&e.t===W.t&&e.place!==s)mk('button','on','✧ It’s time: '+e.title+'. Go there ▸',mk('div','answers',0,c),()=>{World.spots[e.place].invite?this.ready(e):(World.go(g,e.place),render())});
if(here.length)mk('p','field',0,c).append(mk('b',0,'Here right now'));else mk('p','hint','Nobody you know is here right now. People come and go through the day.',c);
// A ✧ means they have something new to say here; otherwise it is small talk, once each part of the day.
for(const n of here){const r=W.rel[g][n],done=r.said.irl===W.t,new_=!done&&World.open(g,s,'talk',n).length,b=mk('button','line'+(new_?' on':''),0,c,()=>{World.talk(g,n);render()}),t=(b.append(this.face(n,44)),mk('span','t',0,b));b.disabled=done;
mk('b',0,(new_?'✧ ':'')+'Talk to '+World.first(n),t);mk('small',0,done?'You two just talked. Give it a while.':World.P[n].role,t)}
const row=mk('div','chips',0,page);if(sp.with)for(const n of here){const r=W.rel[g][n];{if(this.giving===n){for(const[k,c]of Object.entries(W.me[g].bag))if(c>0&&World.gifts[k])mk('button','on',World.gifts[k].icon+' '+World.gifts[k].label,row,()=>{W.me[g].bag[k]--;this.giving=null;this.told='You give '+World.first(n)+' the '+World.gifts[k].label.toLowerCase()+'. “'+World.give(g,n,k)+'”';render()});mk('button',0,'Never mind',row,()=>{this.giving=null;render()})}
else if(Object.values(W.me[g].bag).some(c=>c>0))mk('button',0,'🎁 Give '+World.first(n)+' a gift',row,()=>{this.giving=n;render()})}
if(World.stage(g,n)&&World.like(g,n)>=0&&r.said.hang!==W.t)mk('button','on',sp.with.label+' with '+World.first(n),row,()=>{this.told=World.hang(g,n,s);render()})}
mk('button',row.childNodes.length?'':'on',sp.do.label,row,()=>{this.told=World.linger(g,s);render()});mk('p','hint','Staying a while passes the time.',page)},
// The people in the scene stand beside her; whoever is speaking is lit and in front. Someone without a full-body picture (body in people.json) shows as a round portrait.
cast(sc){const c=this.mk('div',0,0,$('stage')),by=sc.lines[sc.i]?.[0],B=n=>World.P[n]?.body,tall=sc.cast.filter(n=>B(n)||DOLLS[n]),fresh=this.met!==sc.id+sc.cast;this.met=sc.id+sc.cast;c.id='cast';$('stage').classList.toggle('pair',tall.length>0);$('stage').classList.toggle('crowd',tall.length>1);
for(const n of sc.cast){const f=this.mk('figure',(n===by?'on':by?'off':'')+(B(n)?' tall':'')+(fresh?' in':''),0,c);if(B(n)){const im=this.mk('img',0,0,f);im.src='people/'+n+'/'+(B(n)[sc.place]||B(n)[''])+'.webp';im.alt=World.first(n)}else if(DOLLS[n]){const cv=this.mk('canvas',0,0,f);cv.width=420;f.style.aspectRatio=this.FULL[2]+'/'+this.FULL[3];this.snap(cv,n,World.outfit(n,sc.place),this.FULL)}else f.append(this.face(n,84));if(tall.includes(n)){f.classList.add('tall');f.style.setProperty('--k',World.P[n]?.tall||(DOLLS[n]?.92:1));f.style.setProperty('--i',tall.indexOf(n));f.style.setProperty('--of',tall.length)}this.mk('figcaption',0,World.first(n),f)}},
// ---- a scene that matters, full screen: the place, the people, one line at a time in a box, then her choices. ✕ leaves it for later; it waits under Go out.
film(sc){const mk=this.mk,q=World.scenes[sc.id],O=World.options(),f=mk('div',0,0,$('stage')),l=sc.lines[sc.i],key=sc.id+sc.place;f.id='film';
if(this.shot!==key){this.shot=key;mk('div','veil',0,f)}
if(sc.at===q.start&&!sc.i&&q.title){const p=mk('div','plate',0,f);mk('b',0,(sc.re?'↺ ':'')+q.title,p);mk('small',0,World.spots[sc.place]?.name||'',p)}
mk('button','later','✕',f,e=>{e.stopPropagation();this.quit()}).setAttribute('aria-label',sc.re?'Stop the replay':'Leave for now. The scene waits for you.');
const t=mk('div','talk',0,f);
const face=l&&l[0]&&this.mug(l[0],l[3]);if(face){face.classList.add('bust');if(this.by!==l[0])face.classList.add('pop');t.append(face)}this.by=l&&l[0];t.classList.toggle('asking',O.length>0);const box=mk('div','box',0,t);const w=mk('div','w',0,box);if(sc.said&&!sc.i)mk('p','old','You: '+sc.said,w);
if(l){if(l[0]){const h=mk('p','by',0,w);mk('b',0,World.first(l[0]),h);if(l[2])mk('i',0,' '+l[2],h)}mk('p',l[0]?'now':'now tell',l[1],w)}
if(O.length){const r=mk('div','opts',0,t);for(const o of O)mk('button',0,o.text,r,e=>{e.stopPropagation();this.next(o)})}else{mk('span','go','▸',box);f.onclick=()=>this.next()}},
// Their portrait for this line, cut out of its background (faces in people.json; made by bust_art.py). In a scene that matters it stands on top of the words.
mug(n,face){const F=World.P[n]?.faces;if(!F)return null;const i=Math.max(0,F.list.indexOf(face)),c=F.across,r=Math.ceil(F.list.length/c),e=document.createElement('span');e.className='mug';e.style.background=`url(people/${n}/faces.webp) ${i%c/(c-1)*100}% ${(i/c|0)/(r-1||1)*100}%/${c*100}% ${r*100}%`;return e},
// One line at a time, with the two before it still in sight; at the end of a node, her choices.
scene(g,page){const sc=World.W.scene,mk=this.mk,O=World.options(),box=mk('section','card vn',0,page),next=()=>this.next();if(size==='up')resize('mid');
if(sc.said&&!sc.i)mk('p','old','You: '+sc.said,box);for(const l of sc.lines.slice(Math.max(0,sc.i-2),sc.i))mk('p','old',(l[0]?World.first(l[0])+': ':'')+l[1],box);
const l=sc.lines[sc.i];if(l){if(l[0]){const h=mk('p','by',0,box);mk('b',0,World.first(l[0]),h);if(l[2])mk('i',0,' '+l[2],h)}const t=mk('div','said',0,box),m=l[0]&&this.mug(l[0],l[3]);if(m)t.append(m);mk('p',l[0]?'now':'now tell',l[1],t)}
if(O.length){const r=mk('div','answers',0,page);for(const o of O)mk('button',0,o.text,r,()=>this.next(o))}else{box.onclick=next;mk('button','on','Next ▸',mk('div','chips',0,page),next)}},
// ---- calendar: the clock, plans, what repeats, and what is still to come
cal(g,page){const W=World.W,mk=this.mk,d=World.date(),c=mk('section','card',0,page),s=mk('div','chips',0,(mk('h3',0,d.text+', '+d.y,c),c)),wd=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
World.calendar.slots.forEach((n,i)=>mk('span','slot'+(i===World.slot?' on':''),World.calendar.marks[i]+' '+n,s));
const r=mk('div','chips',0,c);mk('button','on','Pass time ▸',r,()=>{World.pass(g);render()});mk('button',0,'Sleep till morning',r,()=>this.sleep(g));mk('p','hint','Time only moves when you say so.',c);
const p=mk('section','card',0,page),E=W.cal.filter(e=>e.g===g).sort((a,b)=>a.t-b.t);mk('h3',0,'My plans',p);
for(const e of E){mk('p',0,(e.state==='yes'?'✓ ':'')+e.title+' · '+this.when(e.t),p);if(e.state==='asked'){const row=mk('div','chips',0,p);mk('button','on','I’ll be there ♡',row,()=>{e.state='yes';World.bump(W.rel[g][e.who],{w:1});render()});mk('button',0,'Can’t make it',row,()=>{e.state='no';W.cal=W.cal.filter(x=>x!==e);render()})}}
if(!E.length)mk('p','hint','Nothing planned. Invitations show up here.',p);
const w=mk('section','card',0,page),B=W.me[g].friends.filter(n=>World.P[n]?.bday);mk('h3',0,'Around town',w);mk('p',0,'GLOSS trend this week: '+World.trend.name,w);for(const[a,b,t]of World.calendar.weekly)mk('p',0,wd[a]+'s, '+World.calendar.slots[b].toLowerCase()+': '+t,w);
if(B.length)mk('p',0,'Birthdays: '+B.map(n=>World.first(n)+' '+World.P[n].bday.join('/')).join(', '),w);
const z=mk('details','card',0,page);mk('summary',0,'Coming soon ✨',z);for(const x of World.soon)mk('p',0,'♡ '+x,z)}};
