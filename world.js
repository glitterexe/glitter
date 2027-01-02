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
load(w,p,s,t,y,pl,sc,sem){Object.assign(this,w,{sem,P:p.people,B0:p.bonds,posts:s,lines:t.lines,convs:{...t.convs,...sc.chats},story:y.storylets,areas:pl.areas,spots:pl.spots,scenes:sc.scenes,mems:sc.memories||{}});this.ids=Object.keys(this.P);this.gate={};sem.chapters.forEach((c,i)=>{for(const id of c.opens||[])this.gate[id]=i})},
// alt = the world as it was before a scene she is playing again (scenes.js): while it is there, everything happens in it and her own story is untouched.
alt:null,get W(){return this.alt||S.world},
// Every girl and person gets their records; someone added in a later version gets theirs the first time the game opens.
start(girls,g){this.girls=girls;const W=this.alt||(S.world??={t:0,rng:Math.random()*1e9|0,n:0,feed:[],me:{},rel:{},npc:{},bond:{},chats:{},notes:[],cal:[],flags:{},done:{},on:[]});
for(const x of girls){W.me[x]??={bio:'',mood:this.moods[0],status:this.statuses[0],away:'',interests:[],song:this.songs[0],...copy(this.profiles[x]||{}),pic:null,friends:[...this.firstFriends,...girls.filter(o=>o!==x)],asked:{},reqs:[],views:0};W.rel[x]??={};W.chats[x]??={};
for(const n of this.ids)W.rel[x][n]??={f:0,t:0,a:0,w:0,r:0,d:0,p:0,u:0,...this.P[n].start,mem:{},know:[],said:{}};for(const n of[...this.ids,...girls])W.chats[x][n]??={log:[],conv:null,wait:[]}}
for(const n of this.ids)W.npc[n]??={used:[],seen:0};for(const[a,b,v]of this.B0)W.bond[this.key(a,b)]??=this.pair(v);
for(const x of girls){W.me[x]={bag:{},gave:0,rep:{},buzz:0,top:[],wall:[],diary:[],goals:{},been:[],...W.me[x]};W.me[x].fans??=this.pop.start+Math.round(this.fame(x)*this.pop.buzz)}W.room??=[];W.eggs??={};W.owned??=[];for(const x of girls)W.me[x].ch??=this.place(x);
// gems arrived later than some saves: what she had already done counts
W.gems??=this.gems.start+girls.reduce((n,x)=>n+Object.keys(W.me[x].goals).length*this.gems.goal/2+Object.keys(W.kept?.[x]||{}).length*this.gems.memory/2,0);
if(!W.rivals){W.rivals=1;const B=(a,b,v)=>{const o=this.bond(a,b);o.rom=v;o.base.rom=v};B('nori','mika',0);B('julian','nori',Math.max(35,this.bond('julian','nori').rom));B('dex','mika',Math.max(25,this.bond('dex','mika').rom))}
// seen = which scenes each girl has lived through, for the replays
W.seen??=Object.keys(W.done).reduce((o,k)=>{const[,i,x]=/^scene:(.+)@(.+)$/.exec(k)||[];if(i)(o[i]??={})[x]=W.done[k];return o},{});
// girls who met Westbrook before the opening was written (3.9) carry on where they are
for(const x of girls)if(W.done['welcome@'+x]!=null&&W.flags['old_start@'+x]==null&&W.flags['gloss_on@'+x]==null){for(const k of['old_start','gloss_on','gloss_in'])W.flags[k+'@'+x]=W.t;if(!W.me[x].ch)for(const k of['cruz','gloss','pizza','crowd'])W.me[x].goals[k]=W.t}
// before 4.0 the first trend was announced twice: this week's post says this week's trend
const ad=[...W.feed].reverse().find(p=>p.by==='gloss'&&/trend/.test(p.text)&&p.text.includes('post ur look'));if(ad&&this.weekOf(ad.t)===this.week)ad.text=this.trend.text;
W.at??={};W.queue??=[];W.kept??={};this.tidy();
// a memory whose scene she already lived through in an older version goes in her scrapbook now
for(const x of girls){W.kept[x]??={};for(const i in this.mems){const t=W.done['scene:'+this.mems[i].saw+'@'+x];if(t!=null)W.kept[x][i]??=t}}if(!W.live){W.live=1;this.now(g)}if(!W.out){W.out=1;this.wake();this.roam()}this.crowd();
// saves from when each girl had her own story: the one who got furthest leads it
if(!W.lead){const far=x=>W.me[x].ch*100+Object.keys(W.me[x].goals).length+(x===g?.5:0);W.lead=[...girls].sort((a,b)=>far(b)-far(a))[0]}},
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
if(!p||!['talk','chance'].includes(q.kind)||this.old(g,id)||last!=null&&!(q.every&&this.W.t-last>=q.every)||this.early(g,id)||this.closed(g,q.place))continue;const{slot,wd,at,online,mood,...rest}=q.if||{};if(wd&&!wd.includes(d)||!this.test(rest,{g,who:n}))continue;
for(let s=this.slot;s<4;s++){if(slot&&!slot.includes(s)||p.open&&!p.open[s])continue;const here=q.any||q.cast.every(c=>s===this.slot?this.W.at[c]===q.place:(this.P[c].at?.[q.place]?.[s]||0)>0);if(here){out.push({id,who:n,place:q.place,slot:s});break}}}
return out.sort((a,b)=>a.slot-b.slot)},
// Her next steps, most pressing first. Each one: t what, s why or where, and how the button gets her there (go = a tab and view, or lead / plan).
agenda(g){const W=this.W,me=W.me[g],A=[],f=n=>this.first(n);if(W.scene)A.push({t:'Finish what you started',s:this.scenes[W.scene.id].title||'You’re in the middle of a conversation',go:['out']});const bf=!W.scene&&this.open(g,'home','bestie').find(i=>!this.musts(g).some(q=>q.scenes?.includes(i)));if(bf)A.push({t:this.scenes[bf].title,s:this.owner(bf)==='girls'?'The girls are in the living room':f(this.scenes[bf].cast[0])+' is at the door',hot:1,play:bf});
for(const e of W.cal)if(e.g===g&&e.state==='yes'&&e.t===W.t)A.push({t:'It’s time: '+e.title,s:'Happening right now',plan:e,hot:1});
for(const e of W.cal)if(e.g===g&&e.state==='asked')A.push({t:'Answer '+f(e.who)+'’s invitation',s:e.title,go:['cal']});
for(const n in W.chats[g])if(W.chats[g][n].conv&&this.choices(g,n).length)A.push({t:f(n)+' is waiting for your answer',s:'In Chat',who:n,go:['chat','chat',n]});
if(me.reqs.length)A.push({t:f(me.reqs[0])+' wants to be friends',s:'Accept the request',who:me.reqs[0],go:['web','who',me.reqs[0]]});
const own=this.step(g)?.lead?.id,L=this.leads(g).filter(l=>l.id!==own),hid=l=>this.P[l.who]?.secret?.includes(l.place),seen=new Set;for(const l of L){if(seen.has(l.who))continue;seen.add(l.who);const now=l.slot===this.slot,p=this.spots[l.place].name,any=this.scenes[l.id].any;
A.push({t:any||hid(l)?'Something’s happening at '+p:f(l.who)+(now?' has something to say':' will be around later'),s:(any||hid(l)?'':p+' · ')+(now?'right now':this.calendar.slots[l.slot].toLowerCase()),who:any||hid(l)?null:l.who,lead:l})}
// With no story waiting, there is always somebody to spend time with: whoever she is closest to who is around today and has not been seen yet.
const pal=this.company(g);if(pal)A.push(pal);if(this.slot>2)A.push({t:'Call it a night',s:'Sleep till morning. New day, new things to do.',sleep:1});
if(!pal&&this.slot<3)A.push({t:'Nobody’s around just now',s:'Let some time go by and see who turns up',wait:1});return A},
company(g){const W=this.W,B=n=>{const r=W.rel[g][n];return r.f+r.a*2+r.w},N=this.ids.filter(n=>this.P[n].at&&W.rel[g][n].f>=5&&this.like(g,n)>=0&&W.rel[g][n].said.seen!==this.day).sort((a,b)=>B(b)-B(a));
for(let s=this.slot;s<4;s++)for(const n of N){const p=s===this.slot?W.at[n]:Object.entries(this.P[n].at).filter(([k,c])=>c[s]>=.3&&!this.closed(g,k)).sort((a,b)=>b[1][s]-a[1][s])[0]?.[0];if(!p||this.closed(g,p)||this.P[n].secret?.includes(p)||this.spots[p].open&&!this.spots[p].open[s])continue;
const r=W.rel[g][n],up=this.stages.find(x=>r.f<x),left=up?Math.ceil((up-r.f)/6):0;return{t:'Spend time with '+this.first(n),s:this.spots[p].name+' · '+(s===this.slot?'right now':this.calendar.slots[s].toLowerCase())+(up&&left<9?' · close to “'+this.stageNames[this.stages.indexOf(up)+1]+'”':''),who:n,lead:{who:n,place:p,slot:s}}}return null},
// The next thing in her calendar that she has said yes to.
ahead(g){const e=this.W.cal.filter(e=>e.g===g&&e.state==='yes'&&e.t>this.W.t).sort((a,b)=>a.t-b.t)[0];return e?{e,t:e.title+' · '+this.until(e.t)}:null},
until(t){const d=(t>>2)-this.day;return d?d===1?'tomorrow':'in '+d+' days':'later today'},
// Straight on to a plan: the time in between passes as usual.
skip(g,e){while(this.W.t<e.t&&this.W.cal.includes(e))this.pass(g)},
// Following a lead: wait for the right part of the day if need be, and they are there when she arrives.
follow(g,l){const W=this.W;if(W.scene)return;if(l.next)this.sleep(g);while(this.slot<l.slot)this.pass(g);if(W.scene||W.cal.some(e=>e.g===g&&e.state==='yes'&&e.t===W.t))return;const q=this.scenes[l.id];for(const c of q?q.cast:[l.who])W.at[c]=l.place;const me=W.me[g];me.at=l.place;me.came=l.place+W.t;if(!me.been.includes(l.place))me.been.push(l.place);if(!q)W.rel[g][l.who].said.seen=this.day;else if(this.test(q.if,{g,who:l.who}))this.play(g,l.id,l.who)},
// ---- gems (gems, gifts in world.json): one purse for all three girls. W.owned = special pieces she has bought. The screen shows what just came in (W.gained).
earn(n){const W=this.W;if(!n)return;W.gems+=n;W.gained=(W.gained||0)+n},
spend(n){if(this.W.gems<n)return false;this.W.gems-=n;return true},
locked(id){return!!ITEM[id].gems&&!this.W.owned.includes(base(id))},
cost:L=>[...new Set(L.map(base))].reduce((n,i)=>n+ITEM[i].gems,0),
own(id){if(this.locked(id)&&this.spend(ITEM[base(id)].gems))this.W.owned.push(base(id));return!this.locked(id)},
buy(g,k){const B=this.W.me[g].bag;if(!this.spend(this.gifts[k].price))return false;B[k]=(B[k]||0)+1;return true},
// How a present goes down: what they love, what falls flat, otherwise whether it suits an interest. The same thing twice is worth half. One a day counts.
give(g,n,k){const me=this.W.me[g],r=this.W.rel[g][n],p=this.P[n],G=this.gifts[k],L=this.lines[n]?.gift,had=(r.gifts??=[]).includes(k),h=p.gifts?.love.includes(k)?2:p.gifts?.no.includes(k)?0:p.interests.some(i=>G.fits.includes(i.id))?2:1,x=(had||r.said.given===this.day)?.4:1;
r.said.given=this.day;r.gifts.push(k);r.mem.gift_from_you=this.W.t;me.gave++;this.met(g,n);const d=[{w:1,f:1},{w:4,f:2},{w:8,t:4,f:3,d:-4,u:-6,...p.romance&&r.t>=(p.pace||0)?{a:4}:{}}][h];this.bump(r,Object.fromEntries(Object.entries(d).map(([q,v])=>[q,v*x])));
return L?L[had?3:2-h]:h?'Thank you!! ♡':'Oh! Um. Thank you.'},
// ---- her semester (semester.json). What she is known for is the way she talks most; how known is her buzz, her style wins and her page views.
trait(g){if(this.W.flags['bully@'+g]!=null)return'mean';const R=this.W.me[g].rep,k=Object.keys(this.sem.traits).sort((a,b)=>(R[b]||0)-(R[a]||0))[0];return(R[k]||0)>=this.sem.known?k:''},
fame(g){const me=this.W.me[g];return Math.round(me.buzz+(me.wins||0)*4+me.views/25)},
// ---- the story, chapter by chapter. me.ch = the one she is in. It ends when all its `must` goals are done; whatever a later chapter opens stays shut until then (early).
chapter(g){return this.W.me[g].ch},
musts(g,ch=this.chapter(g)){return this.sem.goals.filter(q=>q.ch===ch&&q.must)},
early(g,id){return(this.gate[id]||0)>this.chapter(g)&&!this.W.me[g].been.includes(id)},
// A place that is not on her map: invitation only (until `free`, if it has one), or later in the story.
closed(g,s){const p=this.spots[s];return!!p&&(!!p.invite&&!(p.free&&this.test({flag:p.free},{g}))||this.early(g,s))},
// Saves from before chapters were kept: where she is by what has happened to her.
place(g){const G=this.W.me[g].goals,f=k=>this.W.flags[k+'@'+g]!=null,n=(...L)=>L.filter(k=>G[k]!=null).length;
return f('ball_over')?6:this.W.kept?.[g]?.whispers!=null?5:f('lake_over')?f('tiff_settled')?4:3:n('pals','been','irl','shared')<3?0:n('knows','did','top','close','mems','gift','battle')<3?1:2},
// The one thing that moves the story on, as a step for her to take: a scene to walk into, a plan to wait for, a message to answer, or a page to open.
step(g){const W=this.W,q=this.musts(g).find(q=>W.me[g].goals[q.id]==null);if(!q)return null;const a={t:q.text,s:q.hint,gem:this.gems.goal,go:q.go.map(x=>x==='$me'?g:x)};
if(q.dress)return{...a,dress:1};if(q.id==='knows')return{...a,...this.lesson(g)};
if(q.scenes){const l=q.scenes.map(i=>this.way_to(g,i)).find(Boolean);return l?l.place==='home'?{...a,play:l.id,at:l.slot+(l.next?4:0)}:{...a,lead:l}:{...a,wait:1}}
if(q.plan){const e=W.cal.find(e=>e.g===g&&e.scene===q.plan);return!e?{...a,wait:1}:e.state!=='yes'?{...a,s:'Answer '+this.first(e.who)+'’s invitation'}:e.t===W.t?{...a,s:'It’s time!',plan:e,hot:1}:{...a,s:this.date(e.t).text+' · '+this.date(e.t).slot+' · '+this.until(e.t),skip:e}}
if(q.chat)return W.chats[g][q.chat].conv?{...a,s:this.first(q.chat)+' is waiting for your answer',who:q.chat,go:['chat','chat',q.chat]}:{...a,who:q.chat,wait:1};return a},
// The next time a scene could happen, today or tomorrow, as a lead.
way_to(g,id){const q=this.scenes[id],p=this.spots[q.place],{slot,...rest}=q.if||{};if(this.W.done['scene:'+id+'@'+g]!=null||this.early(g,id)||!this.test(rest,{g,who:q.cast[0]}))return null;
const ok=s=>(!slot||slot.includes(s))&&(!p.open||p.open[s])&&(q.any||q.cast.every(c=>this.P[c].at?.[q.place]?.[s]>0));
for(let i=0;i<8;i++){const s=i%4;if(i>=this.slot&&ok(s))return{id,who:q.cast[0],place:q.place,slot:s,next:i>3}}return null},
count(g,k){const W=this.W,me=W.me[g],R=Object.entries(W.rel[g]).filter(([n])=>!this.P[n].page),N=f=>R.filter(([n,r])=>f(r,n)).length;
return k==='pals'?me.friends.filter(n=>this.lines[n]&&n!=='pixie').length:k==='been'?me.been.length:k==='irl'?N(r=>r.said.irl!=null):k==='shared'?me.shared|0:k==='mems'?Object.keys(W.kept[g]||{}).length:
k==='wall'?me.wall.length:k==='bowed'?me.bowed|0:k==='wins'?me.wins|0:k==='bully'?me.bully||0:k==='stars'?[...W.feed].reverse().find(p=>p.by===g&&p.fit)?.stars|0:k==='fans'?me.fans:k==='top'?!!me&&me.top.length:k==='did'?N(r=>r.mem.did!=null):k==='gave'?me.gave|0:k==='eggs'?Object.keys(W.eggs).length:k==='close'?N(r=>r.f>=this.stages[1]):k==='knows'?Math.max(0,...R.map(([n,r])=>r.know.filter(x=>this.interests[x]).length)):
k==='ranked'?N((r,n)=>this.lines[n]?.top&&this.tops(n,g).indexOf(g)>=0):k==='signed'?N((r,n)=>this.sign(g,n)):0},
// Goals tick themselves off and she writes in her diary when something worth writing about has happened.
journal(g){const W=this.W,me=W.me[g],x={g};let n=0,on=0;
for(let go=1;go;){go=0;for(const q of this.sem.goals)if(q.ch<=me.ch&&me.goals[q.id]==null&&this.test(q.if,x)){me.goals[q.id]=W.t;me.buzz+=2;this.grow(g,this.pop.goal);this.earn(this.gems.goal);this.note(g,'✓ '+q.text+' · +'+this.gems.goal+' 💎',['room','diary','story'])}
const M=this.musts(g);if(M.length&&M.every(q=>me.goals[q.id]!=null)){me.ch++;go=on=1;me.turned=me.ch;this.earn(this.gems.chapter);this.note(g,'✧ Chapter '+(me.ch+1)+': '+this.sem.chapters[me.ch].title,['room','diary','story'])}}
for(const e of this.sem.entries)if(n<2&&!me.diary.some(d=>d[1]===e.id)&&this.test(e.if,x)){me.diary.push([W.t,e.id]);n++}
if(n)this.note(g,'You wrote in your diary ✎',['room','diary']);if(on&&!W.scene)this.happen(g)},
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
// The trend changes on Monday mornings, when GLOSS announces it. Her first weekend (week 0) is the GLOSS challenge.
get week(){return this.weekOf(this.W.t)},weekOf(t){return((t>>2)+5)/7|0},
get trend(){return this.trends[this.week%this.trends.length]},
get secrets(){return this.eggs.length+this.ids.filter(n=>this.lines[n]?.egg).length},
get hidden(){return[...this.eggs,...this.ids.filter(n=>this.lines[n]?.egg).map(n=>({id:'@'+n,by:n,...this.lines[n].egg}))]},
stage(g,n){const f=this.W.rel[g][n].f;return this.stages.filter(s=>f>=s).length},
status(n){return this.W.npc[n].status||this.P[n].status},
away(n){const L=this.posts.away[n]||['away'];return this.W.npc[n].away||this.spots[this.W.at[n]]?.away||L[(this.day+n.length)%L.length]},
shown(g,n){const r=this.W.rel[g][n];return this.P[n].interests.filter(i=>!i.hide||r.f>=i.hide||r.know.includes(i.id))},
// ---- how a way of talking lands on one person. The same line warms one and annoys another; flirting before they trust her backfires.
react(g,n,tone){const p=this.P[n],r=this.W.rel[g][n],T=this.tones[tone],R=this.W.me[g].rep;if(!p||!T)return'';if(this.sem.traits[tone])R[tone]=(R[tone]||0)+1;const m=(p.likes?.[tone]??1)*(p.moods?.[this.W.npc[n].mood]?.tones?.[tone]??1);
this.met(g,n);if(T.gate&&r.t<(p.pace||0)){this.bump(r,{a:-1,t:-2,f:1,d:3});r.mem.toofast=this.W.t;return'toofast'}
if(m<0){this.bump(r,{w:3*m,t:2*m,d:-7*m,r:(T.fx.r||0)*-m,f:1});r.mem.hurt=this.W.t;return'bad'}
const fx=m>1&&T.like||T.fx,d={f:1},shy=Object.entries(p.wary||{}).reduce((a,[k,v])=>this.W.flags[k+'@'+g]!=null?a*v:a,1);for(const k in fx)d[k]=(d[k]||0)+fx[k]*m*(fx[k]>0?shy:1);this.bump(r,d);if(d.d>0){r.mem.hurt=this.W.t;return'bad'}return m>1.2?'great':'ok'},
// ---- conditions and effects: the two little languages that story.json and talk.json are written in.
test(c,x={}){if(!c)return true;const W=this.W,d=this.date(),w=n=>n==='$who'?x.who:n,A=v=>Array.isArray(v)?v:[v],In=(v,a,b)=>v>=(a??-1e9)&&v<=(b??1e9),me=W.me[x.g];   // or: any one of these; noplan: nothing in her calendar for that scene
return Object.entries(c).every(([k,v])=>k==='or'?v.some(c=>this.test(c,x)):k==='noplan'?!W.cal.some(e=>e.g===x.g&&e.scene===v):k==='day'?In(this.day,v[0],v[1]):k==='slot'?v.includes(this.slot):k==='wd'?v.includes(d.wd):
k==='flag'?A(v).every(f=>W.flags[this.fill(f,x)]!=null):k==='no'?A(v).every(f=>W.flags[this.fill(f,x)]==null):
k==='bond'?In(this.bond(w(v[0]),w(v[1]))[v[2]],v[3],v[4]):k==='rel'?!!x.g&&(Array.isArray(v[0])?v:[v]).every(q=>In(W.rel[x.g][w(q[0])][q[1]]||0,q[2],q[3])):k==='like'?!!x.g&&In(this.like(x.g,w(v[0])),v[1],v[2]):
k==='other'?!!x.g&&this.ids.some(n=>n!==w(v[0])&&this.P[n].romance&&(W.rel[x.g][n][v[1]]||0)>=v[2]):
k==='friend'?!!me?.friends.includes(w(v)):k==='nofriend'?!!me&&!me.friends.includes(w(v))&&!me.reqs.includes(w(v)):
k==='mem'?W.rel[x.g]?.[w(v[0])].mem[v[1]]!=null:k==='nomem'?W.rel[x.g]?.[w(v[0])].mem[v[1]]==null:k==='online'?W.on.includes(w(v)):
k==='after'?In(W.t-W.done[this.doneKey(this.story.find(s=>s.id===v[0])||{id:v[0]},x)],v[1]):k==='bday'?this.P[x.who]?.bday?.[0]===d.m&&this.P[x.who].bday[1]===d.d:
k==='wear'?A(v).includes(this.top(S.fits[x.g])):k==='has'?A(v).every(c=>c==='Makeup'?Object.values(S.fits[x.g].Makeup||{}).some(Boolean):Object.values(S.fits[x.g]).some(i=>ITEM[i]?.cat===c)):
k==='mood'?W.npc[w(v[0])].mood===v[1]:k==='saw'?A(v).every(s=>W.done['scene:'+s+'@'+x.g]!=null):k==='nosaw'?A(v).every(s=>W.done['scene:'+s+'@'+x.g]==null):
k==='dressed'?A(v).some(o=>this.right(S.fits[x.g],o)):k==='worn'?(w=>A(v).some(q=>w.ids.includes(q)||w.lines.includes(q)||q==='set'&&w.sets.length>0||q==='gown'&&w.ids.some(i=>ITEM[i].wide)))(this.shopwear(S.fits[x.g])):k==='kept'?A(v).every(i=>W.kept[x.g]?.[i]!=null):
k==='stars'?!!x.g&&In(this.level(S.fits[x.g],{event:v[0]}),v[1],v[2]):k==='rep'?!!me&&In(v[0]==='buzz'?this.fame(x.g):me.rep[v[0]]||0,v[1],v[2]):k==='known'?!!me&&A(v).includes(this.trait(x.g)):k==='count'?!!me&&In(this.count(x.g,v[0]),v[1],v[2]):k==='chapter'?!!me&&In(this.chapter(x.g),v[0],v[1]):k==='top'?!!me&&me.top.includes(w(v)):
k==='into'?!!x.g&&!!this.unsaid(x.g,x.who):k==='know'?!!x.g&&W.rel[x.g][w(v[0])].know.includes(v[1]):k==='with'?me?.love===w(v):k==='me'?A(v).includes(x.g):k==='notme'?!A(v).includes(x.g):k==='without'?me?.love!==w(v):k==='at'?W.at[w(v[0])]===v[1]:k==='ahead'?!!me&&this.fans(x.g)>this.fans(w(v)):k==='single'?!me?.love:k==='taken'?!!me?.love:false)},
run(ops,x={}){if(x.re)return;const W=this.W,p=x.g?this.pal(x.g):n=>n,w=n=>n==='$who'?x.who:p(n),T=s=>this.fill(s,x),g=x.g;
for(const o of ops||[]){if(o.if&&!this.test(o.if,x))continue;for(const[k,v]of Object.entries(o)){
if(k==='post')x.post=this.post(w(v[0]),T(v[1]),v[2]);
else if(k==='comment'){const q=v[2]?this.last(w(v[2])):x.post;if(q)this.comment(q,w(v[0]),v[1][0]==='@'?this.pick(this.lines[w(v[0])][v[1].slice(1)]):T(v[1]))}
else if(k==='bond'){const b=this.bond(w(v[0]),w(v[1]));this.bump(b,v[2]);this.bump(b.base,Object.fromEntries(Object.entries(v[2]).map(([q,d])=>[q,d/2])))}
else if(k==='set')Object.assign(W.npc[w(v[0])],v[1]);
else if(k==='flag')W.flags[T(v)]=W.t;else if(k==='unflag')delete W.flags[T(v)];
else if(k==='trend')x.post=this.post('gloss',this.trend.text);
else if(k==='word'){const ok=W.flags.whispers_on!=null&&W.flags.whispers_end==null,L=(g?this.gossip(g,W.flags.whispers_kind!=null):[]).filter(q=>!W.feed.some(p=>p.text.includes(q.text))&&!W.rumors?.some(t=>t.includes(q.text)));if(L.length){x.post=this.post(ok?'whispers':'cruz',(ok?'overheard: ':'heard at the door last nite: ')+this.pick(L).text);this.note(g,(ok?'westbrook_whispers':'Cruz')+' posted about you…',['post',x.post.id])}}
else if(k==='fitcheck'){if(W.battles!==false)x.post=this.fitcheck()}
else if(k==='mood')W.npc[w(v[0])].mood=v[1];
else if(!g)continue;   // the rest is about the girl who is playing
else if(k==='rel')this.bump(W.rel[g][w(v[0])],v[1]);
else if(k==='mem')W.rel[g][w(v[0])].mem[v[1]]=W.t;else if(k==='rep')for(const q in v)q==='buzz'?(W.me[g].buzz+=v[q],this.grow(g,v[q]*this.pop.buzz)):W.me[g].rep[q]=(W.me[g].rep[q]||0)+v[q];else if(k==='fans')this.grow(g,v);
else if(k==='know')this.learn(g,w(v[0]),v[1],W.scene?'@'+W.scene.place:w(v[0]));
else if(k==='meet'||k==='plan')this.ask(g,w(v[0]),k==='plan',v[1]);
else if(k==='later')W.queue.push({t:W.t+v[0],g,who:x.who,do:v[1]});else if(k==='keep')for(const x of this.scenes[W.scene?.id]?.shared?this.girls:[g])this.hold(x,v);else if(k==='gems')this.earn(v);
else if(k==='dm')this.begin(g,w(v[0]),v[1]);
else if(k==='ping'){this.tell(g,w(v),this.pick(this.lines[w(v)].ping));this.note(g,this.first(w(v))+' sent you a message',['chat',w(v)])}
else if(k==='note')this.note(g,T(v[0]),v[1]);
else if(k==='invite')this.invite(g,w(v[0]),T(v[1]),v[2],v[3]);
else if(k==='friend')this.befriend(g,w(v));
else if(k==='request'){if(!W.me[g].friends.includes(w(v))&&!W.me[g].reqs.includes(w(v))){W.me[g].reqs.push(w(v));this.note(g,this.first(w(v))+' wants to be friends',['web','alerts'])}}
else if(k==='unfriend'){const me=W.me[g];if(me.friends.includes(w(v))){me.friends=me.friends.filter(q=>q!==w(v));this.note(g,this.first(w(v))+' removed you from their friends',['who',w(v)])}}
else if(k==='love'){W.me[g].love=w(v);W.me[g].status='Taken ♡ '+this.first(w(v));W.npc[w(v)].status='Taken ♡ '+this.first(g);this.bump(W.rel[g][w(v)],{a:10,t:5})}}}},
// ---- time. Nothing moves until she passes time or sleeps; then everyone who is online lives a little.
pass(g){this.W.t++;this.now(g);this.tidy()},
// ---- her best friends: the two girls she is not playing. Scripts call them $a and $b and give them lines by name (@key = their own words in talk.json), so one script serves all three.
// They wear what she last dressed them in (dressed), comment on what she posts, and come over (scenes of kind bestie, at home).
pal(g){const o=this.girls.filter(x=>x!==g);return n=>n==='$a'?o[0]:n==='$b'?o[1]:n},
outfit(n,s){const d=this.scenes[this.W.scene?.id]?.dress;return this.dressed(n,d,d||this.spots[s]?.wear)},
// What she has on, unless it is wrong for the occasion: then a look saved for it, or (for a scene with a dress code) one that suits it, or one of her presets (looks in world.json), with the hair and makeup she has.
// Everyday places take whatever she is wearing. Before her first outfit (the GLOSS challenge) only a dress code changes her.
dressed(n,must,o=must){const now=S.fits[n],B=(S.books[n]||[]).map(paid),ok=f=>this.level(f,{event:o})>(must?1:0);if(!o||ok(now))return now;const own=B.find(f=>f.for===o)||must&&B.find(ok);if(own)return own;
if(!must&&(this.W.flags['gloss_in@'+n]==null||['cozy','class'].includes(o)&&(now.Dresses||now.Tops&&(now.Skirts||now.Shorts||now.Jeans))))return now;return{...this.preset(n,o)||now,...now.Hair&&{Hair:now.Hair},...now.Makeup&&{Makeup:now.Makeup}}},
// Her presets for an occasion take turns, one a day.
preset(n,o){const L=(this.looks[n]||[]).filter(f=>f.for===o);return L[this.day%L.length]},
cheer(g){for(const p of this.W.feed.slice(-12))if(p.by===g&&!p.pals){p.pals=1;for(const n of this.girls)if(n!==g&&this.rnd()<.7)this.comment(p,n,this.pick(this.lines[n][p.fit?'fitcheer':'cheer']))}},
// Switching girls: whatever scene the last one was in is kept with her, and this one picks up where she left off.
turn(g){const W=this.W;if(W.scene?.re)this.finish();const from=W.lead??=g,o=W.scene;
if(o&&o.g!==g){if(this.personal(o.id))W.me[o.g].scene=o;else Object.assign(o,{g,cast:o.cast.map(n=>n===g?o.g:n)});if(W.scene.g!==g)W.scene=null}
if(from!==g)this.baton(from,g);W.lead=g;if(!W.scene&&W.me[g].scene){W.scene=W.me[g].scene;delete W.me[g].scene}
// the very first day: Pixie is under the desk
if(!W.scene&&W.done['welcome@'+g]==null&&W.done['scene:pixie_hi@'+g]==null)this.play(g,'pixie_hi')},
// ---- one story for the three of them. Whoever is played next picks it up where the last one left it: the chapter, its goals, what has happened and been decided, and whatever was about to (plans, a message waiting for an answer).
// What is hers stays hers: how people feel about her, her page and followers, her clothes, her time with the boys (personal) and the flags in `own` (semester.json).
personal(i){const q=this.scenes[i];return['talk','date','invite'].includes(q.kind)&&!!this.P[q.cast[0]]?.romance&&!this.sem.goals.some(x=>x.plan===i||x.scenes?.includes(i))},
baton(a,b){const W=this.W,A=W.me[a],B=W.me[b],copyKeys=(o,mine)=>{for(const k of Object.keys(o))if(k.endsWith('@'+b)&&!mine(k.slice(0,-b.length-1)))delete o[k];for(const k of Object.keys(o))if(k.endsWith('@'+a)&&!mine(k.slice(0,-a.length-1)))o[k.slice(0,-a.length)+b]=o[k]};
copyKeys(W.flags,k=>this.sem.own.includes(k));copyKeys(W.done,k=>k.startsWith('scene:')&&this.scenes[k.slice(6)]&&this.personal(k.slice(6)));
B.ch=A.ch;B.goals={...A.goals};if(A.turned){B.turned=A.turned;delete A.turned}W.kept[b]={...W.kept[a],...W.kept[b]};for(const n of A.friends)if(n!==b&&!B.friends.includes(n))B.friends.push(n);
for(const n of this.ids)if(!this.P[n].romance||this.P[n].hears)W.rel[b][n].f=Math.max(W.rel[b][n].f,W.rel[a][n].f);
const M=this.musts(b);for(const e of W.cal)if(e.g===a&&M.some(q=>q.plan===e.scene&&e.scene))e.g=b;for(const q of W.queue)if(q.g===a&&q.do.some(o=>o.flag||o.unflag))q.g=b;
for(const n in W.chats[a]){const c=W.chats[a][n],id=c.conv?.id;if(id&&!W.chats[b][n].conv&&(id==='lake_gate'||M.some(q=>q.chat===n&&B.goals[q.id]==null))){c.conv=null;this.begin(b,n,id)}}
for(const e of this.sem.entries)if(!B.diary.some(x=>x[1]===e.id)&&this.test(e.if,{g:b}))B.diary.push([W.t,e.id])},
sleep(g){const r=this.perks(S.fits[g]).rest;do this.pass(g);while(this.slot);this.earn(r)},
now(g){const W=this.W,we=[0,6].includes(this.date().wd);W.on=this.ids.filter(n=>this.rnd()<(this.P[n].online[this.slot]??0)*(we?1.15:1));this.crowd();if(!this.slot)this.wake();this.roam();
for(const n of W.on){if(this.rnd()<(this.P[n].chatty??.4))this.update(n);this.browse(n)}this.mingle();
if(!this.slot){this.relax();this.rank(g);if(W.t){this.earn(this.gems.day);this.grow(g,W.me[g].friends.length*this.pop.day);this.cool(g)}}this.ripe();this.happen(g);this.cheer(g);this.journal(g);this.answer();this.due();for(const x of this.girls)W.me[x].views+=this.rnd()*(W.me[x].friends.length+1)/2|0},
// What a choice set in motion arrives when its time comes (later in a story script). A message waits if she is in the middle of another chat with them.
ripe(){const W=this.W,due=W.queue.filter(q=>q.t<=W.t);W.queue=W.queue.filter(q=>q.t>W.t);for(const q of due){if(q.do.some(o=>o.dm&&W.chats[q.g][o.dm[0]==='$who'?q.who:o.dm[0]].conv)){q.t=W.t+1;W.queue.push(q)}else this.run(q.do,{g:q.g,who:q.who})}},
// A memory for her scrapbook (memories in scenes.json). The screen tells her about the newest one.
hold(g,i){const K=this.W.kept[g]??={};if(K[i]==null&&this.mems[i]){K[i]=this.W.t;this.W.newmem=i;this.earn(this.gems.memory)}},
// Stories from story.json. A chat that is still open is never interrupted by another one.
doneKey(s,x){return s.id+(s.per?'@'+x.g:'')+(s.for?'#'+x.who:'')},
happen(g){const W=this.W;let n=0;
for(const s of this.story)if(!this.early(g,s.id))for(const who of s.for?this.ids.filter(i=>s.for==='people'||this.P[i][s.for]):[undefined]){const x={g,who},k=this.doneKey(s,x),last=W.done[k];
if(last!=null&&(!s.every||W.t-last<s.every))continue;if(s.do.some(o=>o.dm&&W.chats[g][o.dm[0]==='$who'?who:this.pal(g)(o.dm[0])].conv))continue;
if(!this.test(s.if,x)||this.rnd()>(s.chance??1))continue;W.done[k]=W.t;this.run(s.do,x);if(++n>=this.keep.events)return}},
// People who were away answer what she sent, and decide about her friend request, once they are online.
answer(){const W=this.W;for(const n of W.on)for(const[id,g,...said]of(W.npc[n].owe||[]).splice(0)){const p=W.feed.find(q=>q.id===id);if(p)this.retort(g,p,n,...said)}
for(const g of this.girls){const me=W.me[g];for(const n of W.on){const c=W.chats[g][n];
if(c.wait.length){for(const[k,a]of c.wait.splice(0))this.reply(g,n,k,a);this.note(g,this.first(n)+' wrote back',['chat',n])}
if(me.asked[n]!=null&&W.rel[g][n].f>=(this.P[n].open||0)&&this.like(g,n)>-20){this.befriend(g,n);this.note(g,this.first(n)+' added you as a friend ♡',['who',n])}}}},
// ---- plans. An invitation waits for her answer; a plan she said yes to and missed is remembered.
invite(g,n,title,when,conv,yes,sc){const W=this.W;let t=W.t+1;while(t%4!==when.slot||when.wd!=null&&this.date(t).wd!==when.wd)t++;
if(W.cal.some(e=>e.g===g&&e.who===n&&e.t===t))return;W.cal.push({id:++W.n,g,who:n,title,t,conv,...sc&&{scene:sc[0],place:sc[1]},state:yes?'yes':'asked'});if(!yes)this.note(g,this.first(n)+' invited you: '+title,['cal'])},
due(){const W=this.W;for(const e of W.cal){if(e.state!=='yes')continue;if(e.t===W.t)this.note(e.g,'It’s time: '+e.title,e.scene?['out',e.place]:['chat',e.who]);
else if(e.t<W.t){const r=W.rel[e.g][e.who];r.mem.stoodup=W.t;this.bump(r,{t:-6,w:-3})}}
W.cal=W.cal.filter(e=>e.t>=W.t&&e.state!=='no')},
plan(g,n){return this.W.cal.find(e=>e.g===g&&e.who===n&&e.state==='yes'&&e.t===this.W.t)},
// A plan to meet in person: the next date they have in them for her (scenes.json), or just time together where they usually are.
ask(g,n,yes,id,spot){if(this.W.cal.some(e=>e.g===g&&(id?e.scene===id:e.who===n&&e.scene)))return;id??=Object.keys(this.scenes).find(i=>{const q=this.scenes[i];return q.kind==='date'&&q.cast[0]===n&&this.W.done['scene:'+i+'@'+g]==null&&this.test(q.if,{g,who:n})})||'meetup';
const q=this.scenes[id],s=q.place||spot||Object.keys(this.P[n].at).find(k=>!this.closed(g,k)&&!this.P[n].secret?.includes(k));this.invite(g,n,(q.title||(this.spots[s].with?.label||'Meet up')+' with '+this.first(n))+' · '+this.spots[s].name,q.when||{slot:this.slot<1?1:2},null,yes,[id,s])},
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
const R=this.W.rel[g][n],ask=this.shown(g,n).filter(i=>L.ask?.[i.id]).map(i=>[i.id,(R.know.includes(i.id)?'✓ ':'')+this.interests[i.id]]).sort((a,b)=>(a[1][0]==='✓')-(b[1][0]==='✓'));if(ask.length)T.push(['ask','Ask about…',ask]);
if(L.compliment)T.push(['compliment','Compliment',0]);if(L.flirt)T.push(['flirt','Flirt',0]);
const gos=Object.keys(L.gossip||{}).map(i=>[i,(this.slip(g,n,i)?'✎ ':'')+this.first(i)]);if(gos.length)T.push(['gossip','Gossip about…',gos]);if(L.hang0)T.push(['invite','Hang out online…',Object.entries(this.online).map(([k,o])=>[k,o.label])]);
const go=L.meet0?Object.keys(this.P[n].at||{}).filter(s=>!this.closed(g,s)&&this.spots[s].with&&!this.P[n].secret?.includes(s)).map(s=>[s,this.spots[s].with.label]):[];if(go.length)T.push(['meet','Meet up…',go]);if(L.random)T.push(['random','Ask something random',0]);
const bag=Object.entries(this.W.me[g].bag).filter(([k,c])=>c>0&&this.gifts[k]).map(([k,c])=>[k,this.gifts[k].icon+' '+this.gifts[k].label+(c>1?' ×'+c:'')]);if(bag.length)T.push(['gift','Give a gift…',bag]);
return T.map(t=>[...t,t[0]==='ask'?this.asked(g,n):this.W.rel[g][n].said[t[0]]===this.day])},
speak(g,n,k,a){const W=this.W;this.did(g,'hi');if(k==='invite')this.did(g,'online');if(k==='gift'){if(!(W.me[g].bag[a]>0))return;W.me[g].bag[a]--}W.rel[g][n].said[k]=k==='ask'?W.t:this.day;this.tell(g,n,this.fill(this.pick(this.say[k]),{arg:k==='ask'?this.interests[a].replace(' (secret)',''):k==='invite'?this.online[a].label.toLowerCase():k==='meet'?this.spots[a].with.label.toLowerCase():k==='gift'?this.gifts[a].label.toLowerCase():a&&this.first(a)}),g);
if(W.on.includes(n))return this.reply(g,n,k,a);W.chats[g][n].wait.push([k,a]);this.tell(g,n,this.away(n),n,1)},
reply(g,n,k,a){const W=this.W,L=this.lines[n],r=W.rel[g][n],st=this.stage(g,n);let t,more,act,tip,got;this.met(g,n);
if(k==='hi'){const m=Object.keys(L.mem||{}).find(q=>r.mem[q]!=null&&!r.said['m'+q]);if(m){r.said['m'+m]=1;t=L.mem[m]}else t=L.hi[st];this.bump(r,{f:2,w:1})}
else if(k==='ask'){t=L.ask[a];if(this.learn(g,n,a,n)){got=[n,a];this.bump(r,{f:3,t:3});if(W.me[g].interests.includes(a)&&L.same){t+=' '+L.same;this.bump(r,{w:3})}}
more='ask_'+n+'_'+a;if(!this.convs[more]||r.mem[more]!=null)more=0;else r.mem[more]=W.t}
else if(k==='compliment')t=L.compliment[this.react(g,n,'sweet')==='bad'||!st?0:1];
else if(k==='flirt')t=L.flirt[this.react(g,n,'flirty')==='toofast'?0:r.a<45?1:2];
else if(k==='gossip'){if(r.t<20)t=L.nogossip;else{t=L.gossip[a];if(!r.know.includes('~'+a))r.know.push('~'+a);this.bump(r,{f:1});tip=this.slip(g,n,a);if(tip&&this.learn(g,a,tip[0],n))got=[a,tip[0]]}}
else if(k==='gift')t=this.give(g,n,a);
else if(k==='random'){t=this.pick(L.random);this.bump(r,{f:2,w:1})}
else if(k==='invite'){const yes=r.w+r.a+r.f/2>=45&&this.like(g,n)>0&&!(this.W.t-r.mem.hung<12);t=L.invite[+yes];if(yes){more='hang';act=this.online[a]?.text}}
else if(k==='meet'){const yes=r.f>=18&&r.t>=6&&this.like(g,n)>=0&&!W.cal.some(e=>e.g===g&&e.who===n&&e.scene);t=L.meetask[+yes];if(yes)this.ask(g,n,true,undefined,a)}
this.tell(g,n,this.fill(t,{g,who:n}));if(tip)this.tell(g,n,tip[1]);if(got)W.chats[g][n].log.push({by:'',text:this.news(...got),t:W.t,note:1});if(act)this.tell(g,n,'✧ '+this.fill(act,{g,who:n}),g);if(more)this.begin(g,n,more,true)}};
