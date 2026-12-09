'use strict';
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nf=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
const f1=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:1});
const f2=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:2});
const sum=v=>nf.format(Math.round(v))+' сум';
const big=v=>v>=1e9?f2(v/1e9)+' млрд сум':v>=1e6?f1(v/1e6)+' млн сум':sum(v);
const pct=v=>f1(v*100)+'%';
const SVGNS='http://www.w3.org/2000/svg';
const niceMax=v=>{const e=Math.pow(10,Math.floor(Math.log10(v/4)));for(const m of [1,2,2.5,5,10])if(m*e*4>=v)return m*e*4;return v};

/* ---------- reveal & nav ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.08});
$$('.reveal').forEach(el=>io.observe(el));
const navA=$$('nav.top a');
const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)navA.forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
$$('#scene,#theory,#t1,#t2,#t3,#t4,#data,#src').forEach(s=>so.observe(s));

/* ---------- shared sketch defs ---------- */
document.body.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" style="position:absolute;width:0;height:0"><defs>
<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#2a2622" stroke-width="1.4" opacity=".6"/></pattern>
<pattern id="hatchR" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#c0392b" stroke-width="1.6" opacity=".8"/></pattern>
<marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10" fill="none" stroke="#2a2622" stroke-width="1.8"/></marker>
</defs></svg>`);
const P='stroke="#2a2622" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const fig=(x,y,s=1,c='#2a2622')=>`<g stroke="${c}"><circle cx="${x}" cy="${y-62*s}" r="${9*s}"/><path d="M${x} ${y-53*s}V${y-25*s}M${x-14*s} ${y-36*s}L${x} ${y-46*s}L${x+14*s} ${y-36*s}M${x-11*s} ${y}L${x} ${y-25*s}L${x+11*s} ${y}"/></g>`;
const T=(x,y,t,sz=20,extra='')=>`<text x="${x}" y="${y}" font-size="${sz}" ${extra}>${t}</text>`;
const sketch=(id,lines,texts)=>{const el=$(id);if(el)el.innerHTML=`<g ${P} filter="url(#rough)">${lines}</g><g>${texts}</g>`};

sketch('#sk1',
 fig(80,228,1.3)+
 `<path d="M200 120L260 84L320 120Z"/><rect x="206" y="120" width="108" height="98"/><path d="M226 132V208M250 132V208M274 132V208M296 132V208M194 222H326"/>`+
 fig(420,228,1.15)+fig(470,228,1.15)+fig(445,228,.72)+
 `<path d="M118 150Q160 92 196 128" marker-end="url(#arr)"/><path d="M326 150Q372 96 404 140" marker-end="url(#arr)"/>`+
 `<ellipse cx="470" cy="72" rx="34" ry="22" stroke="#b5651d"/>`,
 T(20,34,'Договор страхования жизни',26,'font-weight="700"')+
 T(52,100,'премия 2 млн сум/год',20)+
 T(330,82,'100 млн сум',20,'font-weight="700"')+T(330,102,'при страх. случае',17)+
 T(452,79,'×50',22,'fill="#b5651d" font-weight="700"')+
 T(36,262,'страхователь',19)+T(222,250,'страховщик',19)+T(392,256,'семья',19)+T(392,274,'(выгодоприобретатели)',15)+
 T(20,294,'П = 100 000 000 × 2% = 2 000 000 сум',21,'fill="#8a3b12"'));

let heads='';for(let r=0;r<4;r++)for(let c=0;c<6;c++){const x=34+c*20,y=84+r*26;heads+=`<circle cx="${x}" cy="${y}" r="6"/><path d="M${x} ${y+6}V${y+16}"/>`}
let sick='';for(let i=0;i<5;i++){const x=390+(i%3)*42+(i>2?21:0),y=i>2?200:140;sick+=fig(x,y,.62,'#b03a2e')}
sketch('#sk2',
 heads+`<path d="M152 125L204 140" marker-end="url(#arr)"/>`+
 `<ellipse cx="262" cy="98" rx="52" ry="14"/><path d="M210 98V206M314 98V206M210 206Q262 230 314 206"/><path d="M211 132Q262 146 313 132V206Q262 228 211 206Z" fill="url(#hatch)" stroke-width="1.2"/>`+
 `<path d="M318 150L372 150" marker-end="url(#arr)"/>`+sick,
 T(20,34,'Пул рисков',26,'font-weight="700"')+T(26,206,'1000 чел.',20)+T(26,228,'× 1 млн',20)+
 T(236,124,'фонд',19)+T(226,252,'1 млрд сум',20,'font-weight="700"')+
 T(384,236,'50 случаев',20,'fill="#8a2b20"')+T(384,258,'× 20 млн',20,'fill="#8a2b20"')+
 T(20,292,'1000 · 0,05 · 20 млн = 1 млрд сум',21,'fill="#8a3b12"'));

sketch('#sk3',
 fig(120,262,1.8)+`<path d="M145 197L160 212" stroke-width="12" stroke="url(#hatch)"/><rect x="141" y="190" width="26" height="12" transform="rotate(35 154 196)" fill="url(#hatch)"/><path d="M120 165L158 214" stroke-dasharray="4 5"/>`+
 `<path d="M52 72h14v-14h12v14h14v12h-14v14h-12v-14h-14z" stroke="#b03a2e"/>`+
 `<rect x="330" y="70" width="52" height="200"/><rect x="330" y="210" width="52" height="60" fill="url(#hatchR)" stroke="#b03a2e"/><path d="M326 210H388" stroke="#b03a2e"/>`+
 `<path d="M206 170Q262 160 322 232" marker-end="url(#arr)"/><path d="M392 74Q404 140 392 206" stroke-width="1.6"/>`,
 T(20,34,'Несчастный случай',26,'font-weight="700"')+T(276,74,'50 млн',19)+
 T(406,144,'35 млн',22,'font-weight="700"')+T(406,164,'не выплачивается',16)+
 T(392,240,'15 млн (30%)',21,'fill="#8a2b20" font-weight="700"')+T(392,260,'выплата',16,'fill="#8a2b20"')+
 T(214,150,'таблица выплат',17)+T(20,306,'В = 50 000 000 × 30% = 15 000 000 сум',21,'fill="#8a3b12"'));

const bx=170*Math.cos(.21),by=170*Math.sin(.21),L=[260-bx,90-by],R=[260+bx,90+by];
sketch('#sk4',
 `<path d="M260 282V90M206 286H314M248 90L260 78L272 90"/><path d="M${L[0]} ${L[1]}L${R[0]} ${R[1]}" stroke-width="3"/>`+
 `<path d="M${L[0]} ${L[1]}L${L[0]-44} ${L[1]+70}M${L[0]} ${L[1]}L${L[0]+44} ${L[1]+70}M${L[0]-50} ${L[1]+70}Q${L[0]} ${L[1]+88} ${L[0]+50} ${L[1]+70}Z"/>`+
 `<path d="M${R[0]} ${R[1]}L${R[0]-44} ${R[1]+70}M${R[0]} ${R[1]}L${R[0]+44} ${R[1]+70}M${R[0]-50} ${R[1]+70}Q${R[0]} ${R[1]+88} ${R[0]+50} ${R[1]+70}Z" fill="url(#hatchR)"/>`+
 fig(L[0],L[1]+68,.72)+fig(R[0],R[1]+68,.82,'#8a2b20')+
 `<path d="M${R[0]+7} ${R[1]+17}h16" stroke="#8a2b20"/><path d="M${R[0]+26} ${R[1]+12}q6 -8 0 -14q-6 -8 2 -14" stroke-width="1.4" stroke="#777"/>`,
 T(20,34,'Весы риска',26,'font-weight="700"')+
 T(L[0]-44,L[1]+112,'25 лет, без привычек',17)+T(L[0]-20,L[1]+134,'риск ×1',20,'font-weight="700"')+
 T(R[0]-70,R[1]+112,'50 лет + привычки',17,'fill="#8a2b20"')+T(R[0]-44,R[1]+134,'риск ≈ ×22',20,'fill="#8a2b20" font-weight="700"')+
 T(20,306,'выше вероятность → выше тариф',21,'fill="#8a3b12"'));


{const st=['выявление','оценка','выбор метода','применение','контроль'],sub=['анкета, осмотр','p × S, разброс','избежать · снизить','полис, профилактика','пересмотр'];
 const pos=st.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [260+185*Math.cos(a),158+102*Math.sin(a)]});let ln='',tx='';
 pos.forEach(([x,y],i)=>{ln+=`<rect x="${x-62}" y="${y-22}" width="124" height="44" rx="10"/>`;tx+=T(x,y-2,(i+1)+'. '+st[i],19,'text-anchor="middle" font-weight="700"')+T(x,y+16,sub[i],15,'text-anchor="middle" fill="#6b5a44"');
  const [x2,y2]=pos[(i+1)%5],dx=x2-x,dy=y2-y,d=Math.hypot(dx,dy),k1=40/d,k2=(d-44)/d;ln+=`<path d="M${(x+dx*k1).toFixed(1)} ${(y+dy*k1).toFixed(1)}L${(x+dx*k2).toFixed(1)} ${(y+dy*k2).toFixed(1)}" marker-end="url(#arr)"/>`});
 ln+=`<path d="M232 168Q260 120 288 168Z" fill="url(#hatch)"/><path d="M260 168V186q0 6 -6 6"/>`;
 tx+=T(260,212,'риск',20,'text-anchor="middle" fill="#8a3b12" font-weight="700"');
 sketch('#skT',ln,tx)}

/* ---------- svg chart helpers ---------- */
const el=(tag,a,txt)=>{const e=document.createElementNS(SVGNS,tag);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};

/* ---------- Task 1 ---------- */
const s1=$('#s1'),r1=$('#r1');
function t1(){const S=+s1.value,Tr=+r1.value/100,Pr=S*Tr;
 $('#s1o').textContent=big(S);$('#r1o').textContent=f1(Tr*100)+'%';
 $('#p1y').textContent=sum(Pr);$('#p1m').textContent=sum(Pr/12);$('#p1x').textContent=f1(1/Tr)+' сум';
 const c=$('#c1');c.innerHTML='';const W=520,H=250,l=52,r=12,t=26,b=30,N=20,ymax=niceMax(Math.max(S,Pr*N)*1.05);
 const y=v=>t+(H-t-b)*(1-v/ymax),bw=(W-l-r)/N;
 for(let i=0;i<=4;i++){const v=ymax*i/4;c.append(el('line',{x1:l,x2:W-r,y1:y(v),y2:y(v),stroke:'rgba(151,169,180,.15)'}),el('text',{x:l-6,y:y(v)+4,'text-anchor':'end'},f1(v/1e6)))}
 c.append(el('text',{x:4,y:12},'млн сум'));
 for(let i=1;i<=N;i++){const v=Pr*i,h=y(0)-y(v);const rc=el('rect',{x:l+(i-1)*bw+2,y:y(v),width:bw-4,height:Math.max(0,h),rx:2,fill:'#f2b35a',opacity:.35+.65*i/N});rc.append(el('title',{},`${i}-й год: взносы ${big(v)}`));c.append(rc);
  if(i%5===0||i===1)c.append(el('text',{x:l+(i-.5)*bw,y:H-10,'text-anchor':'middle'},i))}
 c.append(el('line',{x1:l,x2:W-r,y1:y(S),y2:y(S),stroke:'#46c6c2','stroke-width':3}),el('text',{x:l+8,y:y(S)-8,fill:'#46c6c2',style:'fill:#46c6c2;font-weight:600'},'защита '+big(S)+' с первого дня'));
 $('#c1t').textContent=`За 20 лет взносы составят ${big(Pr*20)}, это ${pct(Pr*20/S)} страховой суммы. Взносы сравняются со страховой суммой только через ${f1(1/Tr)} лет. По горизонтали — годы договора.`;
}
[s1,r1].forEach(i=>i.addEventListener('input',t1));t1();

/* ---------- Task 2 ---------- */
const n2=$('#n2'),p2=$('#p2'),s2=$('#s2'),pool=$('#pool'),pc=pool.getContext('2d');
let lf=[0];const logf=n=>{for(let i=lf.length;i<=n;i++)lf[i]=lf[i-1]+Math.log(i);return lf[n]};
let rng=1;const rand=()=>{rng=(rng*16807)%2147483647;return (rng-1)/2147483646};
let simK=null,anim=0;
function drawPool(n,sickSet,upto){const W=pool.width,H=pool.height;pc.clearRect(0,0,W,H);
 const cols=Math.ceil(Math.sqrt(n*W/H)),rows=Math.ceil(n/cols),cell=Math.min(W/cols,H/rows),ox=(W-cols*cell)/2,oy=(H-rows*cell)/2;
 let shown=0;
 for(let i=0;i<n;i++){const cx=ox+(i%cols+.5)*cell,cy=oy+(Math.floor(i/cols)+.5)*cell;let s=sickSet.has(i);if(s){shown++;if(upto!=null&&shown>upto)s=false}
  pc.fillStyle=s?'#ff6b5a':'#3d5361';pc.shadowBlur=s?cell*.6:0;pc.shadowColor='#ff6b5a';
  if(cell>=13){pc.beginPath();pc.arc(cx,cy-cell*.2,cell*.15,0,7);pc.fill();pc.beginPath();const w=cell*.36,h=cell*.4,x=cx-w/2,y=cy-cell*.02;pc.moveTo(x+w/2,y);pc.arc(cx,y+w/2,w/2,Math.PI,0);pc.lineTo(x+w,y+h);pc.lineTo(x,y+h);pc.closePath();pc.fill()}
  else{pc.beginPath();pc.arc(cx,cy,cell*.34,0,7);pc.fill()}}
 pc.shadowBlur=0}
const expectedSet=(n,k)=>{rng=7;const idx=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(rand()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}return new Set(idx.slice(0,k))};
function chart2(n,p){const c=$('#c2');c.innerHTML='';const W=520,H=250,l=44,r=12,t=18,b=30,mu=n*p,sd=Math.sqrt(n*p*(1-p));
 let k0=Math.max(0,Math.floor(mu-4*sd)),k1=Math.min(n,Math.ceil(mu+4*sd));if(k1-k0<12){k1=Math.min(n,k0+12)}
 const pm=k=>Math.exp(logf(n)-logf(k)-logf(n-k)+k*Math.log(p)+(n-k)*Math.log(1-p));
 let cum=0,q95=null,q025=null,q975=null;for(let k=0;k<=n;k++){cum+=pm(k);if(q025==null&&cum>=.025)q025=k;if(q95==null&&cum>=.95)q95=k;if(cum>=.975){q975=k;break}}
 const vals=[];let vmax=0;for(let k=k0;k<=k1;k++){const v=pm(k);vals.push(v);vmax=Math.max(vmax,v)}
 const bw=(W-l-r)/(k1-k0+1),x=k=>l+(k-k0+.5)*bw,y=v=>t+(H-t-b)*(1-v/(vmax*1.12));
 for(let i=0;i<=3;i++){const v=vmax*1.12*i/3;c.append(el('line',{x1:l,x2:W-r,y1:y(v),y2:y(v),stroke:'rgba(151,169,180,.15)'}),el('text',{x:l-6,y:y(v)+4,'text-anchor':'end'},f1(v*100)+'%'))}
 vals.forEach((v,i)=>{const k=k0+i;const rc=el('rect',{x:x(k)-bw*.42,y:y(v),width:Math.max(1,bw*.84),height:y(0)-y(v),fill:k>q95?'#ff6b5a':'#46c6c2',opacity:k>q95?.75:.8});rc.append(el('title',{},`${k} случаев: вероятность ${f2(v*100)}%`));c.append(rc)});
 const step=Math.max(1,Math.ceil((k1-k0)/8/5)*5);for(let k=Math.ceil(k0/step)*step;k<=k1;k+=step)c.append(el('text',{x:x(k),y:H-10,'text-anchor':'middle'},k));
 c.append(el('line',{x1:x(mu),x2:x(mu),y1:t-4,y2:y(0),stroke:'#f2b35a','stroke-width':2}),el('text',{x:x(mu)+6,y:t+8,style:'fill:#f2b35a;font-weight:600'},'среднее '+f1(mu)));
 c.append(el('line',{x1:x(q95)+bw/2,x2:x(q95)+bw/2,y1:t+20,y2:y(0),stroke:'#ff6b5a','stroke-width':2,'stroke-dasharray':'5 4'}),el('text',{x:x(q95)+bw/2+6,y:t+34,style:'fill:#ff6b5a;font-weight:600'},'95%: '+q95));
 if(simK!=null&&simK>=k0&&simK<=k1)c.append(el('circle',{cx:x(simK),cy:y(0)-6,r:6,fill:'#fff'}),el('text',{x:x(simK),y:y(0)-16,'text-anchor':'middle',style:'fill:#fff;font-weight:600'},'ваш год'));
 return {q95,q025,q975,sd}}
function t2(fromSim){const n=+n2.value,p=+p2.value/100,S=+s2.value,mu=n*p;
 $('#n2o').textContent=nf.format(n)+' чел.';$('#p2o').textContent=f1(p*100)+'%';$('#s2o').textContent=big(S);
 $('#e2n').textContent=f1(mu);$('#e2s').textContent=big(mu*S);$('#e2p').textContent=sum(p*S);
 if(!fromSim){simK=null;$('#sim2t').textContent='';cancelAnimationFrame(anim);drawPool(n,expectedSet(n,Math.round(mu)))}
 const st=chart2(n,p);
 $('#c2').setAttribute('aria-label',`Распределение числа случаев: среднее ${f1(mu)}, 95% интервал от ${st.q025} до ${st.q975}, запас на 95%: ${st.q95}`)}
[n2,p2,s2].forEach(i=>i.addEventListener('input',()=>t2(false)));
$('#sim2').addEventListener('click',()=>{const n=+n2.value,p=+p2.value/100,S=+s2.value;const set=new Set();for(let i=0;i<n;i++)if(Math.random()<p)set.add(i);
 simK=set.size;const mu=n*p,d=mu?(simK-mu)/mu:0;cancelAnimationFrame(anim);const t0=performance.now(),dur=reduce?0:900;
 const step=now=>{const q=dur?Math.min(1,(now-t0)/dur):1;drawPool(n,set,Math.round(simK*q));if(q<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step);
 $('#sim2t').textContent=`Смоделированный год: ${simK} случаев, выплаты ${big(simK*S)} (${d>=0?'+':'−'}${f1(Math.abs(d)*100)}% к ожиданию).`;t2(true)});
t2(false);

/* ---------- Task 3 ---------- */
const s3=$('#s3'),r3=$('#r3');
function t3(){const S=+s3.value,r=+r3.value/100,v=S*r,u=S-v;$('#s3o').textContent=big(S);$('#r3o').textContent=Math.round(r*100)+'%';$('#v3').textContent=sum(v);$('#u3').textContent=sum(u);
 const C=2*Math.PI*46;$('#d3').innerHTML=`<circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,107,90,.35)" stroke-width="16"/><circle cx="60" cy="60" r="46" fill="none" stroke="#46c6c2" stroke-width="16" stroke-dasharray="${C*r} ${C}" transform="rotate(-90 60 60)" stroke-linecap="butt"/><text x="60" y="58" text-anchor="middle" style="font:400 26px Forum,serif;fill:#fff">${Math.round(r*100)}%</text><text x="60" y="78" text-anchor="middle" style="font-size:11px;fill:#97a9b4">выплата</text>`}
