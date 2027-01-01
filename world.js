// The living world: time, people, how they feel, the feed and what happens next. Rules and saved state only; life.js is the screen.
// Words and facts come from world.json (calendar, tones, homes), people.json (who they are), social.json (posts), talk.json (chat), story.json (events),
// places.json (where she can go) and scenes.json (what happens there, written in story/*.txt).
// Saved as S.world: t = parts of a day since the start, feed, me[girl] = her page, rel[girl][person] = how that person feels about her
// {f familiar, t trust, a attraction, w warmth, r rivalry, d dislike (what she did that hurt), p respect, u unfinished business, mem what they remember, know what she learned, said what was asked today},
// bond['a|b'] between two people (with the base it settles back to), chats[girl][person], notes (alerts), cal (plans), flags and done (stories), on (who is online now),
// at (where everyone is right now), scene (the scene she is in the middle of), me[girl].at (where she is; nothing = home),
// queue (things set in motion that happen later), kept[girl] (the memories in her scrapbook).
// me[girl] also holds her semester: rep (how often she talks each way) and buzz (how talked-about she is), top (her Top 8), wall (what people wrote on her page),
// diary (what she wrote, and when), goals (the ones done), been (where she has been). The words for all of it are in semester.json.
const World={
load(w,p,s,t,y,pl,sc,sem){Object.assign(this,w,{sem,P:p.people,B0:p.bonds,posts:s,lines:t.lines,convs:{...t.convs,...sc.chats},story:y.storylets,areas:pl.areas,spots:pl.spots,scenes:sc.scenes,mems:sc.memories||{}});this.ids=Object.keys(this.P)},
get W(){return S.world},
// Every girl and person gets their records; someone added in a later version gets theirs the first time the game opens.
start(girls,g){this.girls=girls;const W=S.world??={t:0,rng:Math.random()*1e9|0,n:0,feed:[],me:{},rel:{},npc:{},bond:{},chats:{},notes:[],cal:[],flags:{},done:{},on:[]};
for(const x of girls){W.me[x]??={bio:'',mood:this.moods[0],status:this.statuses[0],away:'',interests:[],song:this.songs[0],...copy(this.profiles[x]||{}),pic:null,friends:[...this.firstFriends,...girls.filter(o=>o!==x)],asked:{},reqs:[],views:0};W.rel[x]??={};W.chats[x]??={};
for(const n of this.ids)W.rel[x][n]??={f:0,t:0,a:0,w:0,r:0,d:0,p:0,u:0,...this.P[n].start,mem:{},know:[],said:{}};for(const n of[...this.ids,...girls])W.chats[x][n]??={log:[],conv:null,wait:[]}}
for(const n of this.ids)W.npc[n]??={used:[],seen:0};for(const[a,b,v]of this.B0)W.bond[this.key(a,b)]??=this.pair(v);
for(const x of girls){W.me[x]={bag:{},gave:0,rep:{},buzz:0,top:[],wall:[],diary:[],goals:{},been:[],...W.me[x]};W.me[x].fans??=this.pop.start+Math.round(this.fame(x)*this.pop.buzz)}W.room??=[];W.eggs??={};W.owned??=[];
// gems arrived later than some saves: what she had already done counts
W.gems??=this.gems.start+girls.reduce((n,x)=>n+Object.keys(W.me[x].goals).length*this.gems.goal/2+Object.keys(W.kept?.[x]||{}).length*this.gems.memory/2,0);
if(!W.rivals){W.rivals=1;const B=(a,b,v)=>{const o=this.bond(a,b);o.rom=v;o.base.rom=v};B('nori','mika',0);B('julian','nori',Math.max(35,this.bond('julian','nori').rom));B('dex','mika',Math.max(25,this.bond('dex','mika').rom))}
W.at??={};W.queue??=[];W.kept??={};
// a memory whose scene she already lived through in an older version goes in her scrapbook now
for(const x of girls){W.kept[x]??={};for(const i in this.mems){const t=W.done['scene:'+this.mems[i].saw+'@'+x];if(t!=null)W.kept[x][i]??=t}}if(!W.live){W.live=1;this.now(g)}if(!W.out){W.out=1;this.wake();this.roam()}this.crowd()},
// ---- small helpers. The dice are saved with the world, so a save always continues the same way.
rnd(){const W=this.W;let x=W.rng=W.rng+0x6D2B79F5|0;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296},
pick(l){return l[this.rnd()*l.length|0]},
key:(a,b)=>a<b?a+'|'+b:b+'|'+a,
// Two people: how they feel now, and base = where their feelings settle back to. Small things fade; what a story changes moves the base too.
pair(v){const o={aff:40,rom:0,ten:0,...v};return{...o,base:{...o}}},
bond(a,b){return this.W.bond[this.key(a,b)]??=this.pair()},
// Every morning: people cool off a little, and someone she has not talked to for days starts to lose interest.
relax(){for(const b of Object.values(this.W.bond))for(const k in b.base)b[k]+=(b.base[k]-b[k])*.08;
for(const g of this.girls)for(const n of this.ids){const r=this.W.rel[g][n];if(r.d>0)r.d=Math.max(0,r.d-1.5);if(r.a>0&&this.day-(r.said.day??this.day)>5)this.bump(r,{a:-1,u:.5})}},
// The like bar: warmth minus what she did that hurt, from -100 to 100.
like(g,n){const r=this.W.rel[g][n];return Math.round((r.w||0)-(r.d||0))},
// Trust comes from showing up: the first time she talks to someone each day counts.
met(g,n){const r=this.W.rel[g][n],k=this.trait(g);if(r.said.day!==this.day){r.said.day=this.day;this.bump(r,{t:2})}
// her reputation gets there before she does: the first time, they already have an opinion
if(k&&r.mem.heard==null){r.mem.heard=this.W.t;const v=((this.P[n].likes?.[k]??1)-1)*8;this.bump(r,{[v<0?'d':'w']:Math.abs(v),f:Math.min(8,this.fame(g)/6)})}},
// ---- what to do next. Three little things a day (daily in semester.json), marked as she does them.
dailies(g){const me=this.W.me[g],D=this.sem.daily;if(me.today?.day!==this.day){const i=this.day*3%D.length;me.today={day:this.day,pick:[0,1,2].map(k=>D[(i+k)%D.length].id),done:{}}}return me.today},
did(g,id,n=1){const T=this.dailies(g);if(!T.pick.includes(id)||T.done[id]===true)return;T.done[id]=(T.done[id]||0)+1;if(T.done[id]<n)return;T.done[id]=true;const all=T.pick.every(k=>T.done[k]===true);this.earn(this.gems.daily+(all?this.gems.alldaily:0))},
// Scenes waiting to happen: id, who, where, and the part of today they can happen in. What depends on who is around right now is left out of the check.
leads(g){const d=this.date().wd,out=[];for(const id in this.scenes){const q=this.scenes[id],last=this.W.done['scene:'+id+'@'+g],n=q.cast[0],p=this.spots[q.place];
if(!p||!['talk','chance'].includes(q.kind)||last!=null&&!(q.every&&this.W.t-last>=q.every))continue;const{slot,wd,at,online,mood,...rest}=q.if||{};if(wd&&!wd.includes(d)||!this.test(rest,{g,who:n}))continue;
for(let s=this.slot;s<4;s++){if(slot&&!slot.includes(s)||p.open&&!p.open[s])continue;const here=q.any||q.cast.every(c=>s===this.slot?this.W.at[c]===q.place:(this.P[c].at?.[q.place]?.[s]||0)>0);if(here){out.push({id,who:n,place:q.place,slot:s});break}}}
return out.sort((a,b)=>a.slot-b.slot)},
// Her next steps, most pressing first. Each one: t what, s why or where, and how the button gets her there (go = a tab and view, or lead / plan).
agenda(g){const W=this.W,me=W.me[g],A=[],f=n=>this.first(n);if(W.scene)A.push({t:'Finish what you started',s:this.scenes[W.scene.id].title||'You’re in the middle of a conversation',go:['out']});const bf=!W.scene&&this.open(g,'home','bestie')[0];if(bf)A.push({t:this.scenes[bf].title,s:'The girls are coming over',hot:1,play:bf});
for(const e of W.cal)if(e.g===g&&e.state==='yes'&&e.t===W.t)A.push({t:'It’s time: '+e.title,s:'Happening right now',plan:e,hot:1});
for(const e of W.cal)if(e.g===g&&e.state==='asked')A.push({t:'Answer '+f(e.who)+'’s invitation',s:e.title,go:['cal']});
for(const n in W.chats[g])if(W.chats[g][n].conv&&this.choices(g,n).length)A.push({t:f(n)+' is waiting for your answer',s:'In Chat',who:n,go:['chat','chat',n]});
if(me.reqs.length)A.push({t:f(me.reqs[0])+' wants to be friends',s:'Accept the request',who:me.reqs[0],go:['web','who',me.reqs[0]]});
const L=this.leads(g),hid=l=>this.P[l.who]?.secret?.includes(l.place),seen=new Set;for(const l of L){if(seen.has(l.who))continue;seen.add(l.who);const now=l.slot===this.slot,p=this.spots[l.place].name,any=this.scenes[l.id].any;
A.push({t:any||hid(l)?'Something’s happening at '+p:f(l.who)+(now?' has something to say':' will be around later'),s:(any||hid(l)?'':p+' · ')+(now?'right now':this.calendar.slots[l.slot].toLowerCase()),who:any||hid(l)?null:l.who,lead:l})}
// With no story waiting, there is always somebody to spend time with: whoever she is closest to who is around today and has not been seen yet.
const ch=this.chapter(g),G=this.sem.goals.filter(q=>q.ch===ch&&me.goals[q.id]==null),goal=q=>({t:q.text,s:q.hint,gem:this.gems.goal,go:q.go.map(x=>x==='$me'?g:x)}),pal=this.company(g);
A.push(...G.filter(q=>!q.wait).map(goal));if(pal)A.push(pal);
if(this.slot>2)A.push({t:'Call it a night',s:'Sleep till morning. New day, new things to do.',sleep:1});A.push(...G.filter(q=>q.wait).map(goal));
if(!pal&&this.slot<3)A.push({t:'Nobody’s around just now',s:'Let some time go by and see who turns up',wait:1});return A},
company(g){const W=this.W,B=n=>{const r=W.rel[g][n];return r.f+r.a*2+r.w},N=this.ids.filter(n=>this.P[n].at&&W.rel[g][n].f>=5&&this.like(g,n)>=0&&W.rel[g][n].said.seen!==this.day).sort((a,b)=>B(b)-B(a));
for(let s=this.slot;s<4;s++)for(const n of N){const p=s===this.slot?W.at[n]:Object.entries(this.P[n].at).filter(([,c])=>c[s]>=.3).sort((a,b)=>b[1][s]-a[1][s])[0]?.[0];if(!p||this.P[n].secret?.includes(p)||this.spots[p].open&&!this.spots[p].open[s])continue;
const r=W.rel[g][n],up=this.stages.find(x=>r.f<x),left=up?Math.ceil((up-r.f)/6):0;return{t:'Spend time with '+this.first(n),s:this.spots[p].name+' · '+(s===this.slot?'right now':this.calendar.slots[s].toLowerCase())+(up&&left<9?' · close to “'+this.stageNames[this.stages.indexOf(up)+1]+'”':''),who:n,lead:{who:n,place:p,slot:s}}}return null},
// The next thing in her calendar that she has said yes to.
ahead(g){const e=this.W.cal.filter(e=>e.g===g&&e.state==='yes'&&e.t>this.W.t).sort((a,b)=>a.t-b.t)[0];if(!e)return'';const d=(e.t>>2)-this.day;return e.title+' · '+(d?d===1?'tomorrow':'in '+d+' days':'later today')},
// Following a lead: wait for the right part of the day if need be, and they are there when she arrives.
follow(g,l){const W=this.W;if(W.scene)return;while(this.slot<l.slot)this.pass(g);if(W.scene||W.cal.some(e=>e.g===g&&e.state==='yes'&&e.t===W.t))return;const q=this.scenes[l.id];for(const c of q?q.cast:[l.who])W.at[c]=l.place;const me=W.me[g];me.at=l.place;me.came=l.place+W.t;if(!me.been.includes(l.place))me.been.push(l.place);if(!q)W.rel[g][l.who].said.seen=this.day;else if(this.test(q.if,{g,who:l.who}))this.play(g,l.id,l.who)},
// ---- gems (gems, gifts in world.json): one purse for all three girls. W.owned = special pieces she has bought. The screen shows what just came in (W.gained).
earn(n){const W=this.W;if(!n)return;W.gems+=n;W.gained=(W.gained||0)+n},
spend(n){if(this.W.gems<n)return false;this.W.gems-=n;return true},
locked(id){return!!ITEM[id].gems&&!this.W.owned.includes(id)},
own(id){if(this.locked(id)&&this.spend(ITEM[id].gems))this.W.owned.push(id);return!this.locked(id)},
buy(g,k){const B=this.W.me[g].bag;if(!this.spend(this.gifts[k].price))return false;B[k]=(B[k]||0)+1;return true},
// How a present goes down: what they love, what falls flat, otherwise whether it suits an interest. The same thing twice is worth half. One a day counts.
give(g,n,k){const me=this.W.me[g],r=this.W.rel[g][n],p=this.P[n],G=this.gifts[k],L=this.lines[n]?.gift,had=(r.gifts??=[]).includes(k),h=p.gifts?.love.includes(k)?2:p.gifts?.no.includes(k)?0:p.interests.some(i=>G.fits.includes(i.id))?2:1,x=(had||r.said.given===this.day)?.4:1;
r.said.given=this.day;r.gifts.push(k);r.mem.gift_from_you=this.W.t;me.gave++;this.met(g,n);const d=[{w:1,f:1},{w:4,f:2},{w:8,t:4,f:3,d:-4,u:-6,...p.romance&&r.t>=(p.pace||0)?{a:4}:{}}][h];this.bump(r,Object.fromEntries(Object.entries(d).map(([q,v])=>[q,v*x])));
return L?L[had?3:2-h]:h?'Thank you!! ♡':'Oh! Um. Thank you.'},
// ---- her semester (semester.json). What she is known for is the way she talks most; how known is her buzz, her style wins and her page views.
trait(g){if(this.W.flags['bully@'+g]!=null)return'mean';const R=this.W.me[g].rep,k=Object.keys(this.sem.traits).sort((a,b)=>(R[b]||0)-(R[a]||0))[0];return(R[k]||0)>=this.sem.known?k:''},
fame(g){const me=this.W.me[g];return Math.round(me.buzz+(me.wins||0)*4+me.views/25)},
// ---- followers (pop in world.json, fans and clout in people.json): how popular anyone at Westbrook is. Hers grow with outfits that commit to a look, battles, goals and drama.
// Hearts on a post follow from it: the people she knows, plus a share of whoever follows the page.
fans(x){return this.girls.includes(x)?this.W.me[x].fans:(this.P[x]?.fans||0)+(this.W.npc[x]?.fans||0)},
grow(g,n){const W=this.W,me=W.me[g],was=me.fans;me.fans=Math.max(0,was+Math.round(n));W.grew=(W.grew||0)+me.fans-was;const m=this.pop.marks.find(q=>was<q&&me.fans>=q);if(m)this.note(g,'✧ '+m+' followers. Westbrook is watching',['who',g])},
board(){return[...this.ids.filter(n=>this.P[n].fans&&!this.P[n].page),...this.girls].sort((a,b)=>this.fans(b)-this.fans(a))},
hearts(p){return p.likes.length+Math.round(this.fans(p.by)*this.pop.like*(p.fit?1.5:1)*(1+(p.stars||0)/3)*(.6+p.id%5/10)*Math.min(1,(this.W.t-p.t+1)/3))},
// ---- dressing for something. A target is {event} (an occasion) or {vibe} (one style). An outfit answers it with 0 to 3 stars
// (stars in world.json: enough cues in the right styles, and a big enough share of the whole look). A piece from a section made for the occasion counts extra.
wants(t){return t.vibe?[t.vibe]:this.occasions[t.event]||[]},
aim(fit,t){const v=this.vibe(fit),ok=this.wants(t);let n=0,all=0;for(const k in v){all+=v[k];if(ok.includes(k))n+=v[k]}
for(const i of Object.values(fit))if(t.event&&this.ranges[ITEM[i]?.line]?.for.includes(t.event)){n+=2;all+=2}return{n,share:all?n/all:0}},
level(fit,t){const a=this.aim(fit,t);return this.stars.filter(([n,s])=>a.n>=n&&a.share>=s).length},
// A chapter is finished when enough of its goals are; the story then moves on by itself.
chapter(g){const G=this.W.me[g].goals,C=this.sem.chapters,i=C.findIndex((c,i)=>this.sem.goals.filter(q=>q.ch===i&&G[q.id]!=null).length<c.need);return i<0?C.length-1:i},
count(g,k){const W=this.W,me=W.me[g],R=Object.entries(W.rel[g]).filter(([n])=>!this.P[n].page),N=f=>R.filter(([n,r])=>f(r,n)).length;
return k==='pals'?me.friends.filter(n=>this.lines[n]&&n!=='pixie').length:k==='been'?me.been.length:k==='irl'?N(r=>r.said.irl!=null):k==='shared'?me.shared|0:k==='mems'?Object.keys(W.kept[g]||{}).length:
k==='wall'?me.wall.length:k==='bowed'?me.bowed|0:k==='wins'?me.wins|0:k==='bully'?me.bully||0:k==='stars'?[...W.feed].reverse().find(p=>p.by===g&&p.fit)?.stars|0:k==='fans'?me.fans:k==='top'?!!me&&me.top.length:k==='did'?N(r=>r.mem.did!=null):k==='gave'?me.gave|0:k==='eggs'?Object.keys(W.eggs).length:k==='close'?N(r=>r.f>=this.stages[1]):k==='knows'?Math.max(0,...R.map(([n,r])=>r.know.filter(x=>this.interests[x]).length)):
k==='ranked'?N((r,n)=>this.lines[n]?.top&&this.tops(n,g).indexOf(g)>=0):k==='signed'?N((r,n)=>this.sign(g,n)):0},
// Goals tick themselves off and she writes in her diary when something worth writing about has happened.
journal(g){const W=this.W,me=W.me[g],x={g},ch=this.chapter(g);let n=0;
for(const q of this.sem.goals)if(q.ch<=ch&&me.goals[q.id]==null&&this.test(q.if,x)){me.goals[q.id]=W.t;me.buzz+=2;this.grow(g,this.pop.goal);this.earn(this.gems.goal);this.note(g,'✓ '+q.text+' · +'+this.gems.goal+' 💎',['room','diary','goals'])}
if(this.chapter(g)>ch)this.earn(this.gems.chapter);if(this.chapter(g)>ch)this.note(g,'✧ New chapter: '+this.sem.chapters[this.chapter(g)].title,['room','diary','goals']);
for(const e of this.sem.entries)if(n<2&&!me.diary.some(d=>d[1]===e.id)&&this.test(e.if,x)){me.diary.push([W.t,e.id]);n++}
if(n)this.note(g,'You wrote in your diary ✎',['room','diary'])},
// His top friends, with her in it once she matters to him as much as his own people do.
tops(n,g){const W=this.W,r=W.rel[g][n],sc=x=>{if(x===g)return r.w*.6+r.a*.5+r.t*.3-r.d;const b=this.bond(n,x);return b.aff+b.rom};
return[...this.ids.filter(x=>x!==n&&!this.P[x].page&&W.bond[this.key(n,x)]),...(r.f>=this.stages[0]?[g]:[])].sort((a,b)=>sc(b)-sc(a)).slice(0,4)},
// Her own Top 8 is public. People notice where they are in it, and when they stop being in it (top and wall lines in talk.json).
wall(g,n,text){const me=this.W.me[g];me.wall.push({by:n,text:this.fill(text,{g,who:n}),t:this.W.t});if(me.wall.length>12)me.wall.shift();this.note(g,this.first(n)+' wrote on your page',['who',g])},
rank(g){const W=this.W,me=W.me[g];for(const n of me.friends){const r=W.rel[g][n],L=this.lines[n]||{},T=L.top,i=me.top.indexOf(n);if(!r||this.P[n].page)continue;const s=this.stage(g,n);
if(L.wall&&s>=2&&(r.mem.wall|0)<s-1){r.mem.wall=s-1;this.wall(g,n,L.wall[s-2])}if(!T)continue;
if(i>=0&&r.mem.top==null){r.mem.top=W.t;this.bump(r,{w:4,a:!i&&this.P[n].romance?3:0});this.wall(g,n,T[i?1:0])}
else if(i<0&&r.mem.top!=null){delete r.mem.top;r.mem.cut=W.t;this.bump(r,{d:5,u:4});this.wall(g,n,T[2])}
else if(i<0&&me.top.length>=4&&s>=3&&r.mem.snub==null){r.mem.snub=W.t;this.bump(r,{u:4});this.wall(g,n,T[3])}
if(me.love===n&&me.top.length&&i&&r.mem.second==null){r.mem.second=W.t;this.bump(r,{u:5,t:-3})}}},
// What someone writes in her yearbook depends on where the two of them ended up (sign in semester.json).
sign(g,n){const r=this.W.rel[g][n],S=this.sem.sign,k=this.W.me[g].love===n?'love':this.P[n].romance&&r.a>=45?'crush':this.like(g,n)<-10||r.u>=35?'cold':r.f>=this.stages[1]?'close':r.f>=this.stages[0]?'friend':'';return k&&S[n]?S[n][k]||S.any[k]:''},
// Feelings about a girl (one-letter names) grow fast at first and slowly once they are strong.
bump(o,d){for(const k in d){const v=o[k]||0;o[k]=Math.max(0,Math.min(100,v+d[k]*(k.length>1||d[k]<0||v<50?1:v<75?.6:.35)))}},
name(x){return DOLLS[x]?.name||this.P[x]?.name||x},first(x){return this.P[x]?.nick||this.name(x).split(' ')[0]},
fill(s,x={}){return s.replace(/\{(\w+)\}/g,(m,k)=>k==='me'?this.first(x.g):k==='g'?x.g:k==='who'?this.first(x.who):k in x?x[k]:m)},
get day(){return this.W.t/4|0},get slot(){return this.W.t%4},
date(t=this.W.t){const[y,m,d]=this.calendar.start,D=new Date(Date.UTC(y,m-1,d+(t/4|0)));return{y:D.getUTCFullYear(),wd:D.getUTCDay(),m:D.getUTCMonth()+1,d:D.getUTCDate(),text:D.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}),slot:this.calendar.slots[t%4],mark:this.calendar.marks[t%4]}},
get trend(){return this.trends[(this.day/7|0)%this.trends.length]},
stage(g,n){const f=this.W.rel[g][n].f;return this.stages.filter(s=>f>=s).length},
status(n){return this.W.npc[n].status||this.P[n].status},
away(n){const L=this.posts.away[n]||['away'];return this.W.npc[n].away||this.spots[this.W.at[n]]?.away||L[(this.day+n.length)%L.length]},
shown(g,n){const r=this.W.rel[g][n];return this.P[n].interests.filter(i=>!i.hide||r.f>=i.hide||r.know.includes(i.id))},
// ---- outfits have a style: what each piece says (vibes in wardrobe.json), added up. People have taste.
vibe(fit){const v={};for(const id of Object.values(fit)){const c=ITEM[id]?.vibes;for(const k in c)v[k]=(v[k]||0)+c[k]}return v},
top(fit){return this.mix(fit)[0]?.[0]},
taste(n,fit){const v=this.vibe(fit),t=this.P[n].taste||{};let s=0,c=0;for(const k in v){s+=(t[k]??.5)*v[k];c+=v[k]}return c?s/c+(this.top(fit)===this.trend.vibe?.3:0):0},
// ---- dressing for it. A place has a look (wear in places.json names an occasion in world.json) and whoever she meets there has taste. Both count, once a day per person:
// dressed right, they warm to her; dressed wrong, they say so (fit in talk.json), the first time they speak.
// What a whole outfit says: each style's share, strongest first; that in words; and the occasions it suits.
mix(fit){const v=this.vibe(fit),all=Object.values(v).reduce((a,b)=>a+b,0);return Object.entries(v).sort((a,b)=>b[1]-a[1]).map(([k,n])=>[k,n/all])},
says(fit){const[a,b]=this.mix(fit),n=q=>this.vibes[q[0]].name;return!a?'nothing much yet':!b||b[1]<.12?'all '+n(a):b[1]>a[1]*.75?n(a)+' meets '+n(b):n(a)+' with a little '+n(b)},
suited(fit){return Object.keys(this.occasionNames).filter(o=>this.right(fit,o))},
// Right for an occasion: the style she mostly reads as suits it, or something she has on was made for it (ranges in world.json). The closet's filter asks the same of one piece.
right(fit,o){return this.occasions[o].includes(this.top(fit))||Object.values(fit).some(i=>this.ranges[ITEM[i]?.line]?.for.includes(o))},
code(s){return this.occasions[this.spots[s]?.wear]||[]},
wearing(g){return this.vibes[this.top(S.fits[g])]?.name||'nothing special'},
suits(g,s){const o=this.spots[s]?.wear;return!o||this.test({dressed:o},{g})},
fit(g,n,s){const r=this.W.rel[g][n],me=this.W.me[g];if(!r||r.said.fit===this.day)return'';r.said.fit=this.day;const o=this.spots[s]?.wear,st=o?this.level(S.fits[g],{event:o}):-1,like=this.taste(n,S.fits[g]),v=(st>1?1:st?0:-1)+(like>=1?1:like<.45?-1:0);
if(v)this.bump(r,v>0?{w:1+Math.max(1,st),p:1,a:st>2&&this.P[n].romance&&this.stage(g,n)?1:0}:{w:-1});if(st>0&&me.styled!==this.day){me.styled=this.day;this.earn(this.gems.stars[st]);this.grow(g,this.pop.stars[st]/2)}
return v>0?'yes':v<0?'no':this.known(g)&&this.rnd()<.6?'star':''},
known(g){return this.W.flags['entourage@'+g]!=null||this.fans(g)>=this.pop.big/2},
// ---- how a way of talking lands on one person. The same line warms one and annoys another; flirting before they trust her backfires.
react(g,n,tone){const p=this.P[n],r=this.W.rel[g][n],T=this.tones[tone],R=this.W.me[g].rep;if(!p||!T)return'';if(this.sem.traits[tone])R[tone]=(R[tone]||0)+1;const m=(p.likes?.[tone]??1)*(p.moods?.[this.W.npc[n].mood]?.tones?.[tone]??1);
this.met(g,n);if(T.gate&&r.t<(p.pace||0)){this.bump(r,{a:-1,t:-2,f:1,d:3});r.mem.toofast=this.W.t;return'toofast'}
if(m<0){this.bump(r,{w:3*m,t:2*m,d:-7*m,r:(T.fx.r||0)*-m,f:1});r.mem.hurt=this.W.t;return'bad'}
const fx=m>1&&T.like||T.fx,d={f:1},shy=Object.entries(p.wary||{}).reduce((a,[k,v])=>this.W.flags[k+'@'+g]!=null?a*v:a,1);for(const k in fx)d[k]=(d[k]||0)+fx[k]*m*(fx[k]>0?shy:1);this.bump(r,d);if(d.d>0){r.mem.hurt=this.W.t;return'bad'}return m>1.2?'great':'ok'},
// ---- conditions and effects: the two little languages that story.json and talk.json are written in.
test(c,x={}){if(!c)return true;const W=this.W,d=this.date(),w=n=>n==='$who'?x.who:n,A=v=>Array.isArray(v)?v:[v],In=(v,a,b)=>v>=(a??-1e9)&&v<=(b??1e9),me=W.me[x.g];
return Object.entries(c).every(([k,v])=>k==='day'?In(this.day,v[0],v[1]):k==='slot'?v.includes(this.slot):k==='wd'?v.includes(d.wd):
k==='flag'?A(v).every(f=>W.flags[this.fill(f,x)]!=null):k==='no'?A(v).every(f=>W.flags[this.fill(f,x)]==null):
k==='bond'?In(this.bond(w(v[0]),w(v[1]))[v[2]],v[3],v[4]):k==='rel'?!!x.g&&(Array.isArray(v[0])?v:[v]).every(q=>In(W.rel[x.g][w(q[0])][q[1]]||0,q[2],q[3])):k==='like'?!!x.g&&In(this.like(x.g,w(v[0])),v[1],v[2]):
k==='other'?!!x.g&&this.ids.some(n=>n!==w(v[0])&&this.P[n].romance&&(W.rel[x.g][n][v[1]]||0)>=v[2]):
k==='friend'?!!me?.friends.includes(w(v)):k==='nofriend'?!!me&&!me.friends.includes(w(v))&&!me.reqs.includes(w(v)):
k==='mem'?W.rel[x.g]?.[w(v[0])].mem[v[1]]!=null:k==='nomem'?W.rel[x.g]?.[w(v[0])].mem[v[1]]==null:k==='online'?W.on.includes(w(v)):
k==='after'?In(W.t-W.done[this.doneKey(this.story.find(s=>s.id===v[0])||{id:v[0]},x)],v[1]):k==='bday'?this.P[x.who]?.bday?.[0]===d.m&&this.P[x.who].bday[1]===d.d:
k==='wear'?A(v).includes(this.top(S.fits[x.g])):k==='has'?A(v).every(c=>c==='Makeup'?Object.values(S.fits[x.g].Makeup||{}).some(Boolean):Object.values(S.fits[x.g]).some(i=>ITEM[i]?.cat===c)):
k==='mood'?W.npc[w(v[0])].mood===v[1]:k==='saw'?A(v).every(s=>W.done['scene:'+s+'@'+x.g]!=null):k==='nosaw'?A(v).every(s=>W.done['scene:'+s+'@'+x.g]==null):
k==='dressed'?A(v).some(o=>this.right(S.fits[x.g],o)):k==='kept'?A(v).every(i=>W.kept[x.g]?.[i]!=null):
k==='rep'?!!me&&In(v[0]==='buzz'?this.fame(x.g):me.rep[v[0]]||0,v[1],v[2]):k==='known'?!!me&&A(v).includes(this.trait(x.g)):k==='count'?!!me&&In(this.count(x.g,v[0]),v[1],v[2]):k==='chapter'?!!me&&In(this.chapter(x.g),v[0],v[1]):k==='top'?!!me&&me.top.includes(w(v)):
k==='know'?!!x.g&&W.rel[x.g][w(v[0])].know.includes(v[1]):k==='with'?me?.love===w(v):k==='me'?A(v).includes(x.g):k==='notme'?!A(v).includes(x.g):k==='without'?me?.love!==w(v):k==='at'?W.at[w(v[0])]===v[1]:k==='ahead'?!!me&&this.fans(x.g)>this.fans(w(v)):k==='single'?!me?.love:k==='taken'?!!me?.love:false)},
run(ops,x={}){if(x.re)return;const W=this.W,p=x.g?this.pal(x.g):n=>n,w=n=>n==='$who'?x.who:p(n),T=s=>this.fill(s,x),g=x.g;
for(const o of ops||[]){if(o.if&&!this.test(o.if,x))continue;for(const[k,v]of Object.entries(o)){
if(k==='post')x.post=this.post(w(v[0]),T(v[1]),v[2]);
else if(k==='comment'){const q=v[2]?this.last(w(v[2])):x.post;if(q)this.comment(q,w(v[0]),v[1][0]==='@'?this.pick(this.lines[w(v[0])][v[1].slice(1)]):T(v[1]))}
else if(k==='bond'){const b=this.bond(w(v[0]),w(v[1]));this.bump(b,v[2]);this.bump(b.base,Object.fromEntries(Object.entries(v[2]).map(([q,d])=>[q,d/2])))}
else if(k==='set')Object.assign(W.npc[w(v[0])],v[1]);
else if(k==='flag')W.flags[T(v)]=W.t;else if(k==='unflag')delete W.flags[T(v)];
else if(k==='trend')x.post=this.post('gloss',this.trend.text);
else if(k==='word'){const ok=W.flags.whispers_on!=null&&W.flags.whispers_end==null,L=(g?this.gossip(g,W.flags.whispers_kind!=null):[]).filter(q=>!W.feed.some(p=>p.text.includes(q.text)));if(L.length){x.post=this.post(ok?'whispers':'cruz',(ok?'overheard: ':'heard at the door last nite: ')+this.pick(L).text);this.note(g,(ok?'westbrook_whispers':'Cruz')+' posted about you…',['post',x.post.id])}}
else if(k==='fitcheck'){if(W.battles!==false)x.post=this.fitcheck()}
else if(k==='mood')W.npc[w(v[0])].mood=v[1];
else if(!g)continue;   // the rest is about the girl who is playing
else if(k==='rel')this.bump(W.rel[g][w(v[0])],v[1]);
else if(k==='mem')W.rel[g][w(v[0])].mem[v[1]]=W.t;else if(k==='rep')for(const q in v)q==='buzz'?(W.me[g].buzz+=v[q],this.grow(g,v[q]*this.pop.buzz)):W.me[g].rep[q]=(W.me[g].rep[q]||0)+v[q];else if(k==='fans')this.grow(g,v);
else if(k==='know'){const K=W.rel[g][w(v[0])].know;if(!K.includes(v[1]))K.push(v[1])}
else if(k==='meet')this.ask(g,w(v[0]),false,v[1]);
else if(k==='later')W.queue.push({t:W.t+v[0],g,who:x.who,do:v[1]});else if(k==='keep')for(const x of this.scenes[W.scene?.id]?.shared?this.girls:[g])this.hold(x,v);else if(k==='gems')this.earn(v);
else if(k==='dm')this.begin(g,w(v[0]),v[1]);
else if(k==='ping'){this.tell(g,w(v),this.pick(this.lines[w(v)].ping));this.note(g,this.first(w(v))+' sent you a message',['chat',w(v)])}
else if(k==='note')this.note(g,T(v[0]),v[1]);
else if(k==='invite')this.invite(g,w(v[0]),T(v[1]),v[2],v[3]);
else if(k==='request'){if(!W.me[g].friends.includes(w(v))&&!W.me[g].reqs.includes(w(v))){W.me[g].reqs.push(w(v));this.note(g,this.first(w(v))+' wants to be friends',['web','alerts'])}}
else if(k==='unfriend'){const me=W.me[g];if(me.friends.includes(w(v))){me.friends=me.friends.filter(q=>q!==w(v));this.note(g,this.first(w(v))+' removed you from their friends',['who',w(v)])}}
else if(k==='love'){W.me[g].love=w(v);W.me[g].status='Taken ♡ '+this.first(w(v));W.npc[w(v)].status='Taken ♡ '+this.first(g);this.bump(W.rel[g][w(v)],{a:10,t:5})}}}},
// ---- the feed
post(by,text,more){const W=this.W,p={id:++W.n,by,t:W.t,text,...more,likes:[],com:[]};W.feed.push(p);if(W.feed.length>this.keep.feed)W.feed.shift();return p},
last(by){return[...this.W.feed].reverse().find(p=>p.by===by)},
comment(p,by,text){p.com.push({by,text,t:this.W.t});if(this.girls.includes(p.by)&&by!==p.by)this.note(p.by,this.first(by)+' commented on your post',['post',p.id])},
note(g,text,go){const N=this.W.notes,same=N.find(n=>n.new&&n.g===g&&n.text===text);if(same){same.n=(same.n||1)+1;same.t=this.W.t;same.go=go;return}N.push({g,text,go,t:this.W.t,new:1});if(N.length>this.keep.notes)N.shift()},
unread(g,chat){return this.W.notes.filter(n=>n.new&&n.g===g&&(n.go?.[0]==='chat')===chat).length},
// What she does there.
share(g,text,fit){const me=this.W.me[g];if(!fit)return this.post(g,text);this.did(g,'look');me.shared=(me.shared|0)+1;const stars=this.level(fit,{vibe:this.top(fit)});
if(me.posted!==this.day){me.posted=this.day;this.grow(g,this.pop.stars[stars]+(this.top(fit)===this.trend.vibe?this.pop.trend:0))}return this.post(g,text,{fit:copy(fit),bg:S.rooms[g].bg,stars})},
heart(g,p){if(p.likes.includes(g))return;p.likes.push(g);if(this.P[p.by])this.bump(this.W.rel[g][p.by],{f:1})},
// The first comment of the day to someone is the one that lands.
remark(g,p,tone,text){this.did(g,'nice',2);text=text||'';tone=this.hear(tone,text);this.comment(p,g,text||this.pick(this.say[tone]));(p.said??=[]).push(g);if(this.P[p.by])this.land(g,p,p.by,tone,text)},
// She answers someone under a post: each comment once, a few rounds at most.
back(g,p,m,tone,text){m.re=1;text=text||'';tone=this.hear(tone,text);p.com.push({by:g,to:m.by,text:text||this.pick(this.say[tone]),t:this.W.t});this.land(g,p,m.by,tone,text)},
answerable(g,p,m){return!!this.P[m.by]&&!this.P[m.by].page&&!m.re&&(m.to===g||p.by===g&&!m.to)&&p.com.filter(c=>c.by===g).length<4},
// How she can answer them: sorry is there once there is something to be sorry for.
tonesFor(g,n){const r=this.W.rel[g][n];return[...this.commentTones,...(r&&(r.d>=5||r.mem.hurt!=null)?['sorry']:[])]},
// What she typed can say more than the button she pressed (hear in social.json): an insult is an insult, whatever it was filed under.
hear(tone,text){const H=this.posts.hear,has=k=>RegExp(H[k],'i').test(text);return tone==='sorry'||!text?tone:has('mean')&&!has('not')?'mean':['mean','shady'].includes(tone)?tone:has('sorry')?'sorry':tone},
// How her words land on them, and their answer under it: now if they are online, when they are back if not. Being mean is drama (stir).
land(g,p,n,tone,text=''){const r=this.W.rel[g][n],P=this.P[n],harsh=tone==='mean'||tone==='shady'&&!!P.rival;let how='ok';
const once=tone==='sorry'?'sorry':'note';if(r.said[once]!==this.day){r.said[once]=this.day;how=this.react(g,n,harsh?'mean':tone)||'ok'}else{this.bump(r,harsh?{d:3,w:-1,r:1}:{f:1});if(harsh)how='bad'}
if(p.bday&&p.by===n&&!harsh){r.mem.bday=this.W.t;this.bump(r,{w:4})}
if(this.W.on.includes(n))this.retort(g,p,n,tone,how,text);else(this.W.npc[n].owe??=[]).push([p.id,g,tone,how,text]);this.stir(g,p,n,tone,harsh)},
// Their answer: too forward, then a subject they care about (in her words, or else in the post), a question, and otherwise the way she said it. Nobody repeats what they said lately.
retort(g,p,n,tone,how,text=''){const L=this.posts.reply[n];if(!L)return;const cruel=tone==='mean'||tone==='shady',on=s=>(L.about||[]).find(a=>RegExp(a.on,'i').test(s))?.[cruel?'mean':'nice'];
const pool=how==='toofast'&&L.cold||tone!=='sorry'&&(text?on(text):p.by===n&&this.rnd()<.5&&on(p.text))||!cruel&&/\?\s*$/.test(text)&&L.ask||how==='bad'&&!cruel&&L.bad||L[tone]||L[cruel?'bad':how==='great'?'great':'ok']||L.ok;if(!pool)return;
const old=this.W.npc[n].lately??=[],t=this.pick(pool.some(x=>!old.includes(x))?pool.filter(x=>!old.includes(x)):pool);old.push(t);if(old.length>8)old.shift();
p.com.push({by:n,to:g,text:this.fill(t,{g}),t:this.W.t});this.note(g,this.first(n)+' replied to you',['post',p.id])},
// ---- drama. Being mean in public gets followers (less each time in a day) and costs her the person. Picking on somebody nice or small (soft) brings their friends out; going at a rival gets her cheered on.
// It adds up in me.bully: past the bar (pop.bully) people call her a bully (flag bully@girl) until she has been decent for a while.
soft(n){const P=this.P[n];return!P.rival&&!P.page&&(!!P.soft||this.fans(n)<this.pop.bully.soft)},
stir(g,p,n,tone,harsh){const W=this.W,me=W.me[g],soft=this.soft(n),big=this.P[n].rival;
if(tone==='sweet')return this.heat(g,-.5);if(tone==='sorry'){this.buzzed(g,n,'sorry');return this.heat(g,-1.5)}if(tone==='shady'&&!harsh)return soft&&this.heat(g,.5);if(!harsh)return;
if(me.dramaDay!==this.day){me.dramaDay=this.day;me.dramas=0}me.dramas++;this.grow(g,(this.pop.drama+Math.min(9,this.fans(n)/160)+(soft?4:0))/me.dramas);me.buzz+=1;this.buzzed(g,n,big?'rival':'mean');
const say=(K,who,k)=>{for(const x of who.filter(x=>x!==n&&K[x]&&!p.com.some(c=>c.by===x&&c.t===W.t)).sort(()=>this.rnd()-.5).slice(0,k))this.comment(p,x,this.fill(this.pick(K[x]),{g,who:n}))},X=this.posts;
if(soft){const F=Object.keys(X.defend).filter(x=>x!==n&&x!=='pixie'&&this.bond(x,n).aff>=40),D=(F.length?F:['ethan','nori','coco'].filter(x=>x!==n)).sort((a,b)=>this.bond(b,n).aff-this.bond(a,n).aff).slice(0,me.bully>3?3:2);say(X.defend,D,3);for(const x of D)this.bump(W.rel[g][x],{d:4,w:-2});
W.flags['mean_'+n+'@'+g]=W.t}
if(this.rnd()<.6)say(big?X.cheer:X.stir,Object.keys(big?X.cheer:X.stir),big?2:1);this.heat(g,soft?2:big?.5:1)},
heat(g,n){const me=this.W.me[g],F=this.W.flags,k='bully@'+g,B=this.pop.bully;me.bully=Math.max(0,Math.min(12,(me.bully||0)+n));
if(me.bully>=B.bar&&F[k]==null){F[k]=this.W.t;this.note(g,'People are calling you a bully',['who','cruz'])}else if(me.bully<=B.clear&&F[k]!=null){delete F[k];F['bully_was@'+g]=this.W.t;this.note(g,'People have stopped calling you a bully',['who','cruz'])}},
// Each morning it cools a little. While the label sticks, people come to watch, and the gentler friends she was not close to slip away.
cool(g){const me=this.W.me[g];if(!me.bully)return;this.heat(g,this.pop.bully.day);if(this.W.flags['bully@'+g]==null)return;this.grow(g,this.pop.bully.watch);
const gone=me.friends.find(n=>this.P[n]?.wary?.bully&&this.W.rel[g][n].w-this.W.rel[g][n].d<25||this.P[n]?.extra&&this.soft(n));if(gone&&me.love!==gone&&this.rnd()<.35)this.run([{unfriend:gone}],{g})},
buzzed(g,n,k){const D=this.W.me[g].news??=[];D.push({n,k,t:this.W.t});if(D.length>4)D.shift()},
// What people are saying about her (word in social.json): what just happened first, then whatever is true of her. It changes from day to day.
gossip(g,kind){const W=this.W,X=this.posts,me=W.me[g],v=(l,i)=>l[(this.day+i)%l.length],out=(me.news||[]).filter(d=>W.t-d.t<16).reverse().slice(0,2).map((d,i)=>({mood:d.k==='mean'?'bad':'good',text:this.fill(v(X.wordDrama[d.k],i+d.t),{g,who:d.n})}));
X.word.forEach((q,i)=>{if(this.test(q.if,{g}))out.push({mood:q.mood,text:this.fill(v(q.text,i),{g})})});return(kind?out.filter(q=>q.mood==='good'):out).slice(0,6)},
talkOf(g){const L=this.gossip(g),n=m=>L.filter(q=>q.mood===m).length,M=this.posts.wordMood;return this.W.flags['bully@'+g]!=null?M.bully:n('good')&&n('bad')?M.mixed:n('good')>1?M.good:n('bad')?M.mixed:M.quiet},
visit(g,n){const r=this.W.rel[g][n];if(r&&r.said.visit!==this.day){r.said.visit=this.day;this.bump(r,{f:1})}},
add(g,n){const me=this.W.me[g];if(me.reqs.includes(n))return this.befriend(g,n);me.asked[n]=this.W.t;this.bump(this.W.rel[g][n],{f:2});this.answer()},
befriend(g,n){const me=this.W.me[g];if(!me.friends.includes(n))me.friends.push(n);me.reqs=me.reqs.filter(x=>x!==n);delete me.asked[n];this.bump(this.W.rel[g][n],{f:5,w:3})},
// ---- time. Nothing moves until she passes time or sleeps; then everyone who is online lives a little.
pass(g){this.W.t++;this.now(g)},
// ---- her best friends: the two girls she is not playing. Scripts call them $a and $b and give them lines by name (@key = their own words in talk.json), so one script serves all three.
// They wear one of their own saved looks for the place (for = the occasion she saved it for), comment on what she posts, and come over (scenes of kind bestie, at home).
pal(g){const o=this.girls.filter(x=>x!==g);return n=>n==='$a'?o[0]:n==='$b'?o[1]:n},
outfit(n,s){const o=this.spots[s]?.wear,B=S.books[n]||[];return B.find(f=>f.for===o)||B.find(f=>o&&this.right(f,o))||S.fits[n]},
cheer(g){for(const p of this.W.feed.slice(-12))if(p.by===g&&!p.pals){p.pals=1;for(const n of this.girls)if(n!==g&&this.rnd()<.7)this.comment(p,n,this.pick(this.lines[n][p.fit?'fitcheer':'cheer']))}},
// Switching girls: whatever scene the last one was in is kept with her, and this one picks up where she left off.
turn(g){const W=this.W;if(W.scene?.re)this.finish();const o=W.scene;if(o&&o.g!==g){W.me[o.g].scene=o;W.scene=null}if(W.me[g].scene){W.scene=W.me[g].scene;delete W.me[g].scene}},
sleep(g){do this.pass(g);while(this.slot)},
now(g){const W=this.W,we=[0,6].includes(this.date().wd);W.on=this.ids.filter(n=>this.rnd()<(this.P[n].online[this.slot]??0)*(we?1.15:1));this.crowd();if(!this.slot)this.wake();this.roam();
for(const n of W.on){if(this.rnd()<(this.P[n].chatty??.4))this.update(n);this.browse(n)}this.mingle();
if(!this.slot){this.relax();this.rank(g);if(W.t){this.earn(this.gems.day);this.grow(g,W.me[g].friends.length*this.pop.day);this.cool(g)}}this.ripe();this.happen(g);this.cheer(g);this.journal(g);this.answer();this.due();for(const x of this.girls)W.me[x].views+=this.rnd()*(W.me[x].friends.length+1)/2|0},
// Someone posts one of their own updates, each once before any repeats.
update(n){const L=this.posts.status[n]||[],u=this.W.npc[n].used,can=()=>L.map((s,i)=>i).filter(i=>!u.includes(i)&&this.test(L[i].if,{who:n}));let ok=can();
if(!ok.length){u.length=0;ok=can()}if(!ok.length)return;const i=this.pick(ok);u.push(i);return this.post(n,L[i].text||L[i],L[i].pic&&{pic:L[i].pic})},
// Someone reads what is new since they last looked, and likes or answers what they care about. Friends and crushes get noticed; so do rivals.
browse(n){const W=this.W,p=this.P[n],L=this.posts.comment[n]||{},me=W.npc[n];
for(const q of W.feed.slice(-14)){if(q.id<=me.seen||q.by===n)continue;const girl=this.girls.includes(q.by);let care,kind;
if(p.judge){if(girl&&q.fit&&this.top(q.fit)===this.trend.vibe){this.comment(q,n,this.pick(L.love));q.likes.push(n);W.flags['featured@'+q.by]=W.t;W.me[q.by].views+=20}continue}
if(girl){const r=W.rel[q.by][n],like=q.fit?this.taste(n,q.fit):0;if(!W.me[q.by].friends.includes(n)&&r.f<8&&this.rnd()>.3)continue;
care=.15+r.f/250+r.w/200+r.a/220+r.r/200+Math.max(0,like)*.2;kind=this.like(q.by,n)<-15||r.r>30&&r.r>r.w?'shade':q.fit&&like>=1?'love':r.a>45&&p.romance?'flirt':'nice';
const pop=Math.min(1,W.me[q.by].fans/this.pop.big);care+=(p.clout||0)*pop*.3;if(q.fit&&L.snark&&kind!=='love'&&r.w<40){kind=W.flags['entourage@'+q.by]!=null?'pet':'snark';care=Math.max(care,.7)}else if(L.famous&&pop>=.4&&kind!=='shade'&&this.rnd()<.4)kind='famous';if(L.bully&&W.flags['bully@'+q.by]!=null&&this.rnd()<.6)kind='bully';
if(kind==='love'){r.mem.loved_look=W.t;this.bump(r,{a:p.romance?2:0,w:2,f:2})}}
else{const b=this.bond(n,q.by);care=.1+b.aff/170+b.rom/200+b.ten/260;kind=b.ten>40&&b.ten>b.aff-25?'shade':b.rom>40&&this.rnd()<.5?'flirt':b.aff>55?'nice':'tease'}
const cold=kind==='shade'||kind==='snark';if(this.rnd()>care)continue;if(!cold&&!q.likes.includes(n))q.likes.push(n);
if(this.rnd()>(p.talky??.45)||q.com.some(c=>c.by===n))continue;const pool=L[kind]||L.nice;if(!pool)continue;
this.comment(q,n,this.fill(this.pick(pool),{name:this.first(q.by).toLowerCase(),Name:this.first(q.by)}));
if(girl)this.bump(W.rel[q.by][n],cold?{r:2,f:1}:kind==='flirt'?{a:1,f:1}:{f:1});
else this.bump(this.bond(n,q.by),kind==='shade'?{ten:2,aff:-1}:kind==='flirt'?{rom:1}:{aff:1})}
me.seen=W.n},
// What a choice set in motion arrives when its time comes (later in a story script). A message waits if she is in the middle of another chat with them.
ripe(){const W=this.W,due=W.queue.filter(q=>q.t<=W.t);W.queue=W.queue.filter(q=>q.t>W.t);for(const q of due){if(q.do.some(o=>o.dm&&W.chats[q.g][o.dm[0]==='$who'?q.who:o.dm[0]].conv)){q.t=W.t+1;W.queue.push(q)}else this.run(q.do,{g:q.g,who:q.who})}},
// A memory for her scrapbook (memories in scenes.json). The screen tells her about the newest one.
hold(g,i){const K=this.W.kept[g]??={};if(K[i]==null&&this.mems[i]){K[i]=this.W.t;this.W.newmem=i;this.earn(this.gems.memory)}},
// Stories from story.json. A chat that is still open is never interrupted by another one.
doneKey(s,x){return s.id+(s.per?'@'+x.g:'')+(s.for?'#'+x.who:'')},
happen(g){const W=this.W;let n=0;
for(const s of this.story)for(const who of s.for?this.ids.filter(i=>s.for==='people'||this.P[i][s.for]):[undefined]){const x={g,who},k=this.doneKey(s,x),last=W.done[k];
if(last!=null&&(!s.every||W.t-last<s.every))continue;if(s.do.some(o=>o.dm&&W.chats[g][o.dm[0]==='$who'?who:this.pal(g)(o.dm[0])].conv))continue;
if(!this.test(s.if,x)||this.rnd()>(s.chance??1))continue;W.done[k]=W.t;this.run(s.do,x);if(++n>=this.keep.events)return}},
// People who were away answer what she sent, and decide about her friend request, once they are online.
answer(){const W=this.W;for(const n of W.on)for(const[id,g,...said]of(W.npc[n].owe||[]).splice(0)){const p=W.feed.find(q=>q.id===id);if(p)this.retort(g,p,n,...said)}
for(const g of this.girls){const me=W.me[g];for(const n of W.on){const c=W.chats[g][n];
if(c.wait.length){for(const[k,a]of c.wait.splice(0))this.reply(g,n,k,a);this.note(g,this.first(n)+' wrote back',['chat',n])}
if(me.asked[n]!=null&&W.rel[g][n].f>=(this.P[n].open||0)&&this.like(g,n)>-20){this.befriend(g,n);this.note(g,this.first(n)+' added you as a friend ♡',['who',n])}}}},
// ---- the Lobby: a public room where the regulars say whatever is on their minds. Some words she types there are secrets (eggs in world.json, egg in their lines).
here(){return this.ids.filter(n=>this.W.on.includes(n)&&this.lines[n]?.room)},
// the Lobby is never empty: regulars sign on until a few are there
crowd(){const out=this.ids.filter(n=>this.P[n].extra&&!this.W.on.includes(n));while(out.length&&this.here().length<this.lobby.least)this.W.on.push(...out.splice(this.rnd()*out.length|0,1))},
hum(by,text){const R=this.W.room;R.push({by,text,t:this.W.t});if(R.length>this.keep.room)R.shift()},
mingle(){for(const n of this.here())if(this.rnd()<.45)this.hum(n,this.pick(this.lines[n].room))},
get secrets(){return this.eggs.length+this.ids.filter(n=>this.lines[n]?.egg).length},
shout(g,text){const W=this.W,low=text.toLowerCase(),here=this.here();this.hum(g,text);
let e=this.eggs.find(q=>q.hear.some(h=>low.includes(h))),by=e&&(e.by==='$room'?here.length?this.pick(here):'pixie':e.by);
if(!e){by=this.ids.find(n=>this.lines[n]?.egg?.hear.some(h=>low.includes(h)));if(by){e={id:'@'+by,text:this.lines[by].egg.text};if(!here.includes(by)){W.on.push(by);this.hum(null,'→ '+this.first(by)+' has entered the Lobby')}}}
if(e){this.hum(by,e.text);if(W.eggs[e.id]==null){W.eggs[e.id]=W.t;this.earn(this.gems.egg);if(e.views)W.me[g].views+=e.views;this.hum(null,'✧ secret found: '+Object.keys(W.eggs).length+' of '+this.secrets+' ✧')}return}
if(!here.length)return this.hum(null,this.pick(this.lobby.quiet));
for(const n of here.sort(()=>this.rnd()-.5).slice(0,this.rnd()<.4?2:1)){this.hum(n,this.pick(this.lines[n].back));this.met(g,n);this.bump(W.rel[g][n],{f:1})}},
// ---- style battles: every few days someone posts an outfit for a challenge (challenges in world.json: an occasion, a style, or this week's trend). She answers with what she is wearing.
// Her score: a whole outfit 30, shoes 10, styled hair 5, extras up to 15, makeup 8, how much of it answers the challenge up to 25, 5 a star, on this week's trend 7.
rate(fit,t){const it=Object.values(fit).map(id=>ITEM[id]).filter(Boolean),has=c=>it.some(i=>i.cat===c);
let s=has('Dresses')||has('Tops')&&(has('Skirts')||has('Shorts')||has('Jeans'))?30:it.length?10:0;if(has('Shoes'))s+=10;if(has('Hair'))s+=5;
s+=Math.min(15,5*it.filter(i=>['Jackets','Bags','Jewelry','Legwear','Tights'].includes(i.cat)).length);if(Object.values(fit.Makeup||{}).some(x=>x))s+=8;
s+=25*this.aim(fit,t).share+5*this.level(fit,t);if(this.top(fit)===this.trend.vibe)s+=7;return Math.round(s)},
// Their outfit is picked from the same closet to answer the challenge. Their score is their style (people.json), give or take. A rival (Tiff) enters often and is hard to beat.
fitcheck(){const who=this.ids.filter(n=>this.P[n].fits&&this.P[n].style),R=who.filter(n=>this.P[n].rival);if(!who.length)return;const c=this.pick(this.challenges),target=c.trend?{vibe:this.trend.vibe}:c.target,ok=this.wants(target),
n=R.length&&this.rnd()<this.pop.rival?this.pick(R):this.pick(who.filter(n=>!R.includes(n))),fit={},
get=k=>{const l=(CATS[k]||[]).filter(i=>!ITEM[i].only&&!ITEM[i].original),m=l.filter(i=>ok.some(v=>ITEM[i].vibes?.[v])),id=this.pick(m.length?m:l);if(id)fit[k]=id};
if(this.rnd()<.3)get('Dresses');else{get('Tops');get(this.pick(['Skirts','Skirts','Shorts','Jeans']))}get('Shoes');get(this.pick(['Jackets','Bags','Jewelry']));
return this.post(n,this.pick(this.posts.fit?.[n]||this.say.fit),{fit,battle:{name:c.name,text:c.text,target,score:Math.round(this.P[n].style+(this.rnd()-.5)*8),vs:{}}})},
aimOf(p){return p.battle.target||{vibe:p.battle.vibe}},
// Winning: gems and followers (double and triple against a rival, who takes it badly in public a little later). Losing to a rival, or letting her have it (bow), is what she likes in a person.
battle(g,p,bow){const W=this.W,b=p.battle,n=p.by,me=W.me[g],big=this.P[n].rival;if(!b||b.vs[g])return;const s=bow?0:this.rate(S.fits[g],this.aimOf(p)),win=s>b.score;b.vs[g]=[s,win,bow];
if(win){this.bump(W.rel[g][n],{p:4,f:2,r:big?8:1});this.earn(this.gems.win*(big?2:1));me.wins=(me.wins||0)+1;me.views+=15;this.grow(g,this.pop.win*(big?3:1));
if(big){W.flags['beat_'+n+'@'+g]=W.t;W.queue.push({t:W.t+2,g,who:n,do:[{post:[n,this.pick(this.posts.sore[n])]}]})}}
else{this.bump(W.rel[g][n],big?{w:bow?6:4,r:-6,f:3}:{f:1});if(big){me.bowed=(me.bowed||0)+1;W.npc[n].fans=(W.npc[n].fans||0)+this.pop.win}if(!bow)this.grow(g,this.pop.lose)}
p.com.push({by:n,to:g,text:this.pick(this.posts.battle?.[n]?.[bow?'bow':win?'lost':'won']||this.say[win?'lost':'won']),t:W.t});return b.vs[g]},
// ---- plans. An invitation waits for her answer; a plan she said yes to and missed is remembered.
invite(g,n,title,when,conv,yes,sc){const W=this.W;let t=W.t+1;while(t%4!==when.slot||when.wd!=null&&this.date(t).wd!==when.wd)t++;
if(W.cal.some(e=>e.g===g&&e.who===n&&e.t===t))return;W.cal.push({id:++W.n,g,who:n,title,t,conv,...sc&&{scene:sc[0],place:sc[1]},state:yes?'yes':'asked'});if(!yes)this.note(g,this.first(n)+' invited you: '+title,['cal'])},
due(){const W=this.W;for(const e of W.cal){if(e.state!=='yes')continue;if(e.t===W.t)this.note(e.g,'It’s time: '+e.title,e.scene?['out',e.place]:['chat',e.who]);
else if(e.t<W.t){const r=W.rel[e.g][e.who];r.mem.stoodup=W.t;this.bump(r,{t:-6,w:-3})}}
W.cal=W.cal.filter(e=>e.t>=W.t&&e.state!=='no')},
plan(g,n){return this.W.cal.find(e=>e.g===g&&e.who===n&&e.state==='yes'&&e.t===this.W.t)},
// A plan to meet in person: the next date they have in them for her (scenes.json), or just time together where they usually are.
ask(g,n,yes,id,spot){if(this.W.cal.some(e=>e.g===g&&e.who===n&&e.scene))return;id??=Object.keys(this.scenes).find(i=>{const q=this.scenes[i];return q.kind==='date'&&q.cast[0]===n&&this.W.done['scene:'+i+'@'+g]==null&&this.test(q.if,{g,who:n})})||'meetup';
const q=this.scenes[id],s=q.place||spot||Object.keys(this.P[n].at).find(k=>!this.P[n].secret?.includes(k));this.invite(g,n,(q.title||(this.spots[s].with?.label||'Meet up')+' with '+this.first(n))+' · '+this.spots[s].name,q.when||{slot:this.slot<1?1:2},null,yes,[id,s])},
today(g,s){return this.W.cal.filter(e=>e.g===g&&e.scene&&e.place===s&&e.state==='yes'&&e.t===this.W.t)},
arrive(g,e){const W=this.W;W.cal=W.cal.filter(x=>x!==e);W.me[g].at=e.place;W.rel[g][e.who].mem.showed??=W.t;W.at[e.who]=e.place;this.play(g,e.scene,e.who)},
join(g,e){const W=this.W;W.cal=W.cal.filter(x=>x!==e);W.chats[g][e.who].conv=null;W.rel[g][e.who].mem.showed??=W.t;this.begin(g,e.who,e.conv,true)},
// ---- chat. A conversation (talk.json) walks from node to node; outside one, she can bring up a topic once a day.
tell(g,n,text,by=n,auto){const l=this.W.chats[g][n].log;l.push({by,text,t:this.W.t,...auto&&{auto}});if(l.length>this.keep.chat)l.shift()},
begin(g,n,id,quiet){const c=this.W.chats[g][n];if(c.conv)return;c.conv={id,at:this.convs[id].start};this.enter(g,n);if(!quiet)this.note(g,this.first(n)+' is messaging you',['chat',n])},
enter(g,n){const c=this.W.chats[g][n],x={g,who:n};for(;;){const node=this.convs[c.conv.id].nodes[c.conv.at];
for(const l of node.say||[])this.tell(g,n,this.fill(l[0]==='@'?this.lines[n][l.slice(1)]:l,x));this.run(node.fx,x);
if(node.choices?.length)return;const to=this.way(node.go,x);if(!to){c.conv=null;return}c.conv.at=to}},
choices(g,n){const c=this.W.chats[g][n].conv;return c?this.convs[c.id].nodes[c.at].choices.filter(o=>this.test(o.if,{g,who:n})):[]},
choose(g,n,o){const c=this.W.chats[g][n],x={g,who:n};this.tell(g,n,o.text,g);const how=o.tone?this.react(g,n,o.tone):'';this.run(o.fx,x);
const to=this.way(how==='toofast'&&o.cold||o.go,x);if(to){c.conv.at=to;this.enter(g,n)}else c.conv=null},
way(to,x){if(Array.isArray(to)){to=to.find(q=>typeof q==='string'||this.test(q.if,x));to=to?.to||to}return to},
// What she can bring up with this person: [topic, label, choices to pick from].
topics(g,n){const L=this.lines[n]||{},T=[];if(L.hi)T.push(['hi','Say hi',0]);
const ask=this.shown(g,n).filter(i=>L.ask?.[i.id]).map(i=>[i.id,this.interests[i.id]]);if(ask.length)T.push(['ask','Ask about…',ask]);
if(L.compliment)T.push(['compliment','Compliment',0]);if(L.flirt)T.push(['flirt','Flirt',0]);
const gos=Object.keys(L.gossip||{}).map(i=>[i,this.first(i)]);if(gos.length)T.push(['gossip','Gossip about…',gos]);if(L.hang0)T.push(['invite','Hang out online…',Object.entries(this.online).map(([k,o])=>[k,o.label])]);
const go=L.meet0?Object.keys(this.P[n].at||{}).filter(s=>this.spots[s].with&&!this.P[n].secret?.includes(s)).map(s=>[s,this.spots[s].with.label]):[];if(go.length)T.push(['meet','Meet up…',go]);if(L.random)T.push(['random','Ask something random',0]);
const bag=Object.entries(this.W.me[g].bag).filter(([k,c])=>c>0&&this.gifts[k]).map(([k,c])=>[k,this.gifts[k].icon+' '+this.gifts[k].label+(c>1?' ×'+c:'')]);if(bag.length)T.push(['gift','Give a gift…',bag]);
return T.map(t=>[...t,this.W.rel[g][n].said[t[0]]===this.day])},
speak(g,n,k,a){const W=this.W;this.did(g,'hi');if(k==='invite')this.did(g,'online');if(k==='ask'&&!W.rel[g][n].know.includes(a))this.did(g,'learn');if(k==='gift'){if(!(W.me[g].bag[a]>0))return;W.me[g].bag[a]--}W.rel[g][n].said[k]=this.day;this.tell(g,n,this.fill(this.pick(this.say[k]),{arg:k==='ask'?this.interests[a]:k==='invite'?this.online[a].label.toLowerCase():k==='meet'?this.spots[a].with.label.toLowerCase():k==='gift'?this.gifts[a].label.toLowerCase():a&&this.first(a)}),g);
if(W.on.includes(n))return this.reply(g,n,k,a);W.chats[g][n].wait.push([k,a]);this.tell(g,n,this.away(n),n,1)},
reply(g,n,k,a){const W=this.W,L=this.lines[n],r=W.rel[g][n],st=this.stage(g,n);let t,more,act;this.met(g,n);
if(k==='hi'){const m=Object.keys(L.mem||{}).find(q=>r.mem[q]!=null&&!r.said['m'+q]);if(m){r.said['m'+m]=1;t=L.mem[m]}else t=L.hi[st];this.bump(r,{f:2,w:1})}
else if(k==='ask'){t=L.ask[a];if(!r.know.includes(a)){r.know.push(a);this.bump(r,{f:3,t:3})}if(W.me[g].interests.includes(a)&&L.same){t+=' '+L.same;this.bump(r,{w:3})}
more='ask_'+n+'_'+a;if(!this.convs[more]||r.mem[more]!=null)more=0;else r.mem[more]=W.t}
else if(k==='compliment')t=L.compliment[this.react(g,n,'sweet')==='bad'||!st?0:1];
else if(k==='flirt')t=L.flirt[this.react(g,n,'flirty')==='toofast'?0:r.a<45?1:2];
else if(k==='gossip'){if(r.t<20)t=L.nogossip;else{t=L.gossip[a];if(!r.know.includes('~'+a))r.know.push('~'+a);this.bump(r,{f:1})}}
else if(k==='gift')t=this.give(g,n,a);
else if(k==='random'){t=this.pick(L.random);this.bump(r,{f:2,w:1})}
else if(k==='invite'){const yes=r.w+r.a+r.f/2>=45&&this.like(g,n)>0&&!(this.W.t-r.mem.hung<12);t=L.invite[+yes];if(yes){more='hang';act=this.online[a]?.text}}
else if(k==='meet'){const yes=r.f>=18&&r.t>=6&&this.like(g,n)>=0&&!W.cal.some(e=>e.g===g&&e.who===n&&e.scene);t=L.meetask[+yes];if(yes)this.ask(g,n,true,undefined,a)}
this.tell(g,n,this.fill(t,{g,who:n}));if(act)this.tell(g,n,'✧ '+this.fill(act,{g,who:n}),g);if(more)this.begin(g,n,more,true)},
// ---- moods. Everyone with moods (people.json) wakes up in one; it changes how her words land that day (react) and what they are like in person.
wake(){const wd=this.date().wd;for(const n of this.ids){const M=this.P[n].moods;if(!M)continue;const K=Object.keys(M),w=k=>M[k].wd?.[wd]??M[k].w;let r=this.rnd()*K.reduce((a,k)=>a+w(k),0);this.W.npc[n].mood=K.find(k=>(r-=w(k))<0)||K[0]}},
// ---- out in the world. Every part of the day people are somewhere (at in people.json = their chance to be at each spot), unless they have a date to keep.
roam(){const W=this.W;W.at={};for(const n of this.ids){if(!this.P[n].at)continue;let r=this.rnd();for(const s in this.P[n].at)if((r-=this.P[n].at[s][this.slot])<0){W.at[n]=s;break}}
for(const e of W.cal)if(e.scene&&e.t===W.t&&e.state==='yes')W.at[e.who]=e.place},
there(s){return this.ids.filter(n=>this.W.at[n]===s)},
// She goes somewhere (nothing = home). Once each part of the day, a chance meeting may be waiting there.
go(g,s){const me=this.W.me[g];if(this.spots[s]?.invite)s=null;me.at=s||null;if(s&&!me.been.includes(s))me.been.push(s);if(!s||this.W.scene||me.came===s+this.W.t)return;me.came=s+this.W.t;const c=this.open(g,s,'chance').find(i=>this.rnd()<(this.scenes[i].chance??.6));if(c)this.play(g,c)},
// Staying a while passes the time. Whoever is around gets a little more used to her.
// Doing something together (with in places.json). It goes better when she remembers what they are into: that is what knowing someone is for.
hang(g,n,s,date){const W=this.W,r=W.rel[g][n],A=this.spots[s].with,p=this.P[n],hit=p.interests.find(i=>A.fits.includes(i.id)&&r.know.includes(i.id)),L=this.lines[n]?.with?.[s];
r.mem.did=W.t;this.did(g,'together');this.met(g,n);this.bump(r,hit?{w:4,t:3,f:2,a:p.romance&&r.t>=(p.pace||0)?2:0}:{w:2,f:2,t:1});
const t=this.fill(this.pick(A.text),{g,who:n})+(L?' “'+L[hit?1:0]+'”':'')+(hit?' ✧ You remembered '+this.first(n)+' is into '+this.interests[hit.id]+', and it showed.':'')+(hit||this.rnd()<.5?this.clue(g,n):'');if(!date){r.said.hang=r.said.irl=W.t;this.pass(g)}return t},
// A clue for one of the Lobby's secret words (clue in world.json eggs and in the regulars' egg lines): found by lingering somewhere or from a friend, and kept in her diary.
get hidden(){return[...this.eggs,...this.ids.filter(n=>this.lines[n]?.egg).map(n=>({id:'@'+n,by:n,...this.lines[n].egg}))]},
clue(g,src){const W=this.W,C=W.clues??={},e=this.hidden.find(e=>(e.at===src||e.from===src)&&C[e.id]==null&&W.eggs[e.id]==null);if(!e)return'';C[e.id]=W.t;this.note(g,'✎ A clue about the Lobby went in your diary',['room','diary','secrets']);return' '+e.clue},
linger(g,s){this.did(g,'linger');for(const n of this.there(s))this.bump(this.W.rel[g][n],{f:1});this.pass(g);return this.pick(this.spots[s].do.text)+(this.rnd()<.6?this.clue(g,s):'')},
// A choice said a certain way lands on whoever she is talking to just then: the person the scene is about if they are there, otherwise the first one in front of her.
// A scene all three girls are in (shared) happens once, whoever is being played.
// ---- replays: any scene with a title that one of the girls has lived through. Nothing in a replay counts, and whatever she was in the middle of (re: where she was, the scene she left) is there afterwards.
owner(i){const q=this.scenes[i];return q.title&&q.cast[0]?q.cast[0][0]==='$'?'girls':q.cast[0]:null},
replays(){const D=this.W.done,at=i=>Math.max(...this.girls.map(g=>D['scene:'+i+'@'+g]??-1));return Object.keys(this.scenes).filter(i=>this.owner(i)&&at(i)>=0).sort((a,b)=>at(b)-at(a)).map(id=>({id,who:this.owner(id),girls:this.girls.filter(g=>D['scene:'+id+'@'+g]!=null)}))},
replayable(who){return Object.keys(this.scenes).filter(i=>this.owner(i)===who).length},
// The scene a memory comes from, if it can be played again.
sceneOf(m){return this.mems[m].saw&&this.owner(this.mems[m].saw)?this.mems[m].saw:Object.keys(this.scenes).find(i=>this.owner(i)&&JSON.stringify(this.scenes[i]).includes('"keep":"'+m+'"'))},
replay(g,i){const W=this.W;if(W.scene?.re)this.finish();this.play(g,i,null,{at:W.me[g].at,held:W.scene})},
// ---- scenes (scenes.json). kind: talk = she walks up to the first of its cast, chance = it finds her when she arrives, date = a plan kept, generic = small talk with anyone.
// A scene can happen when its place, its cast (they must be there, unless any) and its if all fit; once, or again after every.
open(g,s,kind,n){return Object.keys(this.scenes).filter(i=>{const q=this.scenes[i],last=this.W.done['scene:'+i+'@'+g];return q.place===s&&q.kind===kind&&(!n||q.cast[0]===n)&&(last==null||q.every&&this.W.t-last>=q.every)&&(q.any||q.cast.every(c=>this.W.at[c]===s))&&this.test(q.if,{g,who:q.cast[0]})})},
talk(g,n){this.play(g,this.open(g,this.W.me[g].at,'talk',n)[0]||'smalltalk',n)},
play(g,i,n,re){const q=this.scenes[i],W=this.W,p=this.pal(g);if(!re){this.did(g,'face');for(const x of q.shared?this.girls:[g])W.done['scene:'+i+'@'+x]=W.t}
W.scene={g,id:i,re,who:n||p(q.cast[0]),cast:q.cast.length?q.cast.map(p):[n],place:q.place||W.me[g].at||'home'};W.me[g].at=W.scene.place;if(!re)W.scene.fit=this.fit(g,W.scene.who,W.scene.place);this.show(q.start)},
// Small talk only moves feelings the first time each day, so nobody is won over by standing next to them.
// One node: its lines are worked out once, so a saved game shows the same words, then read one at a time. A line starting with @ is the speaker's own (talk.json).
// A node with a limit is a place to come back to: each choice there can be made once, and after so many the scene moves on (an evening only has so much time).
show(at){const sc=this.W.scene,nd=this.scenes[sc.id].nodes[at],x={g:sc.g,who:sc.who,how:sc.how,re:sc.re},p=this.pal(sc.g),w=n=>n==='$who'?sc.who:p(n);if(nd.limit&&(sc.hub?.[at]||0)>=nd.limit[0])return this.show(nd.limit[1]);sc.at=at;sc.i=0;if(nd.cast)sc.cast=nd.cast.map(w);if(nd.place)sc.place=this.W.me[sc.g].at=nd.place;
sc.lines=(nd.say||[]).map(([by,t,mood,face])=>[w(by),this.fill(t[0]==='@'?this.word(sc.g,w(by)||sc.who,t.slice(1),x):t,x),mood,face||by&&this.look(sc.g,w(by),sc.how)]).filter(l=>l[1]);const i=sc.fit?sc.lines.findIndex(l=>l[0]===sc.who):-1;if(i>=0){const t=!nd.say.some(l=>l[1]==='@notice')&&this.lines[sc.who]?.fit?.[sc.fit];if(t)sc.lines.splice(i+1,0,[sc.who,this.pick(t),'looking you over',this.look(sc.g,sc.who,sc.how)]);sc.fit=''}this.run(nd.fx,x);if(!sc.lines.length)this.tap()},
word(g,n,k,x){const L=this.lines[n]||{};if(k==='did'){const s=this.W.scene.place;return this.spots[s]?.with?this.hang(g,n,s,1):''}if(k==='reply')return this.pick(this.posts.reply[n]?.[{great:'great',bad:'bad',toofast:'cold'}[x.how]||'ok']||['…']);if(k==='notice')return x.re?'':this.notice(g,n);
if(k==='mood')return L.moods?.[this.W.npc[n].mood]||'';if(k==='take')return this.take(g,n);if(k==='hi'||k==='irl'&&!L.irl)return L.hi[this.stage(g,n)];const v=L[k]??this.say[k];return Array.isArray(v)?this.pick(v):v||''},
// The face someone makes when the line itself does not say (faces in people.json).
look(g,n,how){const F=this.P[n]?.faces?.when;return F?(how==='great'&&this.W.rel[g][n].a>=45?F.love:F[how])||this.W.rel[g][n].u>=30&&F.sore||this.slot>2&&F.late||F[this.W.npc[n].mood]||F.usual:''},
options(){const sc=this.W.scene,nd=this.scenes[sc.id].nodes[sc.at];return sc.i>=sc.lines.length-1?(nd.choices||[]).filter((o,i)=>!sc.picked?.includes(sc.at+'/'+i)&&this.test(o.if,{g:sc.g,who:sc.who})):[]},
tap(){const sc=this.W.scene;if(!sc)return;if(sc.i<sc.lines.length-1)return void sc.i++;if(this.options().length)return;const to=this.way(this.scenes[sc.id].nodes[sc.at].go,{g:sc.g,who:sc.who});to?this.show(to):this.finish()},
choice(o){const sc=this.W.scene,x={g:sc.g,who:sc.who,re:sc.re},nd=this.scenes[sc.id].nodes[sc.at];if(nd.limit){(sc.hub??={})[sc.at]=(sc.hub[sc.at]||0)+1;(sc.picked??=[]).push(sc.at+'/'+nd.choices.indexOf(o))}sc.said=o.text;const r=this.W.rel[sc.g][sc.who],small=this.scenes[sc.id].kind==='generic',first=!small||r.said.small!==this.day;if(small)r.said.small=this.day;sc.how=o.tone&&first&&!sc.re?this.react(sc.g,o.to||(sc.cast.includes(sc.who)||!this.P[sc.cast[0]]?sc.who:sc.cast[0]),o.tone):'';this.run(o.fx,x);const to=this.way(sc.how==='toofast'&&o.cold||o.go,x);to?this.show(to):this.finish()},
finish(){const W=this.W,sc=W.scene;W.scene=null;if(sc.re){W.me[sc.g].at=sc.re.at||null;W.scene=sc.re.held||null;return}for(const i in this.mems)if(this.mems[i].saw===sc.id)this.hold(sc.g,i);if(this.spots[sc.place]?.invite)W.me[sc.g].at=null;for(const n of sc.cast){const r=W.rel[sc.g][n];if(!r)continue;this.met(sc.g,n);r.said.irl=W.t;this.bump(r,{f:2});if(!r.know.includes('@'+sc.place))r.know.push('@'+sc.place)}
if(this.scenes[sc.id].kind==='date')this.seen(sc.g,sc.who,sc.place)},
// A date is seen: anyone else there who likes her remembers it, and a gossip may post about it.
seen(g,n,s){const W=this.W;for(const o of this.there(s))if(o!==n&&this.P[o].romance&&W.rel[g][o].a>=30){W.rel[g][o].mem.sawwith=W.t;this.bump(W.rel[g][o],{u:6})}
const t=this.ids.find(o=>o!==n&&this.P[o].gossip&&(W.at[o]===s||this.rnd()<.25));if(t){const p=this.post(t,this.fill(this.pick(this.posts.spotted),{g,who:n,place:this.spots[s].name}));this.note(g,this.first(t)+' posted about you…',['post',p.id])}},
// Something on their mind, one a day, in order: what they will say depends on how well she knows them, and nobody repeats themselves until they have run out.
take(g,n){const L=this.lines[n]?.takes,r=this.W.rel[g][n],i=r.takes|0,H=r.heard??=[],C=this.lines[n]?.recall||[],c=C.findIndex((q,j)=>!H.includes(j)&&this.test(q.if,{g,who:n}));if(r.said.take===this.day)return'';
if(c>=0){r.said.take=this.day;H.push(c);return C[c].text}if(!L||i>=L.length||i>=2+this.stage(g,n)*2)return'';r.said.take=this.day;r.takes=i+1;return L[i]},
// What they notice about how she looks today: new hair first, then whether it is their taste. Said once a day; it never costs her anything.
notice(g,n){const L=this.lines[n]?.notice,r=this.W.rel[g][n],fit=S.fits[g];if(!L||r.said.look===this.day)return'';r.said.look=this.day;const hair=fit.Hair||'',like=this.taste(n,fit),
k=r.saw!=null&&r.saw!==hair&&L.hair?'hair':like>=1&&L.love?'love':like>0&&like<.45&&L.odd?'odd':L.extra&&this.rnd()<.5&&this.test({has:'Jewelry'},{g})?'extra':L.face&&this.rnd()<.4&&this.test({has:'Makeup'},{g})?'face':'';r.saw=hair;
if(k==='love')r.mem.loved_look=this.W.t;if(k==='love'||k==='hair')this.bump(r,{w:2,a:this.P[n].romance&&this.stage(g,n)?1:0});return k?this.pick(L[k]):''}};
