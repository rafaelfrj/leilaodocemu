const http=require('http'),fs=require('fs'),path=require('path');
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
const DB="Rafael|87|MA,Oliveira|89|DMA,Ricardo|87|MA,Pedro Galvão|85|GM,Arthur|87|DM,José Cícero|86|DM,Davi Cocão|94|G,Davi Madeira|85|M,Vini|78|G,Igor Campanha|84|D,Léo|88|A,Gleydssom|85|M,Felipe|90|G,Caio|89|MA,Lucas Poster|87|M,Mostrador de serviço|95|MA,Taborda|80|M,Wendel|85|DM,Gabriel|88|G,Gabriel Paiva|78|M,Nathan|97|MA,Thomaz|87|DM,Julio|84|A,Yago|86|MA,Posturado|80|M,Betinho|92|D,Márcio|81|G,Fernandinho|99|MA,Carlos|82|M,Michael|77|D,Jeferson Tiziu|91|DM,José Mauricio|84|DM,Lisandro|79|G,Samuel Gandra|87|MA,Adrielli|81|G,Rosa|84|DM,Ohana|82|M,Esther|81|A,Bruna|82|MA,Brenda|73|M,Samhara|84|MA,Natália|82|DM,Vivian|78|G,Thayane|86|A,Janaina|90|MA,Patricia|87|DM,Fabricia|85|M,Regina|89|A".split(',').map(s=>{const[a,b,c]=s.split('|');return{id:slug(a),name:a,ovr:+b,pos:c.split('')}});
const P={};DB.forEach(p=>P[p.id]=p);
const F={'3-1':'GDDDA','1-3':'GDAAA','1-2-1':'GDMMA','2-2':'GDDAA','2-1-1':'GDDMA','1-1-2':'GDMAA'};
const PEN={A:{M:15,D:30},M:{A:11,D:21},D:{A:30,M:15}};
const PM={PRESSAO:[1.08,.94,1.25],ATAQUE:[1.05,.97,1.12],EQ:[1,1,1],DEF:[.97,1.04,.9],RETR:[.92,1.08,.78]};
const ST={toque:[2,1],longa:[1,0],contra:[3,0],chute:[1,0],lateral:[2,0],centro:[1,2]};
const eff=(p,s)=>{if(s==='G')return p.pos.includes('G')?p.ovr:null;if(p.pos.includes(s))return p.ovr;const n=p.pos.filter(x=>x!=='G');return n.length?p.ovr-Math.min(...n.map(x=>PEN[x][s])):null};
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
function auto(sq,f){const sl=F[f];let best=null,bs=-1e9;for(const pm of perms(sq)){let s=0;for(let i=0;i<5;i++){const e=eff(P[pm[i]],sl[i]);if(e==null){s=-1e9;break}s+=e}if(s>bs){bs=s;best=pm}}return best||sq}
const SP=+process.env.SPEED||1,R={},rnd=n=>Math.floor(Math.random()*n),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const newCode=()=>{let c;do c=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join('');while(R[c]);return c};
const FITW={toque:{M:.6,A:.15,D:.15,G:.1},longa:{A:.5,G:.2,D:.2,M:.1},contra:{A:.4,D:.35,G:.15,M:.1},chute:{M:.5,A:.4,G:.1},lateral:{A:.45,M:.35,D:.2},centro:{M:.4,D:.4,G:.2}};
function fit(st,pl){const sl=F[pl.form],sum={},c={};pl.lu.forEach((id,i)=>{if(!id)return;const t=sl[i];sum[t]=(sum[t]||0)+(eff(P[id],t)??50);c[t]=(c[t]||0)+1});let a=0,w=0;for(const t in FITW[st])if(c[t]){a+=sum[t]/c[t]*FITW[st][t];w+=FITW[st][t]}return w?Math.round(a/w):0}
function draw(r){const n=r.pl.length,tot=clamp(n*r.cfg.per,n*5,DB.length),take=new Set(),sh=shuf(DB);const pick=(f,k)=>{for(const p of sh){if(k<=0)break;if(!take.has(p.id)&&f(p)){take.add(p.id);k--}}};
 pick(gonly,Math.min(n+1,DB.filter(gonly).length));pick(p=>!gonly(p)&&p.pos.includes('D'),n);pick(p=>!gonly(p)&&p.pos.includes('A'),n);pick(p=>!gonly(p)&&p.pos.includes('M'),n);pick(()=>true,tot-take.size);return shuf([...take].slice(0,tot))}