[s3,r3].forEach(i=>i.addEventListener('input',t3));t3();

/* ---------- Task 4 ---------- */
const a4=$('#a4');let hab=1;const risk=(a,h)=>Math.pow(2,(a-25)/8)*(h?2.5:1),BASE=.0015;
$$('#h4 button').forEach(b=>b.addEventListener('click',()=>{hab=+b.dataset.v;$$('#h4 button').forEach(x=>x.setAttribute('aria-pressed',x===b));t4()}));
function t4(){const a=+a4.value,k=risk(a,hab),tr=BASE*k;$('#a4o').textContent=a+' лет';$('#k4').textContent='×'+f1(k);$('#t4r').textContent=f2(tr*100)+'%';$('#t4p').textContent=sum(tr*1e8);
 const c=$('#c4');c.innerHTML='';const W=520,H=260,l=44,r=14,t=14,b=30,amin=18,amax=70,lo=Math.log(.4),hi=Math.log(200);
 const x=v=>l+(W-l-r)*(v-amin)/(amax-amin),y=v=>t+(H-t-b)*(1-(Math.log(v)-lo)/(hi-lo));
 for(const v of [.5,1,2,5,10,20,50,100])c.append(el('line',{x1:l,x2:W-r,y1:y(v),y2:y(v),stroke:'rgba(151,169,180,.14)'}),el('text',{x:l-6,y:y(v)+4,'text-anchor':'end'},'×'+f1(v)));
 for(let v=20;v<=70;v+=10)c.append(el('text',{x:x(v),y:H-10,'text-anchor':'middle'},v+' л.'));
 for(const [h,col] of [[0,'#46c6c2'],[1,'#ff6b5a']]){let d='';for(let v=amin;v<=amax;v+=.5)d+=(d?'L':'M')+x(v).toFixed(1)+' '+y(risk(v,h)).toFixed(1);c.append(el('path',{d,fill:'none',stroke:col,'stroke-width':3}))}
 const pt=(v,h,lab,col,dx,dy,an)=>{c.append(el('circle',{cx:x(v),cy:y(risk(v,h)),r:6,fill:col,stroke:'#060d16','stroke-width':2}),el('text',{x:x(v)+dx,y:y(risk(v,h))+dy,'text-anchor':an,style:`fill:${col};font-weight:600`},lab))};
 pt(25,0,'1-й: ×1','#46c6c2',9,18,'start');pt(50,1,'2-й: ×'+f1(risk(50,1)),'#ff6b5a',-12,4,'end');
 c.append(el('circle',{cx:x(a),cy:y(k),r:9,fill:'none',stroke:'#fff','stroke-width':2}))}
