// PixiePage: followers, the feed, comments and how they land, drama and what people say about her, the Lobby. Rules only; the pages are in pixie.js.
// Words and numbers: social.json, pop (world.json), fans, clout, soft, rival, wary (people.json).
Object.assign(World,{
// ---- followers (pop in world.json, fans and clout in people.json): how popular anyone at Westbrook is. Hers grow with outfits that commit to a look, battles, goals and drama.
// Hearts on a post follow from it: the people she knows, plus a share of whoever follows the page.
fans(x){return this.girls.includes(x)?this.W.me[x].fans:(this.P[x]?.fans||0)+(this.W.npc[x]?.fans||0)},
grow(g,n){const W=this.W,me=W.me[g],was=me.fans;me.fans=Math.max(0,was+Math.round(n));W.grew=(W.grew||0)+me.fans-was;const m=this.pop.marks.find(q=>was<q&&me.fans>=q);if(m)this.note(g,'✧ '+m+' followers. Westbrook is watching',['who',g])},
board(){return[...this.ids.filter(n=>this.P[n].fans&&!this.P[n].page),...this.girls].sort((a,b)=>this.fans(b)-this.fans(a))},
hearts(p){return p.likes.length+Math.round(this.fans(p.by)*this.pop.like*(p.fit?1.5:1)*(1+(p.stars||0)/3)*(.6+p.id%5/10)*Math.min(1,(this.W.t-p.t+1)/3))},
// ---- the feed
post(by,text,more){const W=this.W,p={id:++W.n,by,t:W.t,text,...more,likes:[],com:[]};W.feed.push(p);if(W.feed.length>this.keep.feed)W.feed.shift();return p},
last(by){return[...this.W.feed].reverse().find(p=>p.by===by)},
comment(p,by,text){p.com.push({by,text,t:this.W.t});if(this.girls.includes(p.by)&&by!==p.by)this.note(p.by,this.first(by)+' commented on your post',['post',p.id])},
note(g,text,go){const N=this.W.notes,same=N.find(n=>n.new&&n.g===g&&n.text===text);if(same){same.n=(same.n||1)+1;same.t=this.W.t;same.go=go;return}N.push({g,text,go,t:this.W.t,new:1});if(N.length>this.keep.notes)N.shift()},
unread(g,chat){return this.W.notes.filter(n=>n.new&&n.g===g&&(n.go?.[0]==='chat')===chat).length},
// ---- tidying up, whenever time moves. Posts and alerts last today and yesterday (keep.days in world.json). Older ones go, except what a page still shows: each girl's last few posts, everybody else's latest, and the newest style battle.
// A rumor that has been posted stays known (W.rumors), so it is not posted again.
fresh(t){return this.day-(t>>2)<this.keep.days},
tidy(){const W=this.W,left={},R=W.rumors??=[];let duel=0;W.feed=W.feed.reverse().filter(p=>{const n=left[p.by]=(left[p.by]??(this.girls.includes(p.by)?this.keep.own:1))-1,battle=p.battle&&!duel++;if(this.fresh(p.t)||n>=0||battle)return true;if(/^(overheard|heard at the door)/.test(p.text))R.push(p.text);return false}).reverse();R.splice(0,R.length-30);
W.notes=W.notes.filter(n=>this.alive(n));W.room=W.room.filter(m=>this.fresh(m.t)||m.t<0)},
// An alert is over when what it points at is gone or has been dealt with. One she has seen goes the next day; a message she has not read stays.
alive(n){const W=this.W,[k,a]=n.go||[],me=W.me[n.g];if(k==='chat'&&n.new)return true;
if(k==='post'&&!W.feed.some(p=>p.id===a)||/wants to be friends$/.test(n.text)&&!me.reqs.some(x=>n.text.startsWith(this.first(x)+' '))||k==='cal'&&!W.cal.some(e=>e.g===n.g&&e.state==='asked'&&n.text.endsWith(e.title))||/^It’s time/.test(n.text)&&n.t<W.t)return false;
return n.new?this.fresh(n.t):this.day===n.t>>2},
// The comments under a post as threads: each answer under the one it answers ([comment, how deep, its place in p.com]). at = that one's place; for answers without it, the last thing the other person said there, to her first.
threads(p){const C=p.com,kids=C.map(()=>[]),top=[],out=[];C.forEach((m,i)=>{let j=m.at??-1;if(m.to&&m.at==null){const was=f=>C.findLastIndex((c,k)=>k<i&&c.by===m.to&&f(c));j=was(c=>c.to===m.by||!c.to&&p.by===m.by);if(j<0)j=was(()=>true)}(j>=0&&j<i?kids[j]:top).push(i)});
const walk=(i,d)=>{out.push([C[i],d,i]);for(const k of kids[i])walk(k,d+1)};for(const i of top)walk(i,0);return out},
// What she does there.
share(g,text,fit){const me=this.W.me[g];if(!fit)return this.post(g,text);this.did(g,'look');me.shared=(me.shared|0)+1;const stars=this.level(fit,{vibe:this.top(fit)});
if(me.posted!==this.day){me.posted=this.day;this.grow(g,this.pop.stars[stars]+(this.top(fit)===this.trend.vibe?this.pop.trend:0)+this.perks(fit).fans)}const p=this.post(g,text,{fit:copy(fit),bg:room(g).bg,stars});this.admire(p,fit);if(me.envied!==this.day&&this.W.flags['gloss_in@'+g]!=null&&this.top(fit)===this.trend.vibe){me.envied=this.day;this.envy(p,this.posts.gloss.trend)}return p},
// Shop pieces in an outfit post (wear in social.json): one or two people who have something to say about that rack say it, once a day. rich = the outfit cost a lot; {piece} = its dearest piece.
admire(p,fit){const g=p.by,me=this.W.me[g],w=this.shopwear(fit),X=this.posts.wear;if(!w.ids.length||me.admired===this.day)return;me.admired=this.day;const top=w.ids.slice().sort((a,b)=>ITEM[b].gems-ITEM[a].gems)[0],of=n=>X[n][w.worth>=700?'rich':'']||X[n][ITEM[top].line];
for(const n of Object.keys(X).filter(n=>(me.friends.includes(n)||this.P[n].rival)&&of(n)).sort(()=>this.rnd()-.5).slice(0,2))this.comment(p,n,this.pick(of(n)).replace('{piece}',ITEM[top].label.toLowerCase()))},
// ---- the GLOSS challenge (gloss in world.json), her first: once Cruz has told her about it (gloss_on) she enters an outfit that earns at least a star. The other two enter with her, in what they have on if it will do, a rival has something to say about every one of them,
// and GLOSS gives its verdict the next morning. After that, a rival also notices whatever she posts that is on the week's trend.
entry(g){const F=this.W.flags;return F['gloss_on@'+g]!=null&&F['gloss_in@'+g]==null},
compete(g){const W=this.W,G=this.gloss,n=this.level(S.fits[g],{event:G.dress}),X=this.posts.gloss,F=W.flags;if(!n||!this.entry(g))return;
for(const x of this.girls)if(x!==g&&F['gloss_in@'+x]==null){const fit=this.dressed(x,G.dress);F['gloss_on@'+x]=F['gloss_in@'+x]=W.t;this.befriend(x,'cruz');this.envy(this.post(x,G.says[x],{fit:copy(fit),bg:room(x).bg,stars:this.level(fit,{event:G.dress})}),X.pals[x])}
const p=this.share(g,G.says[g],S.fits[g]);p.stars=n;F['gloss_in@'+g]=W.t;this.envy(p,X.tiff[n]);if(n>1)p.com.push({by:'ethan',text:this.pick(X.ethan),t:W.t},{by:'tiff',to:'ethan',text:this.pick(X.hey),t:W.t});
const[text,fans,gems]=G.result[n];W.queue.push({t:(this.day+1)*4,g,do:[{post:['gloss',text]},{comment:['tiff',this.pick(X.tiff[n])]},{fans},{gems},{note:['GLOSS has judged your outfit ✧',['web']]}]});return p},
envy(p,L){const n=this.ids.find(x=>this.P[x].rival),r=this.W.rel[p.by][n];this.comment(p,n,this.pick(r.w>=45&&r.w>r.r?this.posts.comment[n].love:L));this.bump(r,{r:1,f:1})},
// ---- somebody who has decided a person is theirs (claims in people.json, claim in social.json): she flirts under his posts, and lets a girl who keeps commenting there know she has been seen.
claim(p){const n=this.ids.find(x=>this.P[x].claims===p.by),C=this.posts.claim[n];if(!C||this.rnd()>.65)return;this.comment(p,n,this.pick(C.flirt));if(this.rnd()<.6)p.com.push({by:p.by,to:n,text:this.pick(C.he),t:this.W.t})},
guard(g,p){const n=this.ids.find(x=>this.P[x].claims===p.by),C=this.posts.claim[n];if(!C)return;const r=this.W.rel[g][n],his=this.W.rel[g][p.by],k=his.seen=(his.seen||0)+1;if(k<2)return;
const ok=r.w>=45&&r.w>r.r;p.com.push({by:n,to:g,text:this.fill(this.pick(ok?C.soft:C.shade[k<3?0:k<6?1:2]),{g}),t:this.W.t});this.note(g,this.first(n)+' replied to you on '+this.first(p.by)+'’s post',['post',p.id]);if(ok)return;this.bump(r,{r:2,f:1});
if(his.f>=50&&k>2&&this.rnd()<.6)p.com.push({by:p.by,to:n,text:this.pick(C.stop),t:this.W.t})},
heart(g,p){if(p.likes.includes(g))return;p.likes.push(g);if(this.P[p.by])this.bump(this.W.rel[g][p.by],{f:1})},
// The first comment of the day to someone is the one that lands.
remark(g,p,tone,text){this.did(g,'nice',2);text=text||'';tone=this.hear(tone,text);this.comment(p,g,text||this.pick(this.say[tone]));(p.said??=[]).push(g);if(this.P[p.by]){this.land(g,p,p.by,tone,text);this.guard(g,p)}},
// She answers someone under a post: each comment once, a few rounds at most.
back(g,p,m,tone,text){m.re=1;text=text||'';tone=this.hear(tone,text);p.com.push({by:g,to:m.by,at:p.com.indexOf(m),text:text||this.pick(this.say[tone]),t:this.W.t});this.land(g,p,m.by,tone,text)},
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
// Someone posts one of their own updates, each once before any repeats.
update(n){const L=this.posts.status[n]||[],u=this.W.npc[n].used,can=()=>L.map((s,i)=>i).filter(i=>!u.includes(i)&&this.test(L[i].if,{who:n}));let ok=can();
if(!ok.length){u.length=0;ok=can()}if(!ok.length)return;const i=this.pick(ok);u.push(i);const p=this.post(n,L[i].text||L[i],L[i].pic&&{pic:L[i].pic});this.claim(p);return p},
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
// ---- the Lobby: a public room where the regulars say whatever is on their minds. Some words she types there are secrets (eggs in world.json, egg in their lines).
here(){return this.ids.filter(n=>this.W.on.includes(n)&&this.lines[n]?.room)},
// the Lobby is never empty: regulars sign on until a few are there
crowd(){const out=this.ids.filter(n=>this.P[n].extra&&!this.W.on.includes(n));while(out.length&&this.here().length<this.lobby.least)this.W.on.push(...out.splice(this.rnd()*out.length|0,1))},
hum(by,text){const R=this.W.room;R.push({by,text,t:this.W.t});if(R.length>this.keep.room)R.shift()},
mingle(){for(const n of this.here())if(this.rnd()<.45)this.hum(n,this.pick(this.lines[n].room))},
shout(g,text){const W=this.W,low=text.toLowerCase(),here=this.here();this.hum(g,text);
let e=this.eggs.find(q=>q.hear.some(h=>low.includes(h))),by=e&&(e.by==='$room'?here.length?this.pick(here):'pixie':e.by);
if(!e){by=this.ids.find(n=>this.lines[n]?.egg?.hear.some(h=>low.includes(h)));if(by){e={id:'@'+by,text:this.lines[by].egg.text};if(!here.includes(by)){W.on.push(by);this.hum(null,'→ '+this.first(by)+' has entered the Lobby')}}}
if(e){this.hum(by,e.text);if(W.eggs[e.id]==null){W.eggs[e.id]=W.t;this.earn(this.gems.egg);if(e.views)W.me[g].views+=e.views;this.hum(null,'✧ secret found: '+Object.keys(W.eggs).length+' of '+this.secrets+' ✧')}return}
if(!here.length)return this.hum(null,this.pick(this.lobby.quiet));
for(const n of here.sort(()=>this.rnd()-.5).slice(0,this.rnd()<.4?2:1)){this.hum(n,this.pick(this.lines[n].back));this.met(g,n);this.bump(W.rel[g][n],{f:1})}}});