function bidOn(r,i,a){const l=r.lot;l.bid=a;l.by=i;l.end=Math.max(l.end,Date.now()+3000/SP);(l.h=l.h||[]).push({i,a});if(l.h.length>8)l.h.shift()}
const bestSlot=(pl,p,types)=>{let b=-1,bv=-1e9;[...F[pl.form]].forEach((t,s)=>{if(pl.lu[s]==null&&(!types||types.includes(t))){const e=eff(p,t);if(e!=null&&e>bv){bv=e;b=s}}});return b};
function autoP(ids,f){const sl=F[f];let best=null,bs=-1e9;const cur=Array(5).fill(null);(function go(i,sc){if(i===ids.length){if(sc>bs){bs=sc;best=[...cur]}return}for(let k=0;k<5;k++)if(cur[k]==null){const e=eff(P[ids[i]],sl[k]);if(e==null)continue;cur[k]=ids[i];go(i+1,sc+e);cur[k]=null}})(0,0);return best||[...ids,...Array(5)].slice(0,5).map(x=>x||null)}
const autoPlace=(r,x)=>{const s=x.pend?bestSlot(x,P[x.pend]):-1;if(s>=0)x.lu[s]=x.pend;x.pend=null;send(r)};
const gc=p=>p.pos.includes('G'),gonly=p=>p.pos.length===1&&p.pos[0]==='G';
const hasG=pl=>pl.sq.some(i=>gc(P[i]));
const can=(pl,p)=>{const left=5-pl.sq.length,n=[...pl.sq.map(i=>P[i]),p];return left>0&&n.filter(gonly).length<=1&&(left>1||n.some(gc))};
const maxBid=pl=>pl.budget-(5-pl.sq.length-1);
const view=(r,tok)=>({phase:r.phase,code:r.code,fmt:r.fmt,now:Date.now(),me:r.pl.findIndex(x=>x.tok===tok),lotn:r.lotn||0,lott:r.lott||DB.length,cfg:r.cfg,mk:r.mk,ld:r.ld,pl:r.pl.map(x=>({fit:Object.fromEntries(Object.keys(ST).map(k=>[k,fit(k,x)])),filled:x.filled||[],bot:!!x.bot,crest:x.crest,pend:x.pend,pe:x.pe,name:x.name,budget:x.budget,sq:x.sq,on:x.on,pass:x.pass,ready:x.ready,form:x.form,style:x.style,post:x.post,lu:x.lu,gol:x.gol,paid:x.paid})),lot:r.lot,chat:r.chat.slice(-60),aw:r.aw,
 L:r.L&&{ko:r.L.ko,name:r.L.cur&&r.L.cur.name,m:r.L.cur&&r.L.cur.m.map(m=>({a:m.a,b:m.b,ga:m.ga,gb:m.gb,min:m.min,st:m.st,et:m.et,pen:m.pen,log:m.log.slice(-16),sh:m.sh||{a:0,b:0},ps:m.ps||{a:0,b:0},ball:m.ball,lab:m.lab,goals:m.goals||[]})),tbl:sorted(r.L),hist:r.L.hist.map(h=>({name:h.name,m:h.m.map(m=>({a:m.a,b:m.b,ga:m.ga,gb:m.gb,pen:m.pen}))}))}});
