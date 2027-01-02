// The PixiePage screens: feed, posts and battles, pages, who is followed, people, the Lobby, alerts. Part of Life; the rules are in social.js.
Object.assign(Life,{
web(g,page){const W=World.W,me=W.me[g],mk=this.mk,v=this.view?.[0]||'feed',n=World.unread(g,false)+me.reqs.length;
for(const[k,t]of[['feed','Feed'],['me','My page'],['people','People'],['lobby','Lobby'],['alerts','Alerts'+(n?' ('+n+')':'')]])el('kinds',t,()=>this.open('web',[k]),k===v);
const top=mk('div','site',0,page);mk('b',0,World.site.name,top);mk('small',0,World.site.tag,top);
if(v==='feed')this.feed(g,page);else if(v==='me')this.who(g,page);else if(v==='who')this.who(this.view[1],page);else if(v==='people')this.people(g,page);else if(v==='alerts')this.alerts(g,page);else if(v==='lobby')this.hall(g,page);
else{const p=W.feed.find(p=>p.id===this.view[1]);p?this.card(p,page):mk('p',0,'That post is gone.',page)}},
feed(g,page){const W=World.W,me=W.me[g],mk=this.mk,row=mk('div','row',0,page),inp=mk('input',0,0,row);inp.placeholder='What’s up, '+World.first(g)+'?';inp.maxLength=140;inp.setAttribute('aria-label','Your status');
mk('button',0,'Post',row,()=>{const t=inp.value.trim();if(t){World.share(g,t);render()}});if(World.entry(g))this.contest(g,page);mk('button','on','Post my outfit ✧',row,()=>{if(World.entry(g)&&World.compete(g))return render();World.share(g,inp.value.trim()||'outfit of the day ✧',S.fits[g]);render()});
const sw=mk('div','chips',0,page);mk('button',this.all?'on':'','Everyone',sw,()=>{this.all=true;render()});mk('button',this.all?'':'on','Friends',sw,()=>{this.all=false;render()});
const L=W.feed.filter(p=>(World.fresh(p.t)||p.battle&&!p.battle.vs[g])&&(this.all||p.by===g||me.friends.includes(p.by))).slice(-30).reverse();for(const p of L)this.card(p,page);if(!L.length)mk('p',0,'Nothing here yet. Pass some time and see who posts ✧',page)},
// The GLOSS challenge, at the top of the feed until she has entered.
contest(g,page){const mk=this.mk,G=World.gloss,c=mk('section','card',0,page),t={event:G.dress},goal=this.glossGoal();mk('h3',0,G.name+' ✧',c);mk('p',0,G.text,c);const n=this.stars(S.fits[g],t,c),r=mk('div','chips',0,c),
b=mk('button','on','Enter this outfit ✧',r,()=>{const p=World.compete(g);if(p)this.open('web',['post',p.id])});b.disabled=!n;mk('button',n?'':'on',n?'Change outfit':'Get dressed ▸',r,()=>this.dress(goal))},
glossGoal(){const G=World.gloss;return{title:G.name.replace('The ','the '),target:{event:G.dress},back:()=>this.open('web',['feed'])}},
// A style battle under someone's outfit: what the challenge wants, how hers does, and a way to go and dress for it. A rival can also be let win.
duel(g,p,tx){const mk=this.mk,b=p.battle,t=World.aimOf(p),v=b.vs[g],n=World.first(p.by),h=mk('p','field',0,tx);mk('b',0,'Style battle ✧ '+(b.name||World.vibes[t.vibe].name),h);for(const k of World.wants(t))Vibe.chip(k,h);if(b.text)mk('p','hint',b.text,tx);
if(v)return void mk('p','win',v[2]?'You let '+n+' have this one.':(v[1]?'You win! ✧ ':'So close. ')+'You '+v[0]+' · '+n+' '+b.score,tx);this.stars(S.fits[g],t,tx);const r=mk('div','chips',0,tx);
mk('button','on','Battle with my outfit ✧',r,()=>{World.battle(g,p);render()});mk('button',0,'Dress for it ▸',r,()=>this.dress({title:b.name||'Style battle',target:t,back:()=>this.open('web',['post',p.id])}));
if(World.P[p.by].rival)mk('button',0,'Let her have this one',r,()=>{World.battle(g,p,1);render()});},
// One post: who, when, her photo if it is an outfit, likes, comments, and a place to answer once. How she means it is the tone.
card(p,box){const g=who,mk=this.mk,c=mk('article','card',0,box),hd=mk('header',0,0,c);hd.append(this.face(p.by,40));mk('button','name',World.name(p.by),hd,()=>this.open('web',['who',p.by]));mk('small',0,this.when(p.t),hd);
const body=mk('div','body',0,c);if(p.fit&&DOLLS[p.by]){const ph=mk('div','photo',0,body),cv=mk('canvas',0,0,ph);ph.style.background=BG[p.bg||0];cv.width=224;cv.setAttribute('role','img');cv.setAttribute('aria-label',World.first(p.by)+'’s outfit');this.snap(cv,p.by,p.fit,this.frame(p.fit))}
else if(p.fit){const l=mk('div','lay',0,body);l.setAttribute('role','img');l.setAttribute('aria-label',World.first(p.by)+'’s outfit: '+Object.values(p.fit).map(i=>ITEM[i]?.label).filter(Boolean).join(', '));for(const id of Object.values(p.fit))if(ITEM[id])l.append(this.lay(id))}
else if(p.pic&&World.P[p.by]){const im=mk('img',0,0,mk('div','photo',0,body));im.src='people/'+p.by+'/'+p.pic+'.webp';im.alt=World.first(p.by)+'’s photo';im.loading='lazy'}
const tx=mk('div','text',0,body);mk('p',0,p.text,tx);mk('button','like'+(p.likes.includes(g)?' on':''),'♥ '+World.hearts(p),tx,()=>{World.heart(g,p);render()}).setAttribute('aria-label','Like, '+World.hearts(p)+' so far');
if(p.battle)this.duel(g,p,tx);else if(p.by===g&&p.fit&&p.stars!=null)mk('p','stars',Vibe.stars(p.stars)+' '+World.says(p.fit),tx);
// Under her own post she can answer each person's comment once.
// Answers sit under the comment they answer, one step in; an answer to an answer names who it is for.
const T=World.threads(p),talk=T.length&&mk('div','talks',0,c);for(const[m,d,i]of T){const l=mk('div','com'+(d?' re':'')+(m.by===g?' mine':''),0,talk),f=this.face(m.by,40),t=(l.append(f),mk('div','t',0,l));mk('b',0,World.first(m.by),t);const w=mk('p',0,0,t);if(d>1)mk('i',0,'@'+World.first(m.to)+' ',w);w.append(m.text);if(!World.answerable(g,p,m))continue;
if(this.re!==p.id+'.'+i){mk('button','mini','Reply',t,()=>{this.re=p.id+'.'+i;render()});continue}
const row=mk('div','reply',0,t),inp=mk('input',0,0,row);inp.placeholder='Answer '+World.first(m.by)+'… then pick how you mean it';inp.maxLength=120;inp.setAttribute('aria-label','Your reply');
for(const t of World.tonesFor(g,m.by))mk('button',0,World.tones[t].label,row,()=>{this.re=null;World.back(g,p,m,t,inp.value.trim());render()})}
// The box to comment opens when she wants it, so the feed stays easy to read.
if(p.by!==g&&!(p.said||[]).includes(g)){if(this.cm!==p.id)return void mk('button','like','💬 Comment',tx,()=>{this.cm=p.id;render()});const row=mk('div','reply',0,c),inp=mk('input',0,0,row);inp.placeholder='Say something… then pick how you mean it';inp.maxLength=120;inp.setAttribute('aria-label','Your comment');
for(const t of World.tonesFor(g,p.by))mk('button',0,World.tones[t].label,row,()=>{World.remark(g,p,t,inp.value.trim());render()})}},
// A page: hers (with everything she can change) or someone else's (with what she has found out so far).
who(id,page){const W=World.W,g=who,mk=this.mk,girl=!!DOLLS[id],p=World.P[id],me=W.me[id],mine=id===g,r=!girl&&W.rel[g][id],my=W.me[g],c=mk('section','card',0,page),hd=mk('div','top',0,c);if(r)World.visit(g,id);
hd.append(this.face(id,64));const t=mk('div','t',0,hd);mk('b',0,World.name(id),t);mk('small',0,girl?(mine?'that’s you ✧':''):p.role+(p.age?' · '+p.age+' · '+p.pron:''),t);
mk('small',0,mine||W.on.includes(id)?'● online now':'☾ away: “'+(girl?me.away:World.away(id))+'”',t);
const F=(k,v)=>{if(!v)return;const f=mk('p','field',0,c);mk('b',0,k,f);f.append(v)},names=l=>l.map(i=>World.interests[i.id||i]).join(', ');
if(girl){F('Mood',me.mood);F('Status',me.status);F('Listening to',me.song);F('About me',me.bio);F('Interests',names(me.interests));F('Known as',(World.sem.traits[World.trait(id)]||World.sem.unknown).title);if(mine){F('Page views',String(me.views));F('Style battles won',String(me.wins||0))}}
if(girl||p.fans)F('Followers',World.fans(id).toLocaleString('en-US')+(mine?' · #'+(World.board().indexOf(g)+1)+' at Westbrook':''));if(mine)this.board(g,page);
else if(!girl){const sh=World.shown(g,id),hid=p.interests.length-sh.length;F('Status',World.status(id));F('About me',p.bio);F('Who I’d like to meet',p.meet);F('Interests',names(sh)+(hid?' · +'+hid+' you don’t know yet':''));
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
if(N.length)mk('button','mini','Clear all',mk('div','chips',0,page),()=>{W.notes=W.notes.filter(n=>!N.includes(n));render()});
for(const n of N){if(day(n.t)!==last)mk('h3','when',last=day(n.t),page);const b=mk('button','line alert'+(n.new?' on':''),0,page,()=>this.go(n)),t=(mk('i',0,SIGN[n.go?.[0]]||'✧',b),mk('span','t',0,b));mk('b',0,n.text.replace(/^[✓✧✎] /,'')+(n.n>1?' ×'+n.n:''),t);mk('small',0,this.when(n.t),t)}
if(!N.length&&!me.reqs.length)mk('p',0,'Nothing new yet. Post something, or pass some time ✧',page);for(const n of N)n.new=0}});
