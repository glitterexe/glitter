// Out in the world: moods, where everyone is, doing things together, and scenes (scenes.json, written in story/*.txt) with their replays. Rules only; the screens are in life.js.
Object.assign(World,{
// ---- moods. Everyone with moods (people.json) wakes up in one; it changes how her words land that day (react) and what they are like in person.
wake(){const wd=this.date().wd;for(const n of this.ids){const M=this.P[n].moods;if(!M)continue;const K=Object.keys(M),w=k=>M[k].wd?.[wd]??M[k].w;let r=this.rnd()*K.reduce((a,k)=>a+w(k),0);this.W.npc[n].mood=K.find(k=>(r-=w(k))<0)||K[0]}},
// ---- out in the world. Every part of the day people are somewhere (at in people.json = their chance to be at each spot), unless they have a date to keep.
roam(){const W=this.W;W.at={};for(const n of this.ids){if(!this.P[n].at)continue;let r=this.rnd();for(const s in this.P[n].at)if(!(this.spots[s].free&&W.flags.lake_done==null)&&(r-=this.P[n].at[s][this.slot])<0){W.at[n]=s;break}}
for(const e of W.cal)if(e.scene&&e.t===W.t&&e.state==='yes')W.at[e.who]=e.place},
there(s){return this.ids.filter(n=>this.W.at[n]===s)},
// She goes somewhere (nothing = home). Once each part of the day, a chance meeting may be waiting there.
go(g,s){const me=this.W.me[g];if(this.closed(g,s))s=null;me.at=s||null;if(s&&!me.been.includes(s))me.been.push(s);if(!s||this.W.scene||me.came===s+this.W.t)return;me.came=s+this.W.t;const c=this.open(g,s,'chance').find(i=>this.rnd()<(this.scenes[i].chance??.6));if(c)this.play(g,c)},
// Rooms inside a place (in, rooms, seats, door in places.json): which one she is in, who is in it, and walking up to a door that not everybody gets through. Returns what she is told there.
room(g){const me=this.W.me[g];return me.at&&this.spots[me.room]?.in===me.at?me.room:me.at},
around(s,room){const seat=this.spots[s].seats||{};return this.there(s).filter(n=>!seat[n]||seat[n]===room)},
knock(g,door){const d=this.spots[door],ok=d.enter.find(q=>this.test(q.if,{g}));if(ok)this.W.me[g].room=d.to;return ok?ok.text:d.no},
// A drink from a menu, for herself or sent to someone in the building: one order each part of the day. It lands better if it is one they like (love).
order(g,d,n){const W=this.W,me=W.me[g],ps=n&&this.P[n];if(me.sip===W.t||!this.spend(d.price))return'';me.sip=W.t;if(!n){this.run(d.fx,{g});return this.pick(d.text)+(d.clue?this.clue(g,me.at)||' The napkin says “ask again tomorrow.”':'')}
const r=W.rel[g][n],hit=d.love?.includes(n);this.bump(r,{w:hit?5:3,f:2,a:ps.romance&&this.stage(g,n)?1:0});r.mem.drink=W.t;return this.fill(this.pick(this.lines[n]?.cheers||this.say.cheers),{g,who:n})+(hit?' ✧ That’s one of '+this.first(n)+'’s favorites.':'')},
// Staying a while passes the time. Whoever is around gets a little more used to her.
// Doing something together (with in places.json). It goes better when she remembers what they are into: that is what knowing someone is for.
hang(g,n,s,date){const W=this.W,r=W.rel[g][n],A=this.spots[s].with,p=this.P[n],hit=p.interests.find(i=>A.fits.includes(i.id)&&r.know.includes(i.id)),L=this.lines[n]?.with?.[s];
const nu=!hit&&p.interests.find(i=>!i.hide&&A.fits.includes(i.id)&&this.lines[n]?.told?.[i.id]&&!r.know.includes(i.id)),says=nu?this.lines[n].told[nu.id]:L&&L[hit?1:0];if(nu)this.learn(g,n,nu.id,'@'+s);
r.mem.did=W.t;this.did(g,'together');this.met(g,n);this.bump(r,hit?{w:4,t:3,f:2,a:p.romance&&r.t>=(p.pace||0)?2:0}:{w:2,f:2,t:1});
const t=this.fill(this.pick(A.text),{g,who:n})+(says?' “'+says+'”':'')+(hit?' ✧ You remembered '+this.first(n)+' is into '+this.interests[hit.id]+', and it showed.':'')+(hit||this.rnd()<.5?this.clue(g,n):'');if(!date){r.said.hang=r.said.irl=W.t;this.pass(g)}return t},
// A clue for one of the Lobby's secret words (clue in world.json eggs and in the regulars' egg lines): found by lingering somewhere or from a friend, and kept in her diary.
clue(g,src){const W=this.W,C=W.clues??={},e=this.hidden.find(e=>(e.at===src||e.from===src)&&C[e.id]==null&&W.eggs[e.id]==null);if(!e)return'';C[e.id]=W.t;this.note(g,'✎ A clue about the Lobby went in your diary',['room','diary','secrets']);return' '+e.clue},
linger(g,s,room=s){this.did(g,'linger');for(const n of this.there(s))this.bump(this.W.rel[g][n],{f:1});this.pass(g);const got=this.overhear(g,s);return this.pick((this.spots[room].do||this.spots[s].do).text)+(got||(this.rnd()<.6?this.clue(g,s):''))},
// A choice said a certain way lands on whoever she is talking to just then: the person the scene is about if they are there, otherwise the first one in front of her.
// A scene all three girls are in (shared) happens once, whoever is being played.
// ---- replays: any scene with a title that one of the girls has lived through. Nothing in a replay counts, and whatever she was in the middle of (re: where she was, the scene she left) is there afterwards.
owner(i){const q=this.scenes[i];return q.title&&q.cast[0]?q.cast[0][0]==='$'?'girls':q.cast[0]:null},
// Another girl has lived this one and she has not: nobody offers it to her, but she can still walk up to him (and skip through it).
old(g,i){const s=this.W.seen[i];return!!s&&s[g]==null},
replays(){const D=this.W.seen,at=i=>Math.max(-1,...Object.values(D[i]||{}));return Object.keys(this.scenes).filter(i=>this.owner(i)&&at(i)>=0).sort((a,b)=>at(b)-at(a)).map(id=>({id,who:this.owner(id),girls:this.girls.filter(g=>D[id][g]!=null)}))},
replayable(who){return Object.keys(this.scenes).filter(i=>this.owner(i)===who).length},
// The scene a memory comes from, if it can be played again.
sceneOf(m){return this.mems[m].saw&&this.owner(this.mems[m].saw)?this.mems[m].saw:Object.keys(this.scenes).find(i=>this.owner(i)&&JSON.stringify(this.scenes[i]).includes('"keep":"'+m+'"'))},
// then = the world just before it happened (Save.moment), if it was kept. Then she plays it there for real (alt), and can go on from it (rejoin) or leave it and lose nothing.
replay(g,i,then){const W=this.W;if(W.scene?.re)this.finish();if(!then)return this.play(g,i,null,{at:W.me[g].at,held:W.scene});for(const k of['gained','grew','newmem'])delete then.world[k];this.alt=then.world;this.start(this.girls,g);this.turn(g);this.play(g,i,then.who)},
// Her story goes on from that scene. What she bought stays hers.
rejoin(w,g){w.owned=[...new Set([...w.owned||[],...S.world.owned])];S.world=w;this.journal(g)},
// The moment before a scene, kept once; before 3.10 there was one for each girl.
moment(g,i){return[i,i+'@'+g,...this.girls.map(x=>i+'@'+x)].find(k=>Save.have.has(k))||i},
// ---- scenes (scenes.json). kind: talk = she walks up to the first of its cast, chance = it finds her when she arrives, date = a plan kept, generic = small talk with anyone.
// A scene can happen when its place, its cast (they must be there, unless any) and its if all fit; once, or again after every.
open(g,s,kind,n){return Object.keys(this.scenes).filter(i=>{const q=this.scenes[i],last=this.W.done['scene:'+i+'@'+g];return q.place===s&&q.kind===kind&&!this.early(g,i)&&(!n||q.cast[0]===n)&&(last==null||q.every&&this.W.t-last>=q.every)&&(q.any||q.cast.every(c=>this.W.at[c]===s))&&this.test(q.if,{g,who:q.cast[0]})})},
talk(g,n){this.play(g,this.open(g,this.W.me[g].at,'talk',n)[0]||'smalltalk',n)},
play(g,i,n,re){const q=this.scenes[i],W=this.W,p=this.pal(g);if(!re&&!this.alt&&this.owner(i))Save.keep(i,{who:n,world:{...W,scene:null}});if(!re){this.did(g,'face');W.done['scene:'+i+'@'+g]=W.t;for(const x of q.shared?this.girls:[g])(W.seen[i]??={})[x]=W.t}
W.scene={g,id:i,re,...!re&&!q.shared&&q.title&&Object.keys(W.seen[i]).some(x=>x!==g)&&{echo:1},who:n||p(q.cast[0]),cast:q.cast.length?q.cast.map(p):[n],place:q.place||W.me[g].at||'home'};W.me[g].at=W.scene.place;if(!re&&!q.dress)W.scene.fit=this.fit(g,W.scene.who,W.scene.place);this.show(q.start)},
// Small talk only moves feelings the first time each day, so nobody is won over by standing next to them.
// One node: its lines are worked out once, so a saved game shows the same words, then read one at a time. A line starting with @ is the speaker's own (talk.json).
// A node with a limit is a place to come back to: each choice there can be made once, and after so many the scene moves on (an evening only has so much time).
show(at){const sc=this.W.scene,nd=this.scenes[sc.id].nodes[at],x={g:sc.g,who:sc.who,how:sc.how,re:sc.re},p=this.pal(sc.g),w=n=>n==='$who'?sc.who:p(n);if(nd.limit&&(sc.hub?.[at]||0)>=nd.limit[0])return this.show(nd.limit[1]);sc.at=at;sc.i=0;if(nd.cast)sc.cast=nd.cast.map(w);if(nd.place)sc.place=this.W.me[sc.g].at=nd.place;
sc.lines=(nd.say||[]).map(([by,t,mood,face])=>{let s=this.fill(t[0]==='@'?this.word(sc.g,w(by)||sc.who,t.slice(1),x):t,x);const m=/^\[(\w+)\] /.exec(s);if(m){s=s.slice(m[0].length);face=m[1]}return[w(by),s,mood,face||by&&this.look(sc.g,w(by),sc.how)]})   // one of their own lines may bring its own face: [smirk] words
.filter(l=>l[1]);const i=sc.fit?sc.lines.findIndex(l=>l[0]===sc.who):-1;if(i>=0){const t=!nd.say.some(l=>l[1]==='@notice')&&this.lines[sc.who]?.fit?.[sc.fit];if(t)sc.lines.splice(i+1,0,[sc.who,this.pick(t),'looking you over',this.look(sc.g,sc.who,sc.how)]);sc.fit=''}this.run(nd.fx,x);if(!sc.lines.length)this.tap()},
word(g,n,k,x){const L=this.lines[n]||{};if(k==='did'){const s=this.W.scene.place;return this.spots[s]?.with?this.hang(g,n,s,1):''}if(k==='reply')return this.pick(this.posts.reply[n]?.[{great:'great',bad:'bad',toofast:'cold'}[x.how]||'ok']||['…']);if(k==='notice')return x.re?'':this.notice(g,n);
if(k==='into'){const i=x.re?null:this.unsaid(g,n);if(!i)return'';const r=this.W.rel[g][n];r.said.ask=this.W.t;this.learn(g,n,i,'@'+(this.W.scene?.place||'home'));this.bump(r,{f:3,t:3});return L.told[i]}
if(k==='mood')return L.moods?.[this.W.npc[n].mood]||'';if(k==='take')return this.take(g,n);if(k==='hi'||k==='irl'&&!L.irl)return L.hi[this.stage(g,n)];const v=L[k]??this.say[k];return Array.isArray(v)?this.pick(v):v||''},
// The face someone makes when the line itself does not say (faces in people.json).
look(g,n,how){const F=this.P[n]?.faces?.when;return F?(how==='great'&&this.W.rel[g][n].a>=45?F.love:F[how])||this.W.rel[g][n].u>=30&&F.sore||this.slot>2&&F.late||F[this.W.npc[n].mood]||F.usual:''},
options(){const sc=this.W.scene,nd=this.scenes[sc.id].nodes[sc.at];return sc.i>=sc.lines.length-1?(nd.choices||[]).filter((o,i)=>!sc.picked?.includes(sc.at+'/'+i)&&this.test(o.if,{g:sc.g,who:sc.who})):[]},
tap(){const sc=this.W.scene;if(!sc)return;if(sc.i<sc.lines.length-1)return void sc.i++;if(this.options().length)return;const to=this.way(this.scenes[sc.id].nodes[sc.at].go,{g:sc.g,who:sc.who});to?this.show(to):this.finish()},
choice(o){const sc=this.W.scene,x={g:sc.g,who:sc.who,re:sc.re},nd=this.scenes[sc.id].nodes[sc.at];if(nd.limit){(sc.hub??={})[sc.at]=(sc.hub[sc.at]||0)+1;(sc.picked??=[]).push(sc.at+'/'+nd.choices.indexOf(o))}sc.said=o.text;const r=this.W.rel[sc.g][sc.who],small=this.scenes[sc.id].kind==='generic',first=!small||r.said.small!==this.day;if(small)r.said.small=this.day;sc.how=o.tone&&first&&!sc.re?this.react(sc.g,o.to||(sc.cast.includes(sc.who)||!this.P[sc.cast[0]]?sc.who:sc.cast[0]),o.tone):'';this.run(o.fx,x);const to=this.way(sc.how==='toofast'&&o.cold||o.go,x);to?this.show(to):this.finish()},
finish(){const W=this.W,sc=W.scene;W.scene=null;if(sc.re){W.me[sc.g].at=sc.re.at||null;W.scene=sc.re.held||null;return}for(const i in this.mems)if(this.mems[i].saw===sc.id)this.hold(sc.g,i);for(const[n,i]of this.scenes[sc.id].learn||[])for(const g of this.scenes[sc.id].shared?this.girls:[sc.g])this.learn(g,n,i,'@'+sc.place);if(this.spots[sc.place]?.invite){const q=this.spots[sc.place].in,me=W.me[sc.g];me.at=q&&!this.closed(sc.g,q)?q:null;me.room=this.spots[sc.place].door||this.spots[q]?.rooms?.includes(sc.place)?sc.place:null}for(const n of sc.cast){const r=W.rel[sc.g][n];if(!r)continue;this.met(sc.g,n);r.said.irl=W.t;this.bump(r,{f:2});if(!r.know.includes('@'+sc.place))r.know.push('@'+sc.place)}
if(this.scenes[sc.id].kind==='date')this.seen(sc.g,sc.who,sc.place)},
// A date is seen: anyone else there who likes her remembers it, and a gossip may post about it.
seen(g,n,s){const W=this.W;for(const o of this.there(s))if(o!==n&&this.P[o].romance&&W.rel[g][o].a>=30){W.rel[g][o].mem.sawwith=W.t;this.bump(W.rel[g][o],{u:6})}
const t=this.ids.find(o=>o!==n&&this.P[o].gossip&&(W.at[o]===s||this.rnd()<.25));if(t){const p=this.post(t,this.fill(this.pick(this.posts.spotted),{g,who:n,place:this.spots[s].name}));this.note(g,this.first(t)+' posted about you…',['post',p.id])}},
// Something on their mind, one a day, in order: what they will say depends on how well she knows them, and nobody repeats themselves until they have run out.
take(g,n){const L=this.lines[n]?.takes,r=this.W.rel[g][n],i=r.takes|0,H=r.heard??=[],C=this.lines[n]?.recall||[],c=C.findIndex((q,j)=>!H.includes(j)&&this.test(q.if,{g,who:n}));if(r.said.take===this.day)return'';
if(c>=0){r.said.take=this.day;H.push(c);return C[c].text}if(!L||i>=L.length||i>=2+this.stage(g,n)*2)return'';r.said.take=this.day;r.takes=i+1;return L[i]},
// Pieces from the shop get remarks of their own (wear in talk.json): set = a whole set, item = one piece, rich = what she has on cost at least that much, line = its rack.
// Each is said once, ever, by each person; fx = what it does to how they feel, by key (item.E_HAT_01) or by kind (item).
worn(g,n){const L=this.lines[n]?.wear;if(!L)return null;const r=this.W.rel[g][n],w=this.shopwear(S.fits[g]),H=r.wore??=[],get=k=>{const i=k.indexOf('.');return L[k.slice(0,i)]?.[k.slice(i+1)]},
tier=Object.keys(L.rich||{}).map(Number).sort((a,b)=>b-a).find(v=>w.worth>=v),k=[...w.sets.map(s=>'set.'+s),...w.ids.map(i=>'item.'+i),...tier?['rich.'+tier]:[],...w.lines.map(l=>'line.'+l)].find(k=>!H.includes(k)&&get(k));
if(!k)return null;H.push(k);return{text:this.pick([].concat(get(k))),fx:L.fx?.[k]||L.fx?.[k.split('.')[0]]||{}}},
// What they notice about how she looks today: new hair first, then whether it is their taste. Said once a day; it never costs her anything.
notice(g,n){const L=this.lines[n]?.notice,r=this.W.rel[g][n],fit=S.fits[g];if(r.said.look===this.day)return'';const s=this.worn(g,n);if(s){r.said.look=this.day;r.saw=fit.Hair||'';this.bump(r,s.fx);return s.text}if(!L)return'';r.said.look=this.day;const hair=fit.Hair||'',like=this.taste(n,fit),
k=r.saw!=null&&r.saw!==hair&&L.hair?'hair':like>=1&&L.love?'love':like>0&&like<.45&&L.odd?'odd':L.extra&&this.rnd()<.5&&this.test({has:'Jewelry'},{g})?'extra':L.face&&this.rnd()<.4&&this.test({has:'Makeup'},{g})?'face':'';r.saw=hair;
if(k==='love')r.mem.loved_look=this.W.t;if(k==='love'||k==='hair')this.bump(r,{w:2,a:this.P[n].romance&&this.stage(g,n)?1:0});return k?this.pick(L[k]):''}});