const send=r=>{r.t0=Date.now();r.cl.forEach(c=>c.res.write('data:'+JSON.stringify(view(r,c.tok))+'\n\n'))};
function nextLot(r){if(r.pl.every(x=>x.sq.length>=5)||!r.pool.length)return endAuc(r);r.lotn=(r.lotn||0)+1;const p=P[r.pool.shift()];r.lot={pid:p.id,bid:0,by:-1,end:Date.now()+10000/SP,st:'open'};r.pl.forEach(x=>x.pass=false);check(r);send(r)}
const active=(r,p)=>r.pl.map((x,i)=>i).filter(i=>{const x=r.pl[i];return x.on&&!x.pass&&can(x,p)&&maxBid(x)>=r.lot.bid+1});
function check(r){const l=r.lot;if(!l||l.st!=='open')return;if(!active(r,P[l.pid]).filter(i=>i!==l.by).length)close(r)}
function close(r){const l=r.lot,p=P[l.pid];if(l.by>=0){const w=r.pl[l.by];w.sq.push(p.id);w.budget-=l.bid;w.paid[p.id]=l.bid;l.st='sold';if(w.pend)autoPlace(r,w);if(w.bot){const s=bestSlot(w,p);if(s>=0)w.lu[s]=p.id}else{w.pend=p.id;w.pe=Date.now()+10000}}else{l.st='unsold';r.unsold.push(p.id)}l.nx=Date.now()+(l.st==='sold'?2600:1200)/SP;send(r)}
function endAuc(r){r.unsold.push(...r.pool);r.pool=[];r.lot=null;r.pl.forEach(x=>{if(x.pend)autoPlace(r,x)});const un=shuf(r.unsold);
 for(const pl of r.pl)while(pl.sq.length<5){let i=!hasG(pl)?un.findIndex(id=>gc(P[id])&&can(pl,P[id])):-1;if(i<0)i=un.findIndex(id=>can(pl,P[id]));if(i<0)break;const id=un.splice(i,1)[0];pl.sq.push(id);pl.paid[id]=0;pl.filled=(pl.filled||[]).concat(id)}
 r.pl.forEach(pl=>{pl.sq.filter(id=>!pl.lu.includes(id)).forEach(id=>{const s=bestSlot(pl,P[id]);if(s>=0)pl.lu[s]=id});if(pl.lu.some(x=>!x)&&pl.sq.length===5)pl.lu=auto(pl.sq,pl.form)});
 if(r.pl.some(x=>x.filled&&x.filled.length)){r.phase='market';r.mk=Date.now()+9000/SP;r.t=setTimeout(()=>goLineup(r),9000/SP);send(r)}else goLineup(r)}