a4.addEventListener('input',t4);t4();

/* ---------- 3D scene ---------- */
const IB=window.IMG_BASE||'';
const hero=$('#scene'),cv=$('#gl'),T3=window.THREE;
const CARDS={
 book:{k:'Раздел 1',t:'Теория',b:'10 вопросов',x:'Что такое личное страхование, какие бывают риски, как их выявляют, оценивают и снижают, чем страхование жизни отличается от медицинского, что такое страховой случай и зачем страховать жизнь и здоровье.',href:'#theory',go:'Ответы на вопросы ↓'},
 family:{k:'Личное страхование',t:'Семья под куполом',b:'Купол',ph:[IB+'img/family.jpg','https://commons.wikimedia.org/wiki/File:Uzbek_family.jpg','Семья в Узбекистане','Sinchalak Musulmon, CC BY-SA 4.0'],
  x:'Личное страхование защищает жизнь, здоровье и трудоспособность человека. Купол в сцене — это договор: риски (дождь) не исчезают, но их финансовые последствия берёт на себя страховщик.',href:'#answers',go:'Ответы на все задачи ↓'},
 rain:{k:'Что угрожает',t:'Дождь рисков',b:'Риски',ph:[IB+'img/rain.jpg','https://commons.wikimedia.org/wiki/File:A_man_walks_through_heavy_rain_under_an_umbrella_in_Kigali,_Rwanda._Emmanuel_Kwizera.jpg','Человек под зонтом в ливень','Emmanuelkwizera, CC BY-SA 4.0'],
  x:'Основные риски личного страхования: смерть кормильца, болезнь, несчастный случай, потеря трудоспособности, дожитие до старости без накоплений. Капли, попавшие на купол, вспыхивают и гаснут: так страховка гасит удар по бюджету.',href:'#t2',go:'Как оценить риск ↓'},
 coins:{k:'Задача 1',t:'Премия и защита',b:'2 000 000 сум',ph:[IB+'img/calc.jpg','https://commons.wikimedia.org/wiki/File:Citizen_SLD-100NR_calculator.jpg','Калькулятор','LoMit, CC BY-SA 4.0'],
  x:'Одна монета — годовой взнос 2 млн сум. Башня из 50 монет — страховая сумма 100 млн сум. П = 100 000 000 × 2% = 2 000 000 сум в год.',href:'#t1',go:'Решение задачи 1 ↓'},
 crowd:{k:'Задача 2',t:'1000 застрахованных',b:'50 случаев · 1 млрд',ph:[IB+'img/doctor.jpg','https://commons.wikimedia.org/wiki/File:Doctor_examines_patient_with_stethoscope.jpg','Осмотр пациента','public domain'],
  x:'Тысяча фигур, 50 из них светятся красным: 1000 × 5% = 50 случаев. Выплаты 50 × 20 млн = 1 млрд сум, по 1 млн сум риска на каждого застрахованного.',href:'#t2',go:'Решение задачи 2 ↓'},
 amb:{k:'Задача 3',t:'Несчастный случай',b:'15 000 000 сум',ph:[IB+'img/ambulance.jpg','https://commons.wikimedia.org/wiki/File:Ambulance_Uzbekistan_01.jpg','Скорая помощь, Узбекистан','Dickelbers, CC BY 4.0'],
  x:'Выплата 30% от 50 млн сум = 15 млн сум. Не выплачивается 35 млн сум. Размер выплаты зависит от таблицы в правилах страхования, поэтому договор нужно читать до подписания.',href:'#t3',go:'Решение задачи 3 ↓'},
 scales:{k:'Задача 4',t:'Весы риска',b:'≈ ×22',ph:[IB+'img/smoker.jpg','https://commons.wikimedia.org/wiki/File:Portrait,_man,_smoking,_cigarette_Fortepan_11621.jpg','Курящий мужчина','Fortepan / Wein Sarolta, CC BY-SA 3.0'],
  x:'Чаша с 50-летним курильщиком перевешивает. Его вероятность страхового случая выше, поэтому выше и тариф. Страховщик управляет этим через андеррайтинг, повышающие коэффициенты, лимиты и перестрахование.',href:'#t4',go:'Решение задачи 4 ↓'}};
