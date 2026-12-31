// The living world: time, people, how they feel, the feed and what happens next. Rules and saved state only; life.js is the screen.
// Words and facts come from world.json (calendar, tones, homes), people.json (who they are), social.json (posts), talk.json (chat) and story.json (events).
// Saved as S.world: t = parts of a day since the start, feed, me[girl] = her page, rel[girl][person] = how that person feels about her
// {f familiar, t trust, a attraction, w warmth, r rivalry, mem what they remember, know what she learned, said what was asked today},
// bond['a|b'] between two people (with the base it settles back to), chats[girl][person], notes (alerts), cal (plans), flags and done (stories), on (who is online now).
const World={
load(w,p,s,t,y){Object.assign(this,w,{P:p.people,B0:p.bonds,posts:s,lines:t.lines,convs:t.convs,story:y.storylets});this.ids=Object.keys(this.P)},
get W(){return S.world},
// Every girl and person gets their records; someone added in a later version gets theirs the first time the game opens.
start(girls,g){this.girls=girls;const W=S.world??={t:0,rng:20000101,n:0,feed:[],me:{},rel:{},npc:{},bond:{},chats:{},notes:[],cal:[],flags:{},done:{},on:[]};
for(const x of girls){W.me[x]??={bio:'',mood:this.moods[0],status:this.statuses[0],away:'',interests:[],song:this.songs[0],...copy(this.profiles[x]||{}),pic:null,friends:[...this.firstFriends,...girls.filter(o=>o!==x)],asked:{},reqs:[],views:0};W.rel[x]??={};W.chats[x]??={};
for(const n of this.ids){W.rel[x][n]??={f:0,t:0,a:0,w:0,r:0,...this.P[n].start,mem:{},know:[],said:{}};W.chats[x][n]??={log:[],conv:null,wait:[]}}}
for(const n of this.ids)W.npc[n]??={used:[],seen:0};for(const[a,b,v]of this.B0)W.bond[this.key(a,b)]??=this.pair(v);
if(!W.live){W.live=1;this.now(g)}},
// ---- small helpers. The dice are saved with the world, so a save always continues the same way.
rnd(){const W=this.W;let x=W.rng=W.rng+0x6D2B79F5|0;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296},
pick(l){return l[this.rnd()*l.length|0]},
key:(a,b)=>a<b?a+'|'+b:b+'|'+a,
// Two people: how they feel now, and base = where their feelings settle back to. Small things fade; what a story changes moves the base too.
pair(v){const o={aff:40,rom:0,ten:0,...v};return{...o,base:{...o}}},
bond(a,b){return this.W.bond[this.key(a,b)]??=this.pair()},
relax(){for(const b of Object.values(this.W.bond))for(const k in b.base)b[k]+=(b.base[k]-b[k])*.08},
// Trust comes from showing up: the first time she talks to someone each day counts.
met(g,n){const r=this.W.rel[g][n];if(r.said.day!==this.day){r.said.day=this.day;this.bump(r,{t:2})}},
// Feelings about a girl (one-letter names) grow fast at first and slowly once they are strong.
bump(o,d){for(const k in d){const v=o[k]||0;o[k]=Math.max(0,Math.min(100,v+d[k]*(k.length>1||d[k]<0||v<50?1:v<75?.6:.35)))}},
name(x){return DOLLS[x]?.name||this.P[x]?.name||x},first(x){return this.P[x]?.nick||this.name(x).split(' ')[0]},
fill(s,x={}){return s.replace(/\{(\w+)\}/g,(m,k)=>k==='me'?this.first(x.g):k==='g'?x.g:k==='who'?this.first(x.who):k in x?x[k]:m)},
get day(){return this.W.t/4|0},get slot(){return this.W.t%4},
date(t=this.W.t){const[y,m,d]=this.calendar.start,D=new Date(Date.UTC(y,m-1,d+(t/4|0)));return{y:D.getUTCFullYear(),wd:D.getUTCDay(),m:D.getUTCMonth()+1,d:D.getUTCDate(),text:D.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}),slot:this.calendar.slots[t%4],mark:this.calendar.marks[t%4]}},
get trend(){return this.trends[(this.day/7|0)%this.trends.length]},
stage(g,n){const f=this.W.rel[g][n].f;return this.stages.filter(s=>f>=s).length},
status(n){return this.W.npc[n].status||this.P[n].status},
away(n){const L=this.posts.away[n]||['away'];return this.W.npc[n].away||L[(this.day+n.length)%L.length]},
shown(g,n){const r=this.W.rel[g][n];return this.P[n].interests.filter(i=>!i.hide||r.f>=i.hide||r.know.includes(i.id))},
// ---- outfits have a style: words in the names of what she wears (vibes in world.json). People have taste.
vibe(fit){const v={};for(const id of Object.values(fit)){const l=ITEM[id]?.cat!=='Hair'&&ITEM[id]?.label?.toLowerCase();if(l)for(const k in this.vibes)if(this.vibes[k].some(w=>l.includes(w)))v[k]=(v[k]||0)+1}return v},
top(fit){const v=this.vibe(fit);return Object.keys(v).sort((a,b)=>v[b]-v[a])[0]},
taste(n,fit){const v=this.vibe(fit),t=this.P[n].taste||{};let s=0,c=0;for(const k in v){s+=(t[k]??.5)*v[k];c+=v[k]}return c?s/c+(this.top(fit)===this.trend.vibe?.3:0):0},
// ---- how a way of talking lands on one person. The same line warms one and annoys another; flirting before they trust her backfires.
react(g,n,tone){const p=this.P[n],r=this.W.rel[g][n],T=this.tones[tone];if(!p||!T)return'';const m=p.likes?.[tone]??1;
this.met(g,n);if(T.gate&&r.t<(p.pace||0)){this.bump(r,{a:-1,t:-2,f:1});r.mem.toofast=this.W.t;return'toofast'}
if(m<0){this.bump(r,{w:3*m,t:2*m,r:(T.fx.r||0)*-m,f:1});return'bad'}
const fx=m>1&&T.like||T.fx,d={f:1};for(const k in fx)d[k]=(d[k]||0)+fx[k]*m;this.bump(r,d);return m>1.2?'great':'ok'},
// ---- conditions and effects: the two little languages that story.json and talk.json are written in.
test(c,x={}){if(!c)return true;const W=this.W,d=this.date(),w=n=>n==='$who'?x.who:n,A=v=>Array.isArray(v)?v:[v],In=(v,a,b)=>v>=(a??-1e9)&&v<=(b??1e9),me=W.me[x.g];
return Object.entries(c).every(([k,v])=>k==='day'?In(this.day,v[0],v[1]):k==='slot'?v.includes(this.slot):k==='wd'?v.includes(d.wd):
k==='flag'?A(v).every(f=>W.flags[this.fill(f,x)]!=null):k==='no'?A(v).every(f=>W.flags[this.fill(f,x)]==null):
k==='bond'?In(this.bond(w(v[0]),w(v[1]))[v[2]],v[3],v[4]):k==='rel'?!!x.g&&(Array.isArray(v[0])?v:[v]).every(q=>In(W.rel[x.g][w(q[0])][q[1]],q[2],q[3])):
k==='friend'?!!me?.friends.includes(w(v)):k==='nofriend'?!!me&&!me.friends.includes(w(v))&&!me.reqs.includes(w(v)):
k==='mem'?W.rel[x.g]?.[w(v[0])].mem[v[1]]!=null:k==='nomem'?W.rel[x.g]?.[w(v[0])].mem[v[1]]==null:k==='online'?W.on.includes(w(v)):
k==='after'?In(W.t-W.done[this.doneKey(this.story.find(s=>s.id===v[0])||{id:v[0]},x)],v[1]):k==='bday'?this.P[x.who]?.bday?.[0]===d.m&&this.P[x.who].bday[1]===d.d:
k==='single'?!me?.love:false)},
run(ops,x={}){const W=this.W,w=n=>n==='$who'?x.who:n,T=s=>this.fill(s,x),g=x.g;
for(const o of ops||[]){if(o.if&&!this.test(o.if,x))continue;for(const[k,v]of Object.entries(o)){
if(k==='post')x.post=this.post(w(v[0]),T(v[1]),v[2]);
else if(k==='comment'){const p=v[2]?this.last(w(v[2])):x.post;if(p)this.comment(p,w(v[0]),T(v[1]))}
else if(k==='bond'){const b=this.bond(w(v[0]),w(v[1]));this.bump(b,v[2]);this.bump(b.base,Object.fromEntries(Object.entries(v[2]).map(([q,d])=>[q,d/2])))}
else if(k==='set')Object.assign(W.npc[w(v[0])],v[1]);
else if(k==='flag')W.flags[T(v)]=W.t;else if(k==='unflag')delete W.flags[T(v)];
else if(k==='trend')x.post=this.post('gloss',this.trend.text);
else if(!g)continue;   // the rest is about the girl who is playing
else if(k==='rel')this.bump(W.rel[g][w(v[0])],v[1]);
else if(k==='mem')W.rel[g][w(v[0])].mem[v[1]]=W.t;
else if(k==='dm')this.begin(g,w(v[0]),v[1]);
else if(k==='ping'){this.tell(g,w(v),this.pick(this.lines[w(v)].ping));this.note(g,this.first(w(v))+' sent you a message',['chat',w(v)])}
else if(k==='note')this.note(g,T(v[0]),v[1]);
else if(k==='invite')this.invite(g,w(v[0]),T(v[1]),v[2],v[3]);
else if(k==='request'){if(!W.me[g].friends.includes(w(v))&&!W.me[g].reqs.includes(w(v))){W.me[g].reqs.push(w(v));this.note(g,this.first(w(v))+' wants to be friends',['web','alerts'])}}
else if(k==='love'){W.me[g].love=w(v);W.me[g].status='Taken ♡ '+this.first(w(v));W.npc[w(v)].status='Taken ♡ '+this.first(g);this.bump(W.rel[g][w(v)],{a:10,t:5})}}}},
// ---- the feed
post(by,text,more){const W=this.W,p={id:++W.n,by,t:W.t,text,...more,likes:[],com:[]};W.feed.push(p);if(W.feed.length>this.keep.feed)W.feed.shift();return p},
last(by){return[...this.W.feed].reverse().find(p=>p.by===by)},
comment(p,by,text){p.com.push({by,text,t:this.W.t});if(this.girls.includes(p.by)&&this.P[by])this.note(p.by,this.first(by)+' commented on your post',['post',p.id])},
note(g,text,go){const N=this.W.notes;N.push({g,text,go,t:this.W.t,new:1});if(N.length>this.keep.notes)N.shift()},
unread(g,chat){return this.W.notes.filter(n=>n.new&&n.g===g&&(n.go?.[0]==='chat')===chat).length},
// What she does there.
share(g,text,fit){return this.post(g,text,fit&&{fit:copy(fit),bg:S.rooms[g].bg})},
heart(g,p){if(p.likes.includes(g))return;p.likes.push(g);if(this.P[p.by])this.bump(this.W.rel[g][p.by],{f:1})},
// The first comment of the day to someone is the one that lands.
remark(g,p,tone,text){this.comment(p,g,text||this.pick(this.say[tone]));(p.said??=[]).push(g);if(!this.P[p.by])return;const r=this.W.rel[g][p.by];if(r.said.note!==this.day){r.said.note=this.day;this.react(g,p.by,tone)}else this.bump(r,{f:1});if(p.bday){r.mem.bday=this.W.t;this.bump(r,{w:4})}},
visit(g,n){const r=this.W.rel[g][n];if(r&&r.said.visit!==this.day){r.said.visit=this.day;this.bump(r,{f:1})}},
add(g,n){const me=this.W.me[g];if(me.reqs.includes(n))return this.befriend(g,n);me.asked[n]=this.W.t;this.bump(this.W.rel[g][n],{f:2});this.answer()},
befriend(g,n){const me=this.W.me[g];if(!me.friends.includes(n))me.friends.push(n);me.reqs=me.reqs.filter(x=>x!==n);delete me.asked[n];this.bump(this.W.rel[g][n],{f:5,w:3})},
// ---- time. Nothing moves until she passes time or sleeps; then everyone who is online lives a little.
pass(g){this.W.t++;this.now(g)},
sleep(g){do this.pass(g);while(this.slot)},
now(g){const W=this.W,we=[0,6].includes(this.date().wd);W.on=this.ids.filter(n=>this.rnd()<(this.P[n].online[this.slot]??0)*(we?1.15:1));
for(const n of W.on){if(this.rnd()<(this.P[n].chatty??.4))this.update(n);this.browse(n)}
if(!this.slot)this.relax();this.happen(g);this.answer();this.due();for(const x of this.girls)W.me[x].views+=this.rnd()*(W.me[x].friends.length+1)/2|0},
// Someone posts one of their own updates, each once before any repeats.
update(n){const L=this.posts.status[n]||[],u=this.W.npc[n].used,can=()=>L.map((s,i)=>i).filter(i=>!u.includes(i)&&this.test(L[i].if,{who:n}));let ok=can();
if(!ok.length){u.length=0;ok=can()}if(!ok.length)return;const i=this.pick(ok);u.push(i);return this.post(n,L[i].text||L[i])},
// Someone reads what is new since they last looked, and likes or answers what they care about. Friends and crushes get noticed; so do rivals.
browse(n){const W=this.W,p=this.P[n],L=this.posts.comment[n]||{},me=W.npc[n];
for(const q of W.feed.slice(-14)){if(q.id<=me.seen||q.by===n)continue;const girl=this.girls.includes(q.by);let care,kind;
if(p.judge){if(girl&&q.fit&&this.top(q.fit)===this.trend.vibe){this.comment(q,n,this.pick(L.love));q.likes.push(n);W.flags['featured@'+q.by]=W.t;W.me[q.by].views+=20}continue}
if(girl){const r=W.rel[q.by][n],like=q.fit?this.taste(n,q.fit):0;if(!W.me[q.by].friends.includes(n)&&r.f<8&&this.rnd()>.3)continue;
care=.15+r.f/250+r.w/200+r.a/220+r.r/200+Math.max(0,like)*.2;kind=q.fit&&like>=1?'love':r.r>30&&r.r>r.w?'shade':r.a>45&&p.romance?'flirt':'nice';
if(kind==='love'){r.mem.loved_look=W.t;this.bump(r,{a:p.romance?2:0,w:2,f:2})}}
else{const b=this.bond(n,q.by);care=.1+b.aff/170+b.rom/200+b.ten/260;kind=b.ten>40&&b.ten>b.aff-25?'shade':b.rom>40&&this.rnd()<.5?'flirt':b.aff>55?'nice':'tease'}
if(this.rnd()>care)continue;if(kind!=='shade'&&!q.likes.includes(n))q.likes.push(n);
if(this.rnd()>(p.talky??.45)||q.com.some(c=>c.by===n))continue;const pool=L[kind]||L.nice;if(!pool)continue;
this.comment(q,n,this.fill(this.pick(pool),{name:this.first(q.by).toLowerCase(),Name:this.first(q.by)}));
if(girl)this.bump(W.rel[q.by][n],kind==='shade'?{r:2,f:1}:kind==='flirt'?{a:1,f:1}:{f:1});
else this.bump(this.bond(n,q.by),kind==='shade'?{ten:2,aff:-1}:kind==='flirt'?{rom:1}:{aff:1})}
me.seen=W.n},
// Stories from story.json. A chat that is still open is never interrupted by another one.
doneKey(s,x){return s.id+(s.per?'@'+x.g:'')+(s.for?'#'+x.who:'')},
happen(g){const W=this.W;let n=0;
for(const s of this.story)for(const who of s.for?this.ids.filter(i=>s.for==='people'||this.P[i][s.for]):[undefined]){const x={g,who},k=this.doneKey(s,x),last=W.done[k];
if(last!=null&&(!s.every||W.t-last<s.every))continue;if(s.do.some(o=>o.dm&&W.chats[g][o.dm[0]==='$who'?who:o.dm[0]].conv))continue;
if(!this.test(s.if,x)||this.rnd()>(s.chance??1))continue;W.done[k]=W.t;this.run(s.do,x);if(++n>=this.keep.events)return}},
// People who were away answer what she sent, and decide about her friend request, once they are online.
answer(){const W=this.W;for(const g of this.girls){const me=W.me[g];for(const n of W.on){const c=W.chats[g][n];
if(c.wait.length){for(const[k,a]of c.wait.splice(0))this.reply(g,n,k,a);this.note(g,this.first(n)+' wrote back',['chat',n])}
if(me.asked[n]!=null&&W.rel[g][n].f>=(this.P[n].open||0)){this.befriend(g,n);this.note(g,this.first(n)+' added you as a friend ♡',['who',n])}}}},
// ---- plans. An invitation waits for her answer; a plan she said yes to and missed is remembered.
invite(g,n,title,when,conv,yes){const W=this.W;let t=W.t+1;while(t%4!==when.slot||when.wd!=null&&this.date(t).wd!==when.wd)t++;
if(W.cal.some(e=>e.g===g&&e.who===n&&e.t===t))return;W.cal.push({id:++W.n,g,who:n,title,t,conv,state:yes?'yes':'asked'});if(!yes)this.note(g,this.first(n)+' invited you: '+title,['cal'])},
due(){const W=this.W;for(const e of W.cal){if(e.state!=='yes')continue;if(e.t===W.t)this.note(e.g,'It’s time: '+e.title,['chat',e.who]);
else if(e.t<W.t){const r=W.rel[e.g][e.who];r.mem.stoodup=W.t;this.bump(r,{t:-6,w:-3})}}
W.cal=W.cal.filter(e=>e.t>=W.t&&e.state!=='no')},
plan(g,n){return this.W.cal.find(e=>e.g===g&&e.who===n&&e.state==='yes'&&e.t===this.W.t)},
join(g,e){const W=this.W;W.cal=W.cal.filter(x=>x!==e);W.chats[g][e.who].conv=null;W.rel[g][e.who].mem.showed??=W.t;this.begin(g,e.who,e.conv,true)},
// ---- chat. A conversation (talk.json) walks from node to node; outside one, she can bring up a topic once a day.
tell(g,n,text,by=n,auto){const l=this.W.chats[g][n].log;l.push({by,text,t:this.W.t,...auto&&{auto}});if(l.length>this.keep.chat)l.shift()},
begin(g,n,id,quiet){const c=this.W.chats[g][n];if(c.conv)return;c.conv={id,at:this.convs[id].start};this.enter(g,n);if(!quiet)this.note(g,this.first(n)+' is messaging you',['chat',n])},
enter(g,n){const c=this.W.chats[g][n],x={g,who:n};for(;;){const node=this.convs[c.conv.id].nodes[c.conv.at];
for(const l of node.say||[])this.tell(g,n,this.fill(l[0]==='@'?this.lines[n][l.slice(1)]:l,x));this.run(node.fx,x);
if(node.choices?.length)return;if(!node.go){c.conv=null;return}c.conv.at=node.go}},
choices(g,n){const c=this.W.chats[g][n].conv;return c?this.convs[c.id].nodes[c.at].choices.filter(o=>this.test(o.if,{g,who:n})):[]},
choose(g,n,o){const c=this.W.chats[g][n],x={g,who:n};this.tell(g,n,o.text,g);const how=o.tone?this.react(g,n,o.tone):'';this.run(o.fx,x);
let to=how==='toofast'&&o.cold||o.go;if(Array.isArray(to)){to=to.find(q=>typeof q==='string'||this.test(q.if,x));to=to?.to||to}
if(to){c.conv.at=to;this.enter(g,n)}else c.conv=null},
// What she can bring up with this person: [topic, label, choices to pick from].
topics(g,n){const L=this.lines[n]||{},T=[];if(L.hi)T.push(['hi','Say hi',0]);
const ask=this.shown(g,n).filter(i=>L.ask?.[i.id]).map(i=>[i.id,this.interests[i.id]]);if(ask.length)T.push(['ask','Ask about…',ask]);
if(L.compliment)T.push(['compliment','Compliment',0]);if(L.flirt)T.push(['flirt','Flirt',0]);
const gos=Object.keys(L.gossip||{}).map(i=>[i,this.first(i)]);if(gos.length)T.push(['gossip','Gossip about…',gos]);if(L.hang0)T.push(['invite','Invite to hang out',0]);
return T.map(t=>[...t,this.W.rel[g][n].said[t[0]]===this.day])},
speak(g,n,k,a){const W=this.W;W.rel[g][n].said[k]=this.day;this.tell(g,n,this.fill(this.pick(this.say[k]),{arg:k==='ask'?this.interests[a]:a&&this.first(a)}),g);
if(W.on.includes(n))return this.reply(g,n,k,a);W.chats[g][n].wait.push([k,a]);this.tell(g,n,this.away(n),n,1)},
reply(g,n,k,a){const W=this.W,L=this.lines[n],r=W.rel[g][n],st=this.stage(g,n);let t;this.met(g,n);
if(k==='hi'){const m=Object.keys(L.mem||{}).find(q=>r.mem[q]!=null&&!r.said['m'+q]);if(m){r.said['m'+m]=1;t=L.mem[m]}else t=L.hi[st];this.bump(r,{f:2,w:1})}
else if(k==='ask'){t=L.ask[a];if(!r.know.includes(a)){r.know.push(a);this.bump(r,{f:3,t:3})}if(W.me[g].interests.includes(a)&&L.same){t+=' '+L.same;this.bump(r,{w:3})}}
else if(k==='compliment')t=L.compliment[this.react(g,n,'sweet')==='bad'||!st?0:1];
else if(k==='flirt')t=L.flirt[this.react(g,n,'flirty')==='toofast'?0:r.a<45?1:2];
else if(k==='gossip'){if(r.t<20)t=L.nogossip;else{t=L.gossip[a];if(!r.know.includes('~'+a))r.know.push('~'+a);this.bump(r,{f:1})}}
else if(k==='invite'){const yes=r.w+r.a+r.f/2>=45&&!(this.W.t-r.mem.hung<12);t=L.invite[+yes];if(yes)this.invite(g,n,'Hanging out with '+this.first(n),{slot:this.slot<2?2:3},'hang',true)}
this.tell(g,n,this.fill(t,{g,who:n}))}};