function goLineup(r){clearTimeout(r.t);r.phase='lineup';r.pl.forEach(x=>{x.ready=!!x.bot});r.ld=Date.now()+45000/SP;r.t=setTimeout(()=>startLeague(r),45000/SP);send(r)}
const rr=ids=>{const a=[...ids];if(a.length%2)a.push(null);const n=a.length,out=[];for(let k=0;k<n-1;k++){const rd=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];if(x!=null&&y!=null)rd.push(k%2?[y,x]:[x,y])}out.push(rd);a.splice(1,0,a.pop())}return ids.length<=4?[...out,...out.map(r=>r.map(([x,y])=>[y,x]))]:out};
const sorted=L=>[...L.tbl].sort((a,b)=>b.p-a.p||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
const mk=(a,b,ko)=>({a,b,ga:0,gb:0,min:0,st:'play',ko,log:[],sc:{},et:false});
function startLeague(r){if(r.phase!=='lineup')return;clearTimeout(r.t);r.phase='league';const ids=r.pl.map((_,i)=>i);
 r.L={fmt:r.fmt,tbl:ids.map(i=>({i,p:0,w:0,d:0,l:0,gf:0,ga:0})),ko:false,hist:[],r:-1};
 if(r.fmt==='mata'){r.L.ko=true;r.L.alive=shuf(ids)}else r.L.sched=rr(ids);
 r.L.cur={name:'Preparem-se!',m:[]};send(r);setTimeout(()=>nextRound(r),4000)}
function nextRound(r){const L=r.L;let ms,name;
 if(!L.ko){L.r++;ms=L.sched[L.r].map(([a,b])=>mk(a,b,false));name='Rodada '+(L.r+1)+' de '+L.sched.length;L.byes=[]}
 else{const al=L.alive;let m2=1;while(m2<al.length)m2*=2;const nb=m2-al.length;L.byes=al.slice(0,nb);const rest=al.slice(nb),pr=[];for(let i=0;i<rest.length;i+=2)pr.push([rest[i],rest[i+1]]);ms=pr.map(([a,b])=>mk(a,b,true));name=al.length===2?'Final':al.length<=4?'Semifinais':al.length<=8?'Quartas de final':'Mata-mata'}
 L.cur={name,m:ms};r.pl.forEach(x=>x.ready=false);send(r);
 L.timer=setInterval(()=>{let done=true;for(const m of ms)if(m.st==='play'){step(r,m);done=false}send(r);if(done){clearInterval(L.timer);after(r)}},700/SP)}
const lg=(m,t,g,lab,y)=>{m.log.push({t,g:g?1:0,y:y?1:0,min:m.min});if(lab)m.lab=lab};
function str(s,o){const sl=F[s.form];let a=0,aw=0,d=0,dw=0;const slots=[];s.lu.forEach((id,i)=>{if(!id)return;const p=P[id],t=sl[i],e=eff(p,t)??50;slots.push({p,t});if(t==='A'){a+=e;aw++}if(t==='M'){a+=e*.5;aw+=.5;d+=e*.5;dw+=.5}if(t==='D'){d+=e;dw++}if(t==='G'){d+=e*1.2;dw+=1.2}});
 const pm=PM[s.post];const fv=fit(s.style,s);let A=(a/aw||60)*pm[0]+(fv-82)*.12;const D=(d/dw||60)*pm[1]+(s.style==='toque'||s.style==='centro'?(fv-82)*.06:0);if(s.style==='contra'&&o&&(o.post==='PRESSAO'||o.post==='ATAQUE'))A+=5;return{a:A,d:D,t:pm[2],slots}}
function scorer(slots){const w=slots.map(x=>({A:3,M:1.5,D:.4,G:.02}[x.t]*x.p.ovr/80));let n=Math.random()*w.reduce((x,y)=>x+y,0);for(let i=0;i<w.length;i++){n-=w[i];if(n<=0)return slots[i].p}return slots[0].p}
const pickT=(t,ty)=>{const v=t.slots.filter(x=>ty.includes(x.t));return(v.length?v:t.slots)[rnd((v.length?v:t.slots).length)].p};
function step(r,m){m.min++;const A=r.pl[m.a],B=r.pl[m.b];m.sh=m.sh||{a:0,b:0};m.ps=m.ps||{a:0,b:0};m.goals=m.goals||[];
 if(m.min===1)lg(m,`Bola rolando: ${A.name} x ${B.name}`,0,'Início');if(m.min===46&&!m.et)lg(m,'Intervalo!',0,'Intervalo');
 if(m.min===60||m.min===75){for(const[s,d]of[[A,m.ga-m.gb],[B,m.gb-m.ga]])if(s.bot)s.post=d<0?(m.min===75?'PRESSAO':'ATAQUE'):d>0?(m.min===75?'RETR':'DEF'):'EQ'}
 const T={a:str(A,B),b:str(B,A)},O={a:'b',b:'a'},N={a:A,b:B},mid=t=>{const v=t.slots.filter(x=>x.t==='M');return(v.length?v.reduce((q,x)=>q+x.p.ovr,0)/v.length:t.a)*t.t};
 const pa=mid(T.a),pb=mid(T.b),side=Math.random()<pa/(pa+pb)?'a':'b';m.ps[side]++;m.ball={x:side==='a'?50+rnd(38):12+rnd(38),y:18+rnd(64)};let ev=false;
 for(const k of['a','b']){const t=T[k],u=T[O[k]],s=N[k];if(Math.random()<.06*t.t*(2*t.a/(t.a+u.d))*(k===side?1.3:.7)){ev=true;m.sh[k]++;const sc=scorer(t.slots),gk=u.slots.find(x=>x.t==='G');m.ball={x:k==='a'?94:6,y:35+rnd(30)};
  if(Math.random()<clamp(.22+(t.a-u.d)/160,.07,.55)){m['g'+k]++;m.sc[sc.id]=1;s.gol[sc.id]=(s.gol[sc.id]||0)+1;let ast=null;if(Math.random()<.8){const o=t.slots.filter(x=>x.p.id!==sc.id&&x.t!=='G');if(o.length)ast=o[rnd(o.length)].p.id}
   m.goals.push({min:m.min,pid:sc.id,ast,side:k,sc:m.ga+' – '+m.gb});lg(m,`⚽ GOOOL de ${sc.name}! ${A.name} ${m.ga} x ${m.gb} ${B.name}`,1,'GOL!')}
  else{const x=Math.random(),nm=gk?gk.p.name:'o goleiro';if(x<.45)lg(m,`${sc.name} finaliza e ${nm} defende`,0,'Defendeu');else if(x<.85)lg(m,`${sc.name} chuta pra fora!`,0,'Pra fora');else lg(m,`Uhhh! ${sc.name} acerta a trave!`,0,'Na trave')}}}
 if(!ev&&Math.random()<.55){const t=T[side],u=T[O[side]],x=Math.random(),at=pickT(t,['A','M']),df=pickT(u,['D','M']);
  if(x<.5)lg(m,`${df.name} lê a jogada e corta o passe para ${pickT(t,['M']).name}`,0,'Desarme');else if(x<.72)lg(m,`Falta de ${df.name} em ${at.name}`,0,'Falta');else if(x<.84)lg(m,`Escanteio para ${N[side].name}`,0,'Escanteio');else if(x<.93)lg(m,`Impedimento de ${at.name}`,0,'Impedimento');else lg(m,`Cartão amarelo para ${df.name}`,0,'Cartão',1)}
 if(!m.et&&m.min>=90){if(m.ga===m.gb&&m.ko){m.et=true;lg(m,'Empate! Prorrogação com gol de ouro',0,'Prorrogação')}else m.st='end'}
 else if(m.et){if(m.ga!==m.gb)m.st='end';else if(m.min>=120){const sa=str(A).a,sb=str(B).a;m.pen=Math.random()<sa/(sa+sb)?'a':'b';lg(m,`Pênaltis! ${m.pen==='a'?A.name:B.name} leva a decisão`,0,'Pênaltis');m.st='end'}}
 if(m.st==='end'&&!m.fin){m.fin=1;lg(m,'Fim de jogo!',0,'Fim')}}
const tb=(L,i,gf,ga)=>{const t=L.tbl.find(x=>x.i===i);t.gf+=gf;t.ga+=ga;if(gf>ga){t.p+=3;t.w++}else if(gf===ga){t.p++;t.d++}else t.l++};
function after(r){const L=r.L,ms=L.cur.m;L.hist.push(L.cur);
 if(L.ko){const w=ms.map(m=>m.ga>m.gb?m.a:m.gb>m.ga?m.b:(m.pen==='a'?m.a:m.b));L.alive=[...L.byes,...w];if(L.alive.length===1){const f=ms[0];return finish(r,L.alive[0],f.ga>f.gb||f.pen==='a'?f.b:f.a)}}
 else{ms.forEach(m=>{tb(L,m.a,m.ga,m.gb);tb(L,m.b,m.gb,m.ga)});if(!L.sched[L.r+1]){const s=sorted(L).map(x=>x.i);if(L.fmt==='pontos')return finish(r,s[0],s[1]);const t=s.slice(0,s.length>=4?4:2);L.ko=true;L.alive=t.length===4?[t[0],t[3],t[1],t[2]]:t}}
 setTimeout(()=>nextRound(r),5000)}
function finish(r,champ,vice){const all=[];r.pl.forEach((p,i)=>p.sq.forEach(id=>all.push({id,i,g:p.gol[id]||0,c:p.paid[id]||0})));
 const art=[...all].sort((a,b)=>b.g-a.g||a.c-b.c)[0],rob=[...all].sort((a,b)=>a.g-b.g||b.c-a.c)[0],bar=[...all].filter(x=>x.g>0&&x.c>0).sort((a,b)=>b.g/b.c-a.g/a.c)[0]||null;
 r.aw={champ,vice,art:art&&art.g?art:null,rob,bar};r.phase='done';send(r)}
const newCrest=r=>{for(let k=0;k<12;k++)if(!r.pl.some(x=>x.crest===k))return k;return 0};
const BN=['Alfa','Bravo','Charlie','Delta','Eco','Fox','Golf','Hotel'];
const addBot=r=>{if(r.pl.length>=r.cfg.tech)return false;const cr=newCrest(r);const used=r.pl.map(x=>x.name);const n='Bot '+(BN.find(b=>!used.includes('Bot '+b))||rnd(99));r.pl.push({bot:1,tok:'bot'+Math.random(),name:n,budget:100,sq:[],pass:false,ready:true,on:true,crest:cr,form:Object.keys(F)[rnd(6)],style:Object.keys(ST)[rnd(6)],post:'EQ',lu:Array(5).fill(null),gol:{},paid:{}});return true};
const body=q=>new Promise(ok=>{let d='';q.on('data',c=>d+=c);q.on('end',()=>{try{ok(JSON.parse(d))}catch{ok({})}})});
const cleanTxt=s=>String(s||'').replace(/[<>]/g,'').replace(/https?:\S+|www\.\S+/gi,'***').replace(/\d[\d\s().-]{7,}\d/g,'***').slice(0,120).trim();
function act(b){
 if(b.a==='create'||b.a==='join'){let r;const name=cleanTxt(b.name).slice(0,16)||'Técnico';
  if(b.a==='create'){const c=newCode();const bots=clamp(+b.bots||0,0,7),tech=bots?bots+1:clamp(+b.tech||4,2,8);r=R[c]={code:c,fmt:['pontos','mata','misto'].includes(b.fmt)?b.fmt:'pontos',cfg:{tech,per:clamp(+b.per||7,5,14),hide:!!b.hide,pub:!bots&&!!b.pub,bots},phase:'lobby',pl:[],pool:[],unsold:[],lot:null,chat:[],cl:[],L:null,aw:null}}
  else{r=R[String(b.code||'').toUpperCase()];if(!r)return{err:'Sala não encontrada'};const ex=r.pl.find(x=>x.tok===b.tok);if(ex){ex.on=true;return{code:r.code,tok:ex.tok}}if(r.cfg.bots)return{err:'Sala de treino: ninguém mais entra'};if(r.phase!=='lobby')return{err:'A partida já começou'};if(r.pl.length>=r.cfg.tech)return{err:'Sala cheia'}}
  const tok=Math.random().toString(36).slice(2)+Date.now().toString(36);r.pl.push({tok,name,budget:100,sq:[],pass:false,ready:false,on:true,crest:newCrest(r),form:'2-1-1',style:'toque',post:'EQ',lu:Array(5).fill(null),gol:{},paid:{}});if(b.a==='create'){if(F[b.form])r.pl[0].form=b.form;for(let k=r.cfg.bots;k>0;k--)addBot(r)}send(r);return{code:r.code,tok}}
 const r=R[b.code];if(!r)return{err:'Sala não encontrada'};const i=r.pl.findIndex(x=>x.tok===b.tok);if(i<0)return{err:'Jogador inválido'};const me=r.pl[i];
 switch(b.a){
  case'chat':{const t=cleanTxt(b.text);if(t){r.chat.push({n:me.name,t,i});send(r)}break}
  case'fmt':if(i===0&&r.phase==='lobby'&&['pontos','mata','misto'].includes(b.v)){r.fmt=b.v;send(r)}break;
  case'addbot':if(i===0&&r.phase==='lobby'&&addBot(r))send(r);break;
  case'crown':if(i===0&&r.phase==='lobby'&&r.pl[b.v]&&!r.pl[b.v].bot){const t=r.pl.splice(b.v,1)[0];r.pl.unshift(t);send(r)}break;
  case'kick':if(i===0&&r.phase==='lobby'&&r.pl[b.v]&&b.v>0){r.pl.splice(b.v,1);send(r)}break;
  case'lready':if(r.phase==='lobby'){me.ready=!me.ready;send(r)}break;
  case'crest':if(r.phase==='lobby'&&b.v>=0&&b.v<12&&!r.pl.some(x=>x.crest===b.v)){me.crest=b.v;send(r)}break;
  case'start':if(i!==0||r.phase!=='lobby'||r.pl.length<2)return{err:'Precisa de 2 a 8 técnicos'};if(!r.pl.every(x=>x.ready))return{err:'Todos precisam estar prontos'};r.pl.forEach(x=>{x.ready=false;x.lu=Array(5).fill(null)});r.phase='auction';r.pool=draw(r);r.lott=r.pool.length;r.lotn=0;r.lot={st:'wait',pid:null,nx:Date.now()+2200/SP};send(r);break;
  case'bid':{const l=r.lot;if(r.phase!=='auction'||!l||l.st!=='open')return{err:'Leilão fechado'};const p=P[l.pid],a=Math.floor(+b.amount);if(!can(me,p))return{err:'Você não pode comprar este jogador'};if(l.by===i)return{err:'Você já lidera'};if(!(a>l.bid))return{err:'Lance deve ser maior que R$ '+l.bid};if(a>maxBid(me))return{err:'Saldo insuficiente (guarde R$ 1 por vaga vazia)'};
   bidOn(r,i,a);if(l.bv)Object.values(l.bv).forEach(v=>v.at=Math.max(v.at,Date.now()+700+Math.floor(Math.random()*2000)));r.pl.forEach(x=>{if(x!==me)x.pass=x.pass});check(r);send(r);break}
  case'pass':if(r.phase==='auction'&&r.lot&&r.lot.st==='open'&&r.lot.by!==i){me.pass=true;check(r);send(r)}break;
  case'form':if(F[b.v]){me.form=b.v;me.lu=autoP(me.lu.filter(Boolean),b.v);send(r)}break;
  case'place':{if(!me.pend)break;const p=P[me.pend];let s=b.slot;if(s==null||me.lu[s]!=null||eff(p,F[me.form][s])==null)s=b.type?bestSlot(me,p,[b.type]):-1;if(s<0)return{err:'Posição inválida'};me.lu[s]=me.pend;me.pend=null;send(r);break}
  case'style':if(ST[b.v]){me.style=b.v;send(r)}break;
  case'post':if(PM[b.v]){me.post=b.v;send(r)}break;
  case'move':{const{x,y}=b,sl=F[me.form],ax=me.lu[x],ay=me.lu[y];if(ax&&x!==y&&eff(P[ax],sl[y])!=null&&(!ay||eff(P[ay],sl[x])!=null)){me.lu[x]=ay||null;me.lu[y]=ax;send(r)}else return{err:'Troca inválida'};break}
  case'ready':if(r.phase==='lineup'){me.ready=true;if(r.pl.every(x=>x.ready))startLeague(r);else send(r)}break}
 return{ok:1}}
const MIME={'.html':'text/html;charset=utf-8','.jpg':'image/jpeg','.json':'application/json','.svg':'image/svg+xml'};
http.createServer(async(q,s)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/api'&&q.method==='POST'){const o=act(await body(q));s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify(o))}
 if(u.pathname==='/ev'){const r=R[u.searchParams.get('code')],tok=u.searchParams.get('tok');const me=r&&r.pl.find(x=>x.tok===tok);if(!me){s.writeHead(404);return s.end()}
  s.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});const c={res:s,tok};r.cl.push(c);me.on=true;check(r);send(r);
  const ka=setInterval(()=>s.write(':\n\n'),20000);q.on('close',()=>{clearInterval(ka);r.cl=r.cl.filter(x=>x!==c);if(!r.cl.some(x=>x.tok===tok)){me.on=false;check(r);send(r)}});return}
 if(u.pathname==='/rooms'){s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify(Object.values(R).filter(r=>r.cfg.pub&&r.phase==='lobby'&&r.pl.length<r.cfg.tech).map(r=>({code:r.code,leader:r.pl[0].name,n:r.pl.length,tech:r.cfg.tech,fmt:r.fmt}))))}
 if(u.pathname==='/players.json'){s.writeHead(200,{'Content-Type':'application/json'});return s.end(JSON.stringify({DB,F,PEN}))}
 let f=u.pathname==='/'?'/index.html':u.pathname;const fp=path.join(__dirname,'public',path.normalize(f).replace(/^(\.\.[\/\\])+/,''));
 fs.readFile(fp,(e,d)=>{if(e){s.writeHead(404);return s.end('404')}s.writeHead(200,{'Content-Type':MIME[path.extname(fp)]||'application/octet-stream','Cache-Control':'public,max-age=3600'});s.end(d)})
}).listen(process.env.PORT||3000,()=>console.log('Leilão no ar na porta',process.env.PORT||3000));
function botAI(r){const l=r.lot;if(!l||l.st!=='open')return;const p=P[l.pid];l.bv=l.bv||{};
 r.pl.forEach((x,i)=>{if(!x.bot||x.pass||l.by===i)return;if(!can(x,p)){x.pass=true;return}
  if(l.bv[i]==null){const left=5-x.sq.length,per=x.budget/left,f=clamp((p.ovr-72)/14,.25,2.4),needG=!hasG(x)&&left<=2&&gc(p);l.bv[i]={max:Math.min(maxBid(x),Math.round(per*f*(.75+Math.random()*.6)*(needG?1.8:1))),at:Date.now()+(800+rnd(2500))/SP}}
  const v=l.bv[i];if(Date.now()<v.at)return;
  if(l.bid+1>v.max||maxBid(x)<l.bid+1){x.pass=true;check(r);return}
  bidOn(r,i,Math.min(v.max,l.bid+(Math.random()<.75?1:2)));v.at=Date.now()+(900+rnd(2200))/SP;send(r)});check(r)}
setInterval(()=>{const n=Date.now();for(const r of Object.values(R)){if(r.phase==='auction'){botAI(r);r.pl.forEach(x=>{if(x.pend&&n>x.pe)autoPlace(r,x)})}if(!r.cl.length&&n-(r.t0||n)>10800000)delete R[r.code];if(r.phase==='auction'&&r.lot){const l=r.lot;if(l.st==='open'){if(n>=l.end)close(r)}else if(l.st==='wait'){if(n>=l.nx)nextLot(r)}else if(n>=l.nx){l.prev={pid:l.pid,st:l.st,by:l.by,bid:l.bid};l.st='wait';l.nx=n+1600/SP;send(r)}}}},250);