const LABELS={book:['','Теория · 10 вопросов'],family:['','Семья под защитой'],rain:['','Риски'],coins:['1','Премия'],crowd:['2','1000 человек'],amb:['3','Выплата'],scales:['4','Сравнение рисков']};
const cardBody=$('#cardBody');
function fillCard(id){const c=CARDS[id];cardBody.innerHTML=(c.ph?`<figure><img src="${c.ph[0]}" alt="${c.ph[2]}" onerror="this.closest('figure').remove()"><figcaption>${c.ph[2]}. Фото: <a href="${c.ph[1]}" target="_blank" rel="noopener">${c.ph[3]}</a></figcaption></figure>`:'')+`<span class="kick">${c.k}</span><h3>${c.t}</h3><div class="big">${c.b}</div><p>${c.x}</p><a class="btn" href="${c.href}">${c.go}</a>`}

let gl=null;try{gl=T3&&cv.getContext('webgl2')||cv.getContext('webgl')}catch(e){}
if(!T3||!gl){$('.hint').textContent='3D недоступно в этом браузере';return}
$('.fallback').remove();

const renderer=new T3.WebGLRenderer({canvas:cv,context:gl,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputEncoding=T3.sRGBEncoding;renderer.toneMapping=T3.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T3.PCFSoftShadowMap;
const scene=new T3.Scene();scene.background=new T3.Color(0x03070c);scene.fog=new T3.FogExp2(0x050b14,.028);
const cam=new T3.PerspectiveCamera(42,1,.1,200);
const hemi=new T3.HemisphereLight(0x5a7da8,0x0a0d12,.55);scene.add(hemi);
const moon=new T3.DirectionalLight(0x9ab8e8,.7);moon.position.set(-12,20,10);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);
Object.assign(moon.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});scene.add(moon);
const warm=new T3.PointLight(0xffb764,1.1,9,2);warm.position.set(0,2.6,0);warm.castShadow=true;scene.add(warm);
const std=(c,o={})=>new T3.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.1},o));
const shadow=m=>{m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return m};
const groups={},pickables=[];
const addGroup=(id,g,anchorY)=>{g.userData.id=id;g.userData.ay=anchorY;groups[id]=g;scene.add(g);g.traverse(o=>{if(o.isMesh){o.userData.id=id;pickables.push(o)}})};

