// What she finds out about people. Every way of learning something goes through learn: asking in Chat, talking or doing things together (told in talk.json), scenes (learn: in story/*.txt),
// friends' gossip and what she overhears (tips in talk.json). rel.know = the interests she knows; rel.how[interest] = [when, from]: the person who told her, or @place.
Object.assign(World,{
learn(g,n,i,from){const W=this.W,r=W.rel[g]?.[n];if(!r||!this.interests[i]||r.know.includes(i))return false;r.know.push(i);(r.how??={})[i]=[W.t,from];(W.learned??=[]).push([n,i]);this.did(g,'learn');return true},
news(n,i){return'✎ New about '+this.first(n)+': '+this.interests[i]},
// People open up one thing at a time: one question each part of the day, in Chat or in person.
asked(g,n){return this.W.rel[g][n].said.ask===this.W.t},
unsaid(g,n){const T=this.lines[n]?.told,r=this.W.rel[g]?.[n];return T&&!this.asked(g,n)?this.P[n].interests.find(i=>!i.hide&&T[i.id]&&!r.know.includes(i.id))?.id:null},
// What one person could let slip about another, if she does not know it yet.
slip(g,n,who){const t=this.lines[n]?.tips?.[who];return t&&!this.W.rel[g][who].know.includes(t[0])?t:null},
// Staying a while somewhere, she may catch a friend of theirs talking.
overhear(g,s){for(const n of this.there(s))for(const who in this.lines[n]?.tips||{}){const t=this.slip(g,n,who);if(t&&this.W.rel[g][who].f>0&&this.W.at[who]!==s&&this.rnd()<.35){this.learn(g,who,t[0],n);return' You overhear '+this.first(n)+' talking about '+this.first(who)+': “'+t[1]+'”'}}return''},
count_(g,n){return this.W.rel[g][n].know.filter(i=>this.interests[i]).length},
// Her notes on someone, newest first: what it is, the words for it, and where it came from.
known_(g,n){const r=this.W.rel[g][n],L=this.lines[n]||{};return r.know.filter(i=>this.interests[i]).map(i=>{const[t,by]=r.how?.[i]||[0,n],at=by[0]==='@',tip=!at&&by!==n&&this.lines[by]?.tips?.[n];
return{t:this.interests[i],says:tip?tip[1]:at&&L.told?.[i]||L.ask?.[i]||L.told?.[i]||'',from:tip?'Heard it from '+this.first(by):at?'Found out in person'+(this.spots[by.slice(1)]?' · '+this.spots[by.slice(1)].name:''):'Told me in Chat'}}).reverse()},
// The goal of getting to know one person: who she is closest to knowing, and the quickest way to the next thing. Some keep most of it to themselves (hide in people.json) until they are close: only someone who would tell her three things now is suggested.
lesson(g){const W=this.W,F=this.ids.filter(n=>(W.rel[g][n].f>0||this.count_(g,n))&&this.lines[n]?.ask&&!this.P[n].page&&n!=='pixie'),N=n=>this.count_(g,n),left=n=>this.shown(g,n).filter(i=>!W.rel[g][n].know.includes(i.id)&&this.lines[n].ask[i.id]).length,more=n=>left(n)&&N(n)+left(n)>2,can=n=>W.me[g].friends.includes(n)&&W.on.includes(n)&&!this.asked(g,n);
const n=F.filter(more).sort((a,b)=>N(b)-N(a)||can(b)-can(a)||W.rel[g][b].f-W.rel[g][a].f)[0];if(!n)return{wait:1};const k=N(n),me=this.first(n),p=W.at[n],near=p&&!this.closed(g,p)&&!this.P[n].secret?.includes(p)&&this.unsaid(g,n)&&W.rel[g][n].said.irl!==W.t,dots='●'.repeat(k)+'○'.repeat(Math.max(0,3-k))+' ',t=k?'Learn '+(3-k===1?'one more thing':'two more things')+' about '+me:undefined;
return{...t&&{t},who:n,...can(n)?{s:dots+me+' is online. Ask about something new.',go:['chat','chat',n],ask:1}:near?{s:dots+me+' is at '+this.spots[p].name+'. Go talk face to face.',lead:{who:n,place:p,slot:this.slot}}:{s:dots+(this.asked(g,n)?me+' just told you something. Let some time pass, then ask again.':me+' is away right now. Let some time pass.'),wait:1}}}});
