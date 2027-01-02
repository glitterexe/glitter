// What clothes say. Every piece carries cues (vibes in wardrobe.json): one sign for each step of how strongly it speaks a style. The styles themselves (name, color, icon, about) are in world.json.
// A new style is one entry there; the cues, the key, the filter and the look card below all read it. The sums behind them (mix, says, suited) are in world.js.
const Vibe={
name:k=>World.vibes[k].name,
sign(k,p){const i=icon(World.vibes[k].icon);i.classList.add('sign');i.style.color=World.vibes[k].color;p.append(i);return i},
// A style with its name, wherever one is mentioned in words.
chip(k,p,more=''){const s=App.make('span','',p);s.className='vibe';this.sign(k,s);s.append(this.name(k)+more);return s},
// The signs on one piece, strongest first.
cues(id,p){const v=ITEM[id].vibes;if(!v)return;const s=App.make('span','',p);s.className='cues';for(const[k,n]of Object.entries(v).sort((a,b)=>b[1]-a[1]))for(let i=0;i<n;i++)this.sign(k,s)},
label(id){const v=ITEM[id].vibes;return v?', '+Object.keys(v).map(this.name).join(', '):''},
// ---- the look card: what the whole outfit says. Opened up, it goes piece by piece and explains the signs.
open:false,
card(fit,box){const mix=World.mix(fit),c=App.make('section','',box),b=App.make('button','',c,()=>{this.open=!this.open;render()});c.className='lookcard';b.setAttribute('aria-expanded',this.open);
App.make('b',mix.length?'This look: '+World.says(fit):'What the little signs mean',b);App.make('i',this.open?'Close ▴':'Key ▾',b);
if(mix.length){const bar=App.make('div','',c),row=App.make('div','',c);bar.className='mixbar';row.className='vibes';for(const[k,share]of mix){const s=App.make('span','',bar);s.style.flexGrow=share;s.style.background=World.vibes[k].color;this.chip(k,row,' '+Math.round(share*100)+'%')}
for(const[n,t]of World.boasts(fit))App.make('p','✦ '+n+': '+t,c).className='perk';const good=World.suited(fit);App.make('p',good.length?'Good for: '+good.map(o=>World.occasionNames[o]).join(', '):'Not a clear match for any occasion yet. Let one style lead.',c)}
if(!this.open)return;
if(mix.length){App.make('small','Piece by piece',c);for(const id of Object.values(fit))if(ITEM[id]?.vibes){const r=App.make('div','',c);r.className='piece';App.make('span',ITEM[id].label,r);this.cues(id,r)}}
App.make('small','What the signs mean',c);this.key(c)},
key(box){for(const k in World.vibes){const r=App.make('div','',box);r.className='piece key';this.chip(k,r);App.make('span',World.vibes[k].about,r)}App.make('p','Two or three of the same sign on a piece means it says it louder.',box)},
// ---- dressing for something (World.level): what she is dressing for follows her into the closet and the shop, with her stars so far and the way back.
// A goal is {title, target, back}. The buttons are whatever that screen offers, as [label, do].
goal:null,aim(goal=null){this.goal=goal},
stars:n=>'★'.repeat(n)+'☆'.repeat(3-n),
tip(fit,t){const n=World.level(fit,t),a=World.aim(fit,t),want=World.wants(t).map(this.name).join(' or ');return n>2?'Perfect for this.':!a.n?'Nothing on you says '+want+' yet.':a.share<World.stars[n][1]?'Too mixed. Swap out what isn’t '+want+'.':'Nearly. Add more '+want+'.'},
bar(box,fit,...more){const G=this.goal;if(!G)return;const c=App.make('section','',box),h=App.make('p','',c),p=App.make('p','',c),r=App.make('div','',c);c.className='goal';App.make('b','Dressing for '+G.title,h);for(const k of World.wants(G.target))this.chip(k,h);
App.make('b',this.stars(World.level(fit,G.target)),p).className='stars';p.append(' '+this.tip(fit,G.target));for(const[t,f]of[...more,['Done ▸',()=>{this.goal=null;G.back()}]])App.make('button',t,r,f)},
// ---- the closet filter: one choice each of style, occasion and section. It stays on from rack to rack, so she can build a whole look.
sift:{vibe:'',event:'',line:''},sifting:false,
GROUPS:{vibe:{title:'Vibe',list:()=>Object.keys(World.vibes),name:k=>World.vibes[k].name},
event:{title:'Good for',list:()=>Object.keys(World.occasionNames),name:k=>World.occasionNames[k]},
line:{title:'Section',list:()=>Object.keys(World.ranges).filter(l=>Object.values(ITEM).some(i=>i.line===l&&!World.locked(i.id))),name:k=>World.ranges[k].name}},
get on(){return Object.keys(this.sift).filter(t=>this.sift[t])},
says(t){return this.GROUPS[t].name(this.sift[t])},
only(t,k){this.sift={vibe:'',event:'',line:'',[t]:k}},
fits(id){const i=ITEM[id],{vibe,event,line}=this.sift;return i.cat==='Hair'||(!vibe||!!i.vibes?.[vibe])&&(!line||i.line===line)&&(!event||World.right({x:id},event))},
// The Filter button, and a button to take off each filter that is on.
buttons(){const b=el('kinds','Filter',()=>{this.sifting=!this.sifting;render()},this.sifting);b.prepend(icon(ICONS.sift));b.setAttribute('aria-expanded',this.sifting);
for(const t of this.on)el('kinds',this.says(t)+' ✕',()=>{this.sift[t]='';render()},true).setAttribute('aria-label','Remove filter: '+this.says(t))},
tray(box){const c=App.make('div','',box);c.className='tray';for(const[t,G]of Object.entries(this.GROUPS)){App.make('small',G.title,c);const r=App.make('div','',c);
for(const k of G.list()){const on=this.sift[t]===k,b=App.make('button','',r,()=>{this.sift[t]=on?'':k;render()});b.className=on?'on':'';b.setAttribute('aria-pressed',on);if(t==='vibe')this.sign(k,b);b.append(G.name(k))}}}};