/* ground */
const ground=new T3.Mesh(new T3.PlaneGeometry(160,160),std(0x0b1622,{roughness:.55,metalness:.25}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
/* city with lit windows */
const wc=document.createElement('canvas');wc.width=64;wc.height=128;const wx=wc.getContext('2d');wx.fillStyle='#000';wx.fillRect(0,0,64,128);
for(let y=4;y<128;y+=8)for(let x=4;x<64;x+=8)if(Math.random()<.32){wx.fillStyle=Math.random()<.8?'#ffcf87':'#9fd8ff';wx.globalAlpha=.5+Math.random()*.5;wx.fillRect(x,y,4,5)}
const wtex=new T3.CanvasTexture(wc);wtex.wrapS=wtex.wrapT=T3.RepeatWrapping;wtex.encoding=T3.sRGBEncoding;
for(let i=0;i<54;i++){const a=i/54*Math.PI*2+Math.random()*.08,rr=32+Math.random()*16,h=5+Math.random()*16,w=2.5+Math.random()*4;
 const t=wtex.clone();t.needsUpdate=true;t.repeat.set(w/4,h/8);t.offset.set(Math.random(),Math.random());
 const b=new T3.Mesh(new T3.BoxGeometry(w,h,w),std(0x0a121c,{emissive:0xffffff,emissiveMap:t,emissiveIntensity:.55,roughness:.9}));b.position.set(Math.cos(a)*rr,h/2,Math.sin(a)*rr);b.rotation.y=-a;scene.add(b)}

/* dome + family */
const R0=3.3;
const fam=new T3.Group();
const dome=new T3.Mesh(new T3.SphereGeometry(R0,48,24,0,Math.PI*2,0,Math.PI/2),new T3.MeshStandardMaterial({color:0x46c6c2,emissive:0x46c6c2,emissiveIntensity:.18,transparent:true,opacity:.13,side:T3.DoubleSide,depthWrite:false,roughness:.1,metalness:.3}));
fam.add(dome);
const grid=new T3.LineSegments(new T3.EdgesGeometry(new T3.SphereGeometry(R0+.01,20,8,0,Math.PI*2,0,Math.PI/2)),new T3.LineBasicMaterial({color:0x7fe6e1,transparent:true,opacity:.55}));fam.add(grid);
const ring=new T3.Mesh(new T3.TorusGeometry(R0,.05,8,96),new T3.MeshBasicMaterial({color:0xffc77a}));ring.rotation.x=Math.PI/2;fam.add(ring);
const person=(h,col)=>{const g=new T3.Group(),m=std(col,{roughness:.7});const body=new T3.Mesh(new T3.CylinderGeometry(h*.13,h*.17,h*.62,14),m);body.position.y=h*.31+h*.08;
 const head=new T3.Mesh(new T3.SphereGeometry(h*.11,16,12),std(0xe2b48c,{roughness:.6}));head.position.y=h*.84;
 const legs=new T3.Mesh(new T3.CylinderGeometry(h*.1,h*.08,h*.12,10),std(0x1c2633));legs.position.y=h*.06;g.add(body,head,legs);return shadow(g)};
[[-.75,.1,1.75,0x2f6f8f],[.75,-.1,1.62,0xb5523b],[-.1,.7,1.05,0xe0a73a],[.4,.75,.9,0x6c9a4a]].forEach(([x,z,h,c])=>{const p=person(h,c);p.position.set(x,0,z);p.rotation.y=Math.random()-.5;fam.add(p)});
addGroup('family',fam,R0+.5);
/* cloud */
const cloud=new T3.Group();const cm=std(0x1c2532,{emissive:0x8fb6ff,emissiveIntensity:0,roughness:1});
[[0,0,0,2.2],[1.9,-.3,.4,1.6],[-1.9,-.2,-.2,1.7],[.8,.6,-.6,1.5],[-.9,.5,.5,1.4],[3.2,-.6,0,1.1],[-3.1,-.5,.2,1.1]].forEach(([x,y,z,r])=>{const s=new T3.Mesh(new T3.SphereGeometry(r,20,14),cm);s.position.set(x,y,z);cloud.add(s)});
cloud.scale.set(1.35,.62,1);cloud.position.set(-2,8.6,-16);addGroup('rain',cloud,1.8);
/* coins (task 1) */
const coins=new T3.Group(),gold=std(0xf2b35a,{metalness:1,roughness:.28,emissive:0x5a3a00,emissiveIntensity:.35});
const cg=new T3.CylinderGeometry(.5,.5,.07,32);const tower=new T3.InstancedMesh(cg,gold,50);const mtx=new T3.Matrix4();
for(let i=0;i<50;i++){mtx.makeRotationY(i*.37);mtx.setPosition(Math.sin(i*1.7)*.03,.035+i*.075,Math.cos(i*1.3)*.03);tower.setMatrixAt(i,mtx)}tower.castShadow=true;tower.position.set(.7,0,0);coins.add(tower);
const one=new T3.Mesh(cg,gold);one.position.set(-.9,.035,.3);one.castShadow=true;coins.add(one);
const ped=new T3.Mesh(new T3.CylinderGeometry(1.9,2.1,.18,40),std(0x16222e,{metalness:.5,roughness:.4}));ped.position.y=-.08;ped.receiveShadow=true;coins.add(ped);
const sp1=new T3.SpotLight(0xffd59a,3,14,.45,.6,1.5);sp1.position.set(0,7,2);sp1.target=coins;coins.add(sp1);
coins.position.set(-7.5,.09,2.2);addGroup('coins',coins,4.4);
/* crowd 1000 (task 2) */
const crowd=new T3.Group(),COLS=40,ROWS=25,GAP=.3,healthy=[],sickI=[];rng=11;
const sickSet=new Set();while(sickSet.size<50)sickSet.add(Math.floor(rand()*1000));
const bodyG=new T3.CylinderGeometry(.06,.08,.24,8),headG=new T3.SphereGeometry(.06,8,6);
const mkI=(mat,n)=>[new T3.InstancedMesh(bodyG,mat,n),new T3.InstancedMesh(headG,mat,n)];
const hm=std(0x34495a,{roughness:.85}),sm=new T3.MeshStandardMaterial({color:0xff2a1a,emissive:0xff2010,emissiveIntensity:2.2});
const [hb,hh]=mkI(hm,950),[sb,sh]=mkI(sm,50);let ih=0,is=0;
for(let i=0;i<1000;i++){const x=(i%COLS-(COLS-1)/2)*GAP,z=(Math.floor(i/COLS)-(ROWS-1)/2)*GAP;const s=sickSet.has(i);const [B,H]=s?[sb,sh]:[hb,hh],j=s?is++:ih++;
 mtx.makeTranslation(x,.12,z);B.setMatrixAt(j,mtx);mtx.makeTranslation(x,.3,z);H.setMatrixAt(j,mtx)}
[hb,hh,sb,sh].forEach(m=>{m.castShadow=true;crowd.add(m)});
const plate=new T3.Mesh(new T3.BoxGeometry(COLS*GAP+.6,.08,ROWS*GAP+.6),std(0x101b26,{metalness:.4,roughness:.5}));plate.position.y=-.04;plate.receiveShadow=true;crowd.add(plate);
crowd.position.set(0,.08,-10.5);addGroup('crowd',crowd,2.6);
/* ambulance (task 3) */
const amb=new T3.Group(),white=std(0xf1f3f5,{roughness:.35,metalness:.2}),red=new T3.MeshStandardMaterial({color:0xe2332a,emissive:0xb01a12,emissiveIntensity:.5});
const box=(w,h,d,m,x,y,z)=>{const o=new T3.Mesh(new T3.BoxGeometry(w,h,d),m);o.position.set(x,y,z);amb.add(o);return o};
box(2.6,1.5,1.5,white,-.3,1.15,0);box(1.1,1.05,1.45,white,1.5,.93,0);box(.05,.5,1.2,std(0x1b2a3a,{metalness:.6,roughness:.15}),2.06,1.2,0);
box(3.7,.16,1.52,red,.25,.8,0);
box(.9,.24,.02,red,-.3,1.4,.76);box(.24,.9,.02,red,-.3,1.4,.76);box(.9,.24,.02,red,-.3,1.4,-.76);box(.24,.9,.02,red,-.3,1.4,-.76);
const lb=new T3.MeshBasicMaterial({color:0x3aa0ff}),lr=new T3.MeshBasicMaterial({color:0xff3b3b});const L1=box(.3,.14,.3,lb,1.3,1.53,-.35),L2=box(.3,.14,.3,lr,1.3,1.53,.35);
const wg=new T3.CylinderGeometry(.32,.32,.22,20),wm=std(0x111111,{roughness:.9});[[-1.1,.7],[1.4,.7],[-1.1,-.7],[1.4,-.7]].forEach(([x,z])=>{const w=new T3.Mesh(wg,wm);w.rotation.x=Math.PI/2;w.position.set(x,.32,z);amb.add(w)});
const flash=new T3.PointLight(0x3aa0ff,0,5,2);flash.position.set(1.3,2,0);amb.add(flash);
shadow(amb);amb.position.set(8.5,0,-2.5);amb.rotation.y=-.5;addGroup('amb',amb,2.4);
/* scales (task 4) */
const sc=new T3.Group(),brass=std(0xc8a15a,{metalness:.9,roughness:.3});
const post=new T3.Mesh(new T3.CylinderGeometry(.08,.1,2.6,16),brass);post.position.y=1.3;sc.add(post);
const base=new T3.Mesh(new T3.CylinderGeometry(.7,.8,.15,32),brass);base.position.y=.07;sc.add(base);
const beam=new T3.Group();beam.position.y=2.6;sc.add(beam);const bar=new T3.Mesh(new T3.BoxGeometry(3.4,.08,.08),brass);beam.add(bar);
const pans=[];[-1.7,1.7].forEach((x,i)=>{const hang=new T3.Group();hang.position.x=x;beam.add(hang);const len=1.3;
 for(const a of [0,2.09,4.19]){const d=new T3.Vector3(Math.cos(a)*.45,-len,Math.sin(a)*.45),s=new T3.Mesh(new T3.CylinderGeometry(.008,.008,d.length(),4),brass);s.position.copy(d).multiplyScalar(.5);s.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),d.clone().normalize());hang.add(s)}
 const pan=new T3.Mesh(new T3.CylinderGeometry(.55,.4,.08,28),brass);pan.position.y=-len;hang.add(pan);pans.push(hang)});
