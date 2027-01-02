// What outfits do: what one says, how well it answers a place or a challenge (stars), and style battles. Rules only; the signs and bars on screen are in vibes.js.
// Words and numbers: vibes, occasions, ranges, stars, challenges (world.json), vibes on each item (wardrobe.json), wear (places.json), taste and style (people.json).
Object.assign(World,{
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
// What someone else turns up in (body in people.json): their look for this place, or the place a room is in, or this day of the week, or any day. A list takes turns, one a day.
body(n,s){const B=this.P[n]?.body;if(!B)return'';const L=[].concat(B[s]||B[this.spots[s]?.in]||B['wd'+this.date().wd]||B['']);return L[this.day%L.length]},
wearing(g){return this.vibes[this.top(S.fits[g])]?.name||'nothing special'},
suits(g,s){const o=this.spots[s]?.wear;return!o||this.test({dressed:o},{g})},
fit(g,n,s){const r=this.W.rel[g][n],me=this.W.me[g];if(!r||r.said.fit===this.day)return'';r.said.fit=this.day;const o=this.spots[s]?.wear,st=o?this.level(S.fits[g],{event:o}):-1,like=this.taste(n,S.fits[g]),v=(st>1?1:st?0:-1)+(like>=1?1:like<.45?-1:0);
const X=this.perks(S.fits[g]);if(v)this.bump(r,v>0?{w:1+Math.max(1,st)+X.warm,p:1+X.respect,t:X.trust,a:st>2&&this.P[n].romance&&this.stage(g,n)?1:0}:{w:-1});if(st>0&&me.styled!==this.day){me.styled=this.day;this.earn(this.gems.stars[st]+(st>1?X.tip:0));this.grow(g,this.pop.stars[st]/2)}
return v>0?'yes':v<0?'no':this.known(g)&&this.rnd()<.6?'star':''},
known(g){return this.W.flags['entourage@'+g]!=null||this.fans(g)>=this.pop.big/2},
// ---- dressing for something. A target is {event} (an occasion) or {vibe} (one style). An outfit answers it with 0 to 3 stars
// (stars in world.json: enough cues in the right styles, and a big enough share of the whole look). A piece from a section made for the occasion counts extra.
wants(t){return t.vibe?[t.vibe]:this.occasions[t.event]||[]},
aim(fit,t){const v=this.vibe(fit),ok=this.wants(t);let n=0,all=0;for(const k in v){all+=v[k];if(ok.includes(k))n+=v[k]}
for(const i of Object.values(fit))if(t.event&&this.ranges[ITEM[i]?.line]?.for.includes(t.event)){n+=2;all+=2}return{n,share:all?n/all:0}},
level(fit,t,all){const a=this.aim(fit,t),n=this.stars.filter(([n,s])=>a.n>=n&&a.share>=s).length;return n&&t.event?Math.min(3,n+this.perks(fit,t.event,all).star):n},
// ---- what bought pieces do that free ones don't (perk on a section in ranges, and on a whole set in sets, world.json). One piece is enough for its section; they don't pile up.
// star = one more star where the section belongs, fans = followers on the day's outfit post, win = points in a style battle, warm, respect and trust = a better first impression of the day, tip = gems once a day for wearing it where it fits (two stars), rest = gems for sleeping in it.
blessings(fit,all){const ids=Object.values(fit).filter(i=>ITEM[i]?.gems&&(all||!this.locked(i))),L=[...new Set(ids.map(i=>ITEM[i].line))].filter(l=>this.ranges[l]?.perk).map(l=>[this.ranges[l].name,this.ranges[l].perk,this.ranges[l].for]);
return[...L,...this.sets.filter(s=>s.of.every(i=>ids.includes(i))).map(s=>[s.name+' set',s.perk,this.ranges[ITEM[s.of[0]].line].for])]},
// What she has on from the shop, and owns: the pieces, what they cost together, their racks, and any whole set among them.
shopwear(fit){const ids=Object.values(fit).filter(i=>ITEM[i]?.gems&&!this.locked(i));return{ids,worth:this.cost(ids),lines:[...new Set(ids.map(i=>ITEM[i].line))],sets:this.sets.filter(s=>s.of.every(i=>ids.includes(i))).map(s=>s.name)}},
perks(fit,o,all){const p={star:0,fans:0,win:0,warm:0,respect:0,trust:0,tip:0,rest:0};for(const[,k,where]of this.blessings(fit,all))for(const q in k)if(q!=='star'||where.includes(o))p[q]+=k[q];return p},
boast(p,where){return[p.star&&'+'+p.star+' ★ for '+where.map(o=>this.occasionNames[o].toLowerCase()).join(', '),p.fans&&'+'+p.fans+' followers when you post it',p.win&&'+'+p.win+' in style battles',p.warm&&'people warm to you faster',p.respect&&'people respect you more',p.trust&&'people trust you faster',p.tip&&'+'+p.tip+' 💎 a day when you wear it where it fits',p.rest&&'+'+p.rest+' 💎 every night you sleep in it'].filter(Boolean).join(' · ')},
boasts(fit,all){return this.blessings(fit,all).map(([n,p,where])=>[n,this.boast(p,where)])},
// ---- style battles: every few days someone posts an outfit for a challenge (challenges in world.json: an occasion, a style, or this week's trend). She answers with what she is wearing.
// Her score: a whole outfit 30, shoes 10, styled hair 5, extras up to 15, makeup 8, how much of it answers the challenge up to 25, 5 a star, on this week's trend 7, and what its pieces add (perks).
rate(fit,t){const it=Object.values(fit).map(id=>ITEM[id]).filter(Boolean),has=c=>it.some(i=>i.cat===c);
let s=has('Dresses')||has('Tops')&&(has('Skirts')||has('Shorts')||has('Jeans'))?30:it.length?10:0;if(has('Shoes'))s+=10;if(has('Hair'))s+=5;
s+=Math.min(15,5*it.filter(i=>['Jackets','Bags','Jewelry','Legwear','Tights'].includes(i.cat)).length);if(Object.values(fit.Makeup||{}).some(x=>x))s+=8;
s+=25*this.aim(fit,t).share+5*this.level(fit,t);if(this.top(fit)===this.trend.vibe)s+=7;return Math.round(s+this.perks(fit).win)},
// Their outfit is picked from the same closet to answer the challenge. Their score is their style (people.json), give or take. A rival (Tiff) enters often and is hard to beat.
fitcheck(){const who=this.ids.filter(n=>this.P[n].fits&&this.P[n].style),R=who.filter(n=>this.P[n].rival);if(!who.length)return;const c=this.pick(this.challenges),target=c.trend?{vibe:this.trend.vibe}:c.target,ok=this.wants(target),
n=R.length&&this.rnd()<this.pop.rival?this.pick(R):this.pick(who.filter(n=>!R.includes(n))),fit={},
get=k=>{const l=(CATS[k]||[]).filter(i=>!ITEM[i].only&&!ITEM[i].original&&!ITEM[i].gems),m=l.filter(i=>ok.some(v=>ITEM[i].vibes?.[v])),id=this.pick(m.length?m:l);if(id)fit[k]=id};
if(this.rnd()<.3)get('Dresses');else{get('Tops');get(this.pick(['Skirts','Skirts','Shorts','Jeans']))}get('Shoes');get(this.pick(['Jackets','Bags','Jewelry']));
return this.post(n,this.pick(this.posts.fit?.[n]||this.say.fit),{fit,battle:{name:c.name,text:c.text,target,score:Math.round(this.P[n].style+(this.rnd()-.5)*8),vs:{}}})},
aimOf(p){return p.battle.target||{vibe:p.battle.vibe}},
// Winning: gems and followers (double and triple against a rival, who takes it badly in public a little later). Losing to a rival, or letting her have it (bow), is what she likes in a person.
battle(g,p,bow){const W=this.W,b=p.battle,n=p.by,me=W.me[g],big=this.P[n].rival;if(!b||b.vs[g])return;const s=bow?0:this.rate(S.fits[g],this.aimOf(p)),win=s>b.score;b.vs[g]=[s,win,bow];
if(win){this.bump(W.rel[g][n],{p:4,f:2,r:big?8:1});this.earn(this.gems.win*(big?2:1));me.wins=(me.wins||0)+1;me.views+=15;this.grow(g,this.pop.win*(big?3:1));
if(big){W.flags['beat_'+n+'@'+g]=W.t;W.queue.push({t:W.t+2,g,who:n,do:[{post:[n,this.pick(this.posts.sore[n])]}]})}}
else{this.bump(W.rel[g][n],big?{w:bow?6:4,r:-6,f:3}:{f:1});if(big){me.bowed=(me.bowed||0)+1;W.npc[n].fans=(W.npc[n].fans||0)+this.pop.win}if(!bow)this.grow(g,this.pop.lose)}
p.com.push({by:n,to:g,text:this.pick(this.posts.battle?.[n]?.[bow?'bow':win?'lost':'won']||this.say[win?'lost':'won']),t:W.t});return b.vs[g]}});