const young=person(.85,0x46c6c2);young.position.y=-1.26;pans[0].add(young);
const old=person(.95,0x8a4b3c);old.position.y=-1.26;pans[1].add(old);
const tip=new T3.Mesh(new T3.SphereGeometry(.03,8,6),new T3.MeshBasicMaterial({color:0xff7a2a}));tip.position.set(.14,.78,.1);old.add(tip);
shadow(sc);sc.position.set(4.6,0,6.2);sc.rotation.y=-.35;addGroup('scales',sc,3.3);
const sp4=new T3.SpotLight(0xfff0d8,2.6,12,.5,.6,1.5);sp4.position.set(4.6,7,9);sp4.target=sc;scene.add(sp4);
const spA=new T3.SpotLight(0xe8f4ff,2.2,14,.5,.6,1.5);spA.position.set(9.5,7,2);spA.target=amb;scene.add(spA);
const spC=new T3.SpotLight(0xdbe8ff,1.1,16,.6,.6,1.5);spC.position.set(0,8,-7);spC.target=crowd;scene.add(spC);

/* book (theory) */
const book=new T3.Group(),paper=std(0xf1e8d4,{roughness:.9}),cover=std(0x6b1f1a,{roughness:.6});
const bc=new T3.Mesh(new T3.BoxGeometry(2.5,.07,1.7),cover);bc.position.y=.04;book.add(bc);
[-1,1].forEach(sg=>{const pg=new T3.Mesh(new T3.BoxGeometry(1.15,.16,1.56),paper);pg.position.set(sg*.6,.15,0);pg.rotation.z=-sg*.1;book.add(pg)});
const mark=new T3.Mesh(new T3.BoxGeometry(.08,.02,.9),new T3.MeshStandardMaterial({color:0xf2b35a,emissive:0xf2b35a,emissiveIntensity:1.2}));mark.position.set(.12,.24,.45);book.add(mark);
const bp=new T3.Mesh(new T3.CylinderGeometry(1.7,1.85,.12,40),std(0x16222e,{metalness:.5,roughness:.4}));bp.position.y=-.06;book.add(bp);
shadow(book);book.position.set(-1.6,.06,6.2);book.rotation.y=.35;addGroup('book',book,1.1);
const spB=new T3.SpotLight(0xfff1dc,2.2,10,.5,.6,1.5);spB.position.set(-1.6,6,8.5);spB.target=book;scene.add(spB);

/* rain */
const NR=reduce?900:3200,rp=new Float32Array(NR*6),rv=new Float32Array(NR),AREA=26;
const resetDrop=(i,top)=>{const x=(Math.random()*2-1)*AREA,z=(Math.random()*2-1)*AREA,y=top?16+Math.random()*4:Math.random()*20;rp.set([x,y,z,x-.02,y-.45,z],i*6);rv[i]=14+Math.random()*6};
for(let i=0;i<NR;i++)resetDrop(i,false);
const rgeo=new T3.BufferGeometry();rgeo.setAttribute('position',new T3.BufferAttribute(rp,3));
const rain=new T3.LineSegments(rgeo,new T3.LineBasicMaterial({color:0x9fc4e8,transparent:true,opacity:.42}));rain.frustumCulled=false;scene.add(rain);
const NF=80,fp=new Float32Array(NF*3),fc=new Float32Array(NF*3),fl=new Float32Array(NF);let fi=0;
const fgeo=new T3.BufferGeometry();fgeo.setAttribute('position',new T3.BufferAttribute(fp,3));fgeo.setAttribute('color',new T3.BufferAttribute(fc,3));
const sparks=new T3.Points(fgeo,new T3.PointsMaterial({size:.22,vertexColors:true,transparent:true,blending:T3.AdditiveBlending,depthWrite:false}));sparks.frustumCulled=false;scene.add(sparks);

/* labels */
const labs={};for(const id in LABELS){const b=document.createElement('button');b.className='lab';b.type='button';b.setAttribute('aria-pressed','false');b.innerHTML=(LABELS[id][0]?`<small>${LABELS[id][0]}</small>`:'')+LABELS[id][1];b.addEventListener('click',()=>select(id,true));hero.appendChild(b);labs[id]=b}

/* post */
let composer=null,bloom=null;
try{if(T3.EffectComposer&&T3.RenderPass&&T3.UnrealBloomPass){composer=new T3.EffectComposer(renderer);composer.addPass(new T3.RenderPass(scene,cam));bloom=new T3.UnrealBloomPass(new T3.Vector2(512,512),.85,.55,.78);composer.addPass(bloom)}}catch(e){composer=null}

/* camera */
const home=new T3.Vector3(0,1.6,0),tgt=home.clone();
const scaleD=()=>{const a=innerWidth/Math.max(1,hero.clientHeight);return a<.75?1.75:a<1.15?1.3:1};
const D={az:.12,elv:.3,dist:23};
const V={book:{az:.15,elv:.5,d:5.5,y:.5},family:{az:.25,elv:.2,d:9.5,y:1.3},rain:{az:.05,elv:.02,d:16,y:8.2},coins:{az:-.55,elv:.22,d:8,y:1.9},crowd:{az:0,elv:.62,d:10,y:.3},amb:{az:.15,elv:.2,d:9,y:1.1},scales:{az:.1,elv:.16,d:7,y:1.6}};
let az=D.az-1.1,elv=.75,dist=48,fly=null,auto=!reduce,focus=null,offX=0,offY=0;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t;
const flyTo=(a2,e2,d2,t2,dur=2000)=>{if(reduce){az=a2;elv=e2;dist=d2;tgt.copy(t2);fly=null;return}fly={t0:performance.now(),dur,a1:az,e1:elv,d1:dist,t1:tgt.clone(),da:Math.atan2(Math.sin(a2-az),Math.cos(a2-az)),e2,d2,t2:t2.clone(),arc:dur>2500?0:1}};
if(reduce){az=D.az;elv=D.elv;dist=D.dist*scaleD()}else flyTo(D.az,D.elv,D.dist*scaleD(),home,3600);
function select(id,user){focus=id;for(const k in labs)labs[k].setAttribute('aria-pressed',k===id);fillCard(id);hero.classList.add('focus');auto=false;
 const v=V[id],p=groups[id].position;flyTo(v.az,v.elv,v.d*scaleD(),new T3.Vector3(p.x,v.y,p.z))}
function unfocus(){focus=null;hero.classList.remove('focus');for(const k in labs)labs[k].setAttribute('aria-pressed','false');flyTo(D.az,D.elv,D.dist*scaleD(),home)}
$('#x3d').addEventListener('click',unfocus);
addEventListener('keydown',e=>{if(e.key==='Escape'&&focus)unfocus()});

/* pointer */
const ray=new T3.Raycaster(),ndc=new T3.Vector2();let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};fly=null;auto=false});
addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;az-=dx*.005;elv=Math.min(1.25,Math.max(-.05,elv+dy*.004))}
 else if(e.target===cv){cv.style.cursor=hit(e)?'pointer':''}});
addEventListener('pointerup',e=>{if(drag&&drag.m<6&&e.target===cv){const id=hit(e);if(id)select(id,true)}drag=null});
addEventListener('pointercancel',()=>drag=null);
function hit(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam);const h=ray.intersectObjects(pickables,false)[0];return h&&h.object.userData.id}

/* resize & visibility */
let W=0,H=0;function resize(){W=hero.clientWidth;H=hero.clientHeight;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(composer)composer.setSize(W,H)}
addEventListener('resize',resize);resize();
let visible=true;new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:0}).observe(hero);

/* loop */
let last=performance.now(),nextBolt=performance.now()+6000,bolt=0;const tmp=new T3.Vector3();
function frame(now){requestAnimationFrame(frame);if(!visible||document.hidden){last=now;return}
 const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
 if(fly){const p=Math.min(1,(now-fly.t0)/fly.dur),e=ease(p),arc=fly.arc*Math.sin(Math.PI*p);az=fly.a1+fly.da*e;elv=lerp(fly.e1,fly.e2,e)+.35*arc;dist=lerp(fly.d1,fly.d2,e)+5*arc;tgt.lerpVectors(fly.t1,fly.t2,e);if(p>=1)fly=null}
 else if(auto)az+=dt*.04;
 cam.position.set(tgt.x+dist*Math.sin(az)*Math.cos(elv),tgt.y+dist*Math.sin(elv),tgt.z+dist*Math.cos(az)*Math.cos(elv));cam.lookAt(tgt);
 const wide=innerWidth>900,gx=wide?(focus?Math.min(200,W*.17):-W*.1):0,gy=wide?0:(focus?H*.2:H*.1);offX=lerp(offX,gx,Math.min(1,dt*4));offY=lerp(offY,gy,Math.min(1,dt*4));
 if(Math.abs(offX)>.5||Math.abs(offY)>.5)cam.setViewOffset(W,H,offX,offY,W,H);else cam.clearViewOffset();
 /* rain + sparks */
 {for(let i=0;i<NR;i++){const o=i*6,v=rv[i]*dt;rp[o+1]-=v;rp[o+4]-=v;const x=rp[o+3],y=rp[o+4],z=rp[o+5];
  if(y<0)resetDrop(i,true);else if(x*x+y*y+z*z<R0*R0&&y>0){const k=fi++%NF;fp.set([x,y,z],k*3);fl[k]=1;resetDrop(i,true)}}
  rgeo.attributes.position.needsUpdate=true;
  for(let k=0;k<NF;k++){fl[k]=Math.max(0,fl[k]-dt*2.6);const v=fl[k];fc[k*3]=.5*v;fc[k*3+1]=1*v;fc[k*3+2]=.95*v}
  fgeo.attributes.position.needsUpdate=true;fgeo.attributes.color.needsUpdate=true}
 /* lightning */
 if(!reduce&&now>nextBolt){bolt=1;nextBolt=now+7000+Math.random()*8000}
 if(bolt>0){bolt=Math.max(0,bolt-dt*5);const fl2=bolt>.6||(bolt>.2&&bolt<.35)?1:0;hemi.intensity=.55+fl2*1.6;cm.emissiveIntensity=fl2*.9}
 /* ambulance lights */
 const ph=Math.floor(t*4)%2;L1.material.color.setHex(ph?0x3aa0ff:0x0a1a33);L2.material.color.setHex(ph?0x330808:0xff3b3b);flash.color.setHex(ph?0x3aa0ff:0xff3b3b);flash.intensity=.7;
 sm.emissiveIntensity=1.1+.6*Math.sin(t*3);tip.material.color.setHSL(.07,1,.45+.15*Math.sin(t*5));
 beam.rotation.z=-.21+.02*Math.sin(t*1.3);pans.forEach(p=>p.rotation.z=-beam.rotation.z);
 one.rotation.y=t*.8;dome.material.emissiveIntensity=.16+.05*Math.sin(t*1.5);
 /* labels */
 for(const id in labs){const g=groups[id];tmp.copy(g.position);tmp.y+=g.userData.ay;tmp.project(cam);const b=labs[id];
  if(tmp.z>1||tmp.x<-1.1||tmp.x>1.1||tmp.y<-1.1||tmp.y>1.1){b.style.display='none';continue}b.style.display='';
  b.style.left=((tmp.x+1)/2*W)+'px';b.style.top=((1-tmp.y)/2*H)+'px'}
 if(composer)composer.render();else renderer.render(scene,cam)}
requestAnimationFrame(frame);
window.__sel=id=>select(id,true);
})();
