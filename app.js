{
const APPV='9';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=n=>brl.format(n||0);
const parseNum=s=>{if(s==null)return null;s=String(s).trim().replace(/[R$\s]/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return isFinite(n)?n:null};
const fmtNum=n=>n==null?'':String(n).replace('.',',');

const DAYS=[
 {id:'2026-12-30',short:'Qua',date:'30/12',name:'Quarta',tag:'Chegada à tarde'},
 {id:'2026-12-31',short:'Qui',date:'31/12',name:'Quinta',tag:'Virada do ano'},
 {id:'2027-01-01',short:'Sex',date:'01/01',name:'Sexta',tag:'Feliz Ano Novo!'},
 {id:'2027-01-02',short:'Sáb',date:'02/01',name:'Sábado',tag:'Dia da volta'}];
const dayOf=id=>DAYS.find(d=>d.id===id)||{short:'',date:'',name:''};
const COLORS=['#ff9f0a','#bf5af2','#ff375f','#30b0c7','#5e5ce6','#34c759','#ff6482','#ac8e68','#64d2ff','#ffd60a'];
const TODO=['Lavar, secar e guardar a louça','Limpar fogão, pia e bancada','Limpar a mesa e varrer a cozinha','Guardar as sobras na geladeira','Tirar o lixo'];

const I={
 home:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2 2.8 11a1 1 0 0 0 1.3 1.5l.9-.8V20a1 1 0 0 0 1 1h4v-5.5h4V21h4a1 1 0 0 0 1-1v-8.3l.9.8a1 1 0 0 0 1.3-1.5z"/></svg>',
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M7 3v5M17 21V3c-2.2 1-3.5 3.6-3.5 7 0 2 1.2 3 3.5 3"/></svg>',
 cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.2l2.3 11h10.3l2.2-8H6.3"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
 clean:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v8M8.5 11h7l1.5 3H7zM7 14l-1 7h12l-1-7M10 21v-3M14 21v-3"/></svg>',
 money:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
 noon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 15h18M5 15a7 7 0 0 1 14 0M12 5v1.5M4 19h16"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 6.5L20.5 10 14 12l-2 7-2-7-6.5-2L10 8.5zM19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'};
const mealIcon=m=>/caf/i.test(m)?I.sun:/alm/i.test(m)?I.noon:/ceia/i.test(m)?I.spark:I.moon;

const TABS=[['hoje','Hoje',I.home],['cardapio','Cardápio',I.menu],['compras','Compras',I.cart],['limpeza','Limpeza',I.clean]];

let db=null,usr=null,canWrite=true;
const S={people:[],items:[],menu:[],shifts:[],config:[],loaded:new Set()};
let me=null;try{me=localStorage.getItem('vs.me')}catch(e){}
let tab=(location.hash||'#hoje').slice(1);if(!TABS.some(t=>t[0]===tab))tab='hoje';
let selDay=null,shopFilter='todos',shopQ='';

function todayId(){const d=new Date();const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function defaultDay(){const t=todayId();if(t<DAYS[0].id)return DAYS[0].id;if(t>DAYS[3].id)return DAYS[3].id;return t}
selDay=defaultDay();

const P=id=>S.people.find(p=>p.id===id);
const ADMINS=['marcelo','sofia-m'];const isAdm=()=>ADMINS.includes(me);
const LOVE='sofia-m';const isLove=id=>id===LOVE&&me===LOVE;
const cap=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
const pname=id=>id==='todos'?'Todo mundo':(P(id)?.name||'?');
const hashPin=v=>{let h=2166136261;for(const c of 'serrao27:'+v){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16)};
const pcolor=()=>'#c0912b';
const initials=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const avatar=(id,size)=>`<span class="av" style="background:${pcolor(id)}${size?`;width:${size}px;height:${size}px;font-size:${Math.round(size*.42)}px`:''}">${esc(initials(P(id)?.name||pname(id)))}</span>`;
const pairText=(pair,except)=>pair.includes('todos')?'Todo mundo':cap(pair.filter(x=>x!==except).map(pname).join(' e '));
const label=p=>{const dup=S.people.filter(q=>q.name===p.name).length>1;return dup&&p.hint?p.name+' '+p.hint:p.name};

function toast(t,undo){const el=$('#toast');el.textContent='';const sp=document.createElement('span');sp.textContent=t;el.appendChild(sp);
 if(undo){const b=document.createElement('button');b.type='button';b.textContent='Desfazer';b.addEventListener('click',()=>{el.style.display='none';undo()});el.appendChild(b)}
 el.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>el.style.display='none',undo?5000:2600)}
async function save(fn){
 if(!db){toast('Sem conexão com o banco agora.');return false}
 try{
  // Sem internet o Firestore guarda a mudança no celular e só confirma quando volta: não prende a tela esperando.
  const p=Promise.resolve().then(fn);
  const r=await Promise.race([p.then(()=>'ok'),new Promise(res=>setTimeout(()=>res('wait'),navigator.onLine===false?300:6000))]);
  if(r==='wait'){toast('Sem internet. Fica salvo no celular e envia quando a conexão voltar.');p.catch(()=>toast('Não deu para salvar.'))}
  return true}catch(e){
  if(e&&e.code==='permission-denied'){toast('Sem permissão no banco. Confira as regras do Firestore.')}
  else if(e&&e.code==='unavailable'){toast('Conexão instável, tenta de novo.')}
  else toast('Não deu para salvar.');
  return false}}

/* ---------- views ---------- */
function myShifts(){return S.shifts.filter(s=>(s.pair||[]).includes(me)||(s.pair||[]).includes('todos')).sort(byShift)}
function byShift(a,b){return a.day<b.day?-1:a.day>b.day?1:(a.order||0)-(b.order||0)}
function mealsOf(day){return S.menu.filter(m=>m.day===day).sort((a,b)=>(a.order||0)-(b.order||0))}
function shiftAfter(meal){return S.shifts.find(s=>s.day===meal.day&&s.after===meal.meal)}
function itemTotal(i){return i.price!=null&&i.units!=null?i.price*i.units:null}
function calc(){
 const n=S.people.length||8;
 const total=S.items.reduce((a,i)=>a+(itemTotal(i)||0),0);
 const priced=S.items.filter(i=>itemTotal(i)!=null).length;
 const cfg=S.config.find(c=>c.id==='compra')||{};const nota=typeof cfg.total==='number'?cfg.total:null;
 return{n,total,priced,nota,base:nota!=null?nota:total}}
const EXTRAS=[{id:'abelha',name:'Abelha'},{id:'rhayca',name:'Rhayca'}];const DRINKS=['sofia-m','sofia-j','gabi','joana'];
const CEIA_DEF=[['Risoto','arroz-arboreo-risoto',1],['Risoto','caldo-de-legumes',1],['Risoto','vinho-branco-seco',1],['Risoto','cebola',1],['Risoto','alho',0.5],['Risoto','queijo-parmesao',1],['Risoto','manteiga',0.2],['Risoto','creme-de-leite-200-g',1],
 ['Ancho','ancho',2.4],
 ['Pavê','leite-condensado',2],['Pavê','creme-de-leite-doces',2],['Pavê','leite-caixa-1-l',1],['Pavê','biscoito-maisena',2],['Pavê','toddy-400-g',0.25],['Pavê','amido-de-milho',0.25],['Pavê','ovos',0.25]]
 .map(([dish,item,used],i)=>({k:'d'+i,dish,item,used}));
const ceiaList=()=>{const g=S.config.find(x=>x.id==='ceia');return g&&Array.isArray(g.list)?g.list:CEIA_DEF};
function ceiaRow(r){const it=r.item?S.items.find(i=>i.id===r.item):null;const name=it?it.name:(r.name||'Ingrediente');const price=it?it.price:r.price;
 const val=price!=null&&r.used!=null?price*r.used:null;return{...r,it,name,price,val}}
function calcCeia(){const rows=ceiaList().map(ceiaRow);return{rows,total:rows.reduce((a,r)=>a+(r.val||0),0),priced:rows.filter(r=>r.val!=null).length}}
function calcPag(){
 const c=calc();const g=S.config.find(x=>x.id==='pagamentos')||{};
 const num=v=>typeof v==='number'?v:null;const cc=calcCeia();const ceia=cc.total,beb=num(g.bebidas);
 const nCeia=S.people.length+EXTRAS.length;const resto=Math.max(0,c.base-(ceia||0)-(beb||0));
 const pCeia=(ceia||0)/nCeia,pBeb=(beb||0)/DRINKS.length,pResto=resto/(S.people.length||8);
 const rows=S.people.slice().sort((a,b)=>(a.order||0)-(b.order||0)).map(p=>({id:p.id,name:p.name,val:pResto+pCeia+(DRINKS.includes(p.id)?pBeb:0),beb:DRINKS.includes(p.id)}))
  .concat(EXTRAS.map(x=>({...x,val:pCeia,extra:true})));
 return{ceia,cc,beb,resto,nCeia,rows,pago:g.pago||{}}}

const HOUR={'Café da manhã':[10,0],'Almoço':[14,30],'Jantar':[21,30],'Ceia da virada':[25,0]};
function shiftTime(s){const [y,m,d]=s.day.split('-').map(Number);const h=HOUR[s.after]||[12,0];return new Date(y,m-1,d,h[0],h[1])}
function nextShift(list){const now=new Date();return list.slice().sort(byShift).find(s=>shiftTime(s)>now)}
function shiftRow(s,showDay,isNext){
 const d=dayOf(s.day);const past=shiftTime(s)<new Date();
 return `<div${past?' style="opacity:.5"':''}>
  <span class="dot ${isNext?'on':''}" aria-hidden="true">${I.clean}</span>
  <div class="grow"><div class="t">${showDay?esc(d.short+' · '+d.date)+' · ':''}${esc(s.when)}</div>
  <div class="s">${esc(pairText(s.pair||[]))}</div></div>
  ${isNext?'<span class="pill">Próximo</span>':''}
 </div>`}

function dayChips(){return `<div class="chips" role="tablist">${DAYS.map(d=>`<button class="chip ${d.id===selDay?'on':''}" data-day="${d.id}" role="tab" aria-selected="${d.id===selDay}"><small>${esc(d.short)} · ${esc(d.date)}</small><b>${esc(d.tag)}</b></button>`).join('')}</div>`}

function mealsCard(day,withEdit){
 const ms=mealsOf(day);
 if(!ms.length)return `<div class="card"><p class="empty">Nenhuma refeição cadastrada.</p></div>`;
 return `<div class="card">${ms.map(m=>{const sh=shiftAfter(m);const none=!m.dish||/^—/.test(m.dish);
  return `<div class="meal"><span class="ic">${mealIcon(m.meal)}</span><div class="grow" style="flex:1">
   <div class="k">${esc(m.meal)}</div>
   <div class="d"${none?' style="color:var(--sub);font-weight:500"':''}>${esc(m.dish||'A definir')}</div>
   ${m.dessert?`<div class="x">Sobremesa: ${esc(m.dessert)}</div>`:''}
  </div>${withEdit&&isAdm()?`<button class="edit" data-act="meal" data-id="${esc(m.id)}">Editar</button>`:''}</div>`}).join('')}</div>`}

function vHoje(){
 const c=calc();const mine=myShifts();const next=nextShift(mine);
 const bought=S.items.filter(i=>i.bought).length;const tot=S.items.length;
  const p=P(me);
 const today=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
 return `<section class="hello"><svg class="fw" aria-hidden="true"><use href="#fw"/></svg>
  <h1>Oi, ${esc(isLove(me)?'Amor':p?p.name:'')}!</h1><p>${esc(today.charAt(0).toUpperCase()+today.slice(1))}</p></section>
 <section class="hero">
  <div class="lbl"><span id="cdcap">Contagem para a virada</span><span>31/12 · 00:00</span></div>
  <div class="cd" id="cd"></div>
  <div class="ribbon" aria-hidden="true"></div>
 </section>
 
 <div class="sec"><h2>Sua limpeza</h2><a href="#limpeza">Escala</a></div>
 <div class="card">${next?`<div class="pad" style="padding-bottom:6px"><span class="pill">Próximo turno</span>
   <div style="font-size:22px;font-weight:700;margin-top:8px;letter-spacing:-.02em">${esc(dayOf(next.day).name)}, ${esc(dayOf(next.day).date)}</div>
   <div class="muted">${esc(next.when)} · com ${esc(pairText(next.pair||[],me)||'você')}</div></div>`:mine.length?`<div class="pad"><span class="pill g">Sem mais turnos</span><div class="muted" style="margin-top:6px">Seus turnos de limpeza já passaram.</div></div>`:`<p class="empty">Nenhum turno para você.</p>`}
  <div class="list">${mine.map(s=>shiftRow(s,true,s===next)).join('')}</div></div>
 <div class="sec"><h2>Cardápio</h2><a href="#cardapio">Ver tudo</a></div>
 ${dayChips()}
 ${mealsCard(selDay,false)}
 <div class="sec"><h2>Resumo</h2></div>
 <div class="stats">
  <a class="stat" href="#compras" style="color:inherit;text-decoration:none"><small>Compras</small><b>${bought}/${tot}</b><div class="bar" style="margin-top:8px"><i style="width:${tot?bought/tot*100:0}%"></i></div></a>
  <a class="stat" href="#compras" style="color:inherit;text-decoration:none"><small>Total da compra</small><b>${money(c.base)}</b><div class="muted" style="font-size:13px">${money(c.base/c.n)} por pessoa</div></a>
 </div>
 <div class="foot"><svg aria-hidden="true"><use href="#logo"/></svg><div>Ano Novo no Serrão · 2026 para 2027<span class="ver">Versão ${APPV}</span></div>${isAdm()?'<button class="link" data-act="people">Editar nomes da turma</button>':''}</div>`}

function vCardapio(){
 return `<div class="title"><h1>Cardápio</h1><p>Café da manhã, almoço e jantar de 30/12 a 02/01, para ${S.people.length||8} pessoas.</p></div>
 ${DAYS.map(d=>`<div class="sec"><h2>${esc(d.name)} · ${esc(d.date)}</h2><span class="pill">${esc(d.tag)}</span></div>${mealsCard(d.id,true)}`).join('')}`}

function vCompras(){
 const c=calc();
 const q=shopQ.trim().toLowerCase();
 let items=S.items.slice().sort((a,b)=>(a.catOrder||0)-(b.catOrder||0)||(a.order||0)-(b.order||0));
 const bought=items.filter(i=>i.bought).length;
 if(shopFilter==='falta')items=items.filter(i=>!i.bought);
 if(shopFilter==='comprado')items=items.filter(i=>i.bought);
 if(q)items=items.filter(i=>(i.name||'').toLowerCase().includes(q));
 const cats=[];items.forEach(i=>{let g=cats.find(x=>x.cat===i.cat);if(!g)cats.push(g={cat:i.cat,sec:i.sec||'',items:[]});g.items.push(i)});
 let lastSec='';const secHead=g=>{if(!g.sec||g.sec===lastSec)return '';lastSec=g.sec;return `<div class="sec"><h2>${esc(g.sec)}</h2></div>`};
 return `<div class="title"><h1>Compras</h1><p>${bought} de ${S.items.length} itens comprados. Atualiza na hora para todo mundo.</p></div>
 <div class="bar"><i style="width:${S.items.length?bought/S.items.length*100:0}%"></i></div>
 ${isAdm()?'<button class="btn fab" data-act="newitem">Adicionar item comprado</button>':''}
 <div class="stats" style="margin-top:14px">
  <div class="stat"><small>Soma dos itens</small><b>${money(c.total)}</b></div>
  ${isAdm()?`<button class="stat" data-act="nota" style="border:0;text-align:left;color:inherit;font:inherit"><small>Valor da nota</small><b>${c.nota!=null?money(c.nota):'—'}</b><div style="font-size:13px;color:var(--blue)">${c.nota!=null?'Editar':'Adicionar'}</div></button>`:`<div class="stat"><small>Valor da nota</small><b>${c.nota!=null?money(c.nota):'—'}</b></div>`}
  <div class="stat" style="grid-column:1/-1"><small>Por pessoa (${c.n})${c.nota!=null?' · pela nota':''}</small><b style="font-size:32px">${money(c.base/c.n)}</b></div></div>
 <p class="muted" style="font-size:13px;margin:8px 4px 0">Compra única no dia 29/12, dividida entre ${c.n}. ${c.priced} de ${S.items.length} itens com valor. Soma = valor unitário × unidades de cada item.</p>
 ${isAdm()?vPag():''}
 <div class="search">${I.search}<input id="shopQ" type="search" placeholder="Buscar item" value="${esc(shopQ)}" aria-label="Buscar item"></div>
 <div class="seg">${[['todos','Todos'],['falta','Falta comprar'],['comprado','Comprados']].map(([k,l])=>`<button class="${shopFilter===k?'on':''}" data-shop="${k}">${l}</button>`).join('')}</div>
 ${cats.length?cats.map(g=>`${secHead(g)}<div class="cat"><span>${esc(g.cat)}</span><span>${g.items.filter(i=>i.bought).length}/${g.items.length}</span></div>
  <div class="card list">${g.items.map(i=>{const t=itemTotal(i);return `<div class="item ${i.bought?'done':''}">
   <button class="ckhit" data-act="buy" data-id="${esc(i.id)}" aria-label="Marcar ${esc(i.name)} como comprado"><span class="ck ${i.bought?'on':''}">${I.check}</span></button>
   <button class="rowbtn" ${isAdm()?`data-act="item" data-id="${esc(i.id)}"`:'tabindex="-1" style="cursor:default"'}><span class="grow" style="flex:1"><span class="t" style="display:block">${esc(i.name)}</span>
   <span class="s" style="display:block">${esc(i.qty||'')}</span></span>
   <span class="price">${t!=null?`<b class="num">${money(t)}</b><span class="num">${money(i.price)} × ${esc(fmtNum(i.units))}</span>`:(isAdm()?'<span style="color:var(--blue)">Colocar valor</span>':'<span>sem valor</span>')}</span></button>
  </div>`}).join('')}</div>`).join(''):`<div class="card"><p class="empty">Nada por aqui.</p></div>`}`}

function vPag(){const g=calcPag();const due=g.rows.filter(r=>r.id!==LOVE);const paid=due.filter(r=>g.pago[r.id]).length;
 return `<div class="sec"><h2>Divisão e pagamentos</h2></div>
 <p class="muted" style="font-size:13px;margin:-2px 4px 10px">Só a Sofia e o Marcelo veem esta parte. ${paid} de ${due.length} já pagaram.</p>
 <div class="stats">
  <button class="stat" data-act="ceia" style="border:0;text-align:left;color:inherit;font:inherit"><small>Ceia da virada</small><b>${money(g.ceia)}</b><div style="font-size:13px;color:var(--blue)">Ingredientes · divide por ${g.nCeia}</div>${g.cc.priced<g.cc.rows.length?`<div class="muted" style="font-size:12px;margin-top:2px">${g.cc.rows.length-g.cc.priced} de ${g.cc.rows.length} ingredientes sem preço</div>`:''}</button>
  <button class="stat" data-act="pagval" data-id="bebidas" style="border:0;text-align:left;color:inherit;font:inherit"><small>Bebidas</small><b>${g.beb!=null?money(g.beb):'—'}</b><div style="font-size:13px;color:var(--blue)">${g.beb!=null?'Editar':'Adicionar'} · divide por ${DRINKS.length}</div></button></div>
 <p class="muted" style="font-size:13px;margin:8px 4px 0">O resto da compra (${money(g.resto)}) divide entre ${S.people.length}. A ceia divide entre ${g.nCeia}, com Abelha e Rhayca. As bebidas, entre Sofia Miranda, Sofia Esteves, Gabi e Joana.</p>
 <div class="card list" style="margin-top:10px">${g.rows.map(r=>{const me2=r.id===LOVE;const on=!!g.pago[r.id];return `<div class="item ${on?'done':''}">
  ${me2?'<span style="width:30px;flex:none"></span>':`<button class="ckhit" data-act="pago" data-id="${esc(r.id)}" aria-label="Marcar que ${esc(r.name)} pagou"><span class="ck ${on?'on':''}">${I.check}</span></button>`}
  <span class="grow" style="flex:1"><span class="t" style="display:block">${esc(r.name)}</span><span class="s" style="display:block">${r.extra?'Só a ceia':r.beb?'Compra, ceia e bebidas':'Compra e ceia'}</span></span>
  <span class="price"><b class="num">${money(r.val)}</b>${me2?'<span>recebe</span>':on?'<span>pagou</span>':''}</span></div>`}).join('')}</div>`}

function vLimpeza(){
 const pairs={};S.shifts.forEach(s=>{if((s.pair||[]).includes('todos'))return;const k=pairText(s.pair||[]);pairs[k]=(pairs[k]||0)+1});
  const nx=nextShift(S.shifts);
 return `<div class="title"><h1>Limpeza</h1><p>Sempre logo depois de cada refeição. Cada dupla limpa 2 vezes, com 3 refeições de intervalo. A faxina final é de todo mundo.</p></div>
 ${DAYS.map(d=>{const ss=S.shifts.filter(s=>s.day===d.id).sort(byShift);if(!ss.length)return'';
  return `<div class="hdr"><b>${esc(d.name)} · ${esc(d.date)}</b></div><div class="card list">${ss.map(s=>{const mine=(s.pair||[]).includes(me)||(s.pair||[]).includes('todos');
   return shiftRow(s,false,s===nx).replace('<div class="grow">',`<div class="grow">${mine?'<span class="pill g" style="float:right;margin-left:8px">Você</span>':''}`).replace(/<\/div>\s*$/,isAdm()?`<button class="edit" data-act="editshift" data-id="${esc(s.id)}">Editar</button></div>`:'</div>')}).join('')}</div>`}).join('')}
 <div class="sec"><h2>O que fazer em cada turno</h2></div>
 <div class="card"><ol class="todo" style="padding-top:14px">${TODO.map(t=>`<li>${esc(t)}</li>`).join('')}</ol></div>
 <div class="sec"><h2>Turnos por dupla</h2></div>
 <div class="card list">${Object.entries(pairs).map(([k,v])=>`<div><span class="grow">${esc(k)}</span><span class="num muted">${v} ${v===1?'turno':'turnos'}</span></div>`).join('')||'<p class="empty">Sem turnos.</p>'}</div>`}

const VIEWS={hoje:vHoje,cardapio:vCardapio,compras:vCompras,limpeza:vLimpeza};

function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,l,ic])=>`<button class="${k===tab?'on':''}" data-tab="${k}" aria-current="${k===tab?'page':'false'}">${ic}<span>${l}</span></button>`).join('')}
function renderMe(){const p=P(me);$('#meBtn').innerHTML=p?`${avatar(me)}<span>${esc(isLove(me)?'Sofia':p.name)}</span>`:'Entrar'}
function renderLogin(){
 const show=!me||!P(me);
 $('#login').hidden=!(!me||(show&&S.loaded.has('people')));
 if(S.loaded.has('people'))$('#ppl').innerHTML=S.people.length?S.people.map(p=>`<button data-login="${esc(p.id)}"><span class="nm">${esc(p.name)}<i class="gl" aria-hidden="true"></i></span></button>`).join(''):'<p class="muted">A turma ainda não foi cadastrada.</p>';
}
function render(){
 const y=scrollY;
 renderTabs();renderMe();renderLogin();
 const focusQ=document.activeElement&&document.activeElement.id==='shopQ';
 $('#view').innerHTML=VIEWS[tab]();
 $('#ttl').textContent=tab==='hoje'?'Ano Novo no Serrão':TABS.find(t=>t[0]===tab)[1];
 if(focusQ){const i=$('#shopQ');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
 tick();
 scrollTo(0,y)}

/* countdown */
const NY=new Date(2027,0,1,0,0,0);
function tick(){const el=$('#cd');if(!el)return;let ms=NY-new Date();
 if(ms<=0){el.innerHTML='';$('#cdcap').textContent='Feliz 2027!';return}
 const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60;
 el.innerHTML=[[d,'dias'],[h,'horas'],[m,'min'],[s,'seg']].map(([v,l])=>`<div><b>${String(v).padStart(2,'0')}</b><span>${l}</span></div>`).join('')}
setInterval(tick,1000);

/* sheet */
let opener=null;
const focusables=()=>[...$('#sheet').querySelectorAll('button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')];
function openSheet(html){if(!$('#scrim').classList.contains('open'))opener=document.activeElement;
 $('#sheet').innerHTML='<div class="grab"></div>'+html;$('#scrim').classList.add('open');document.body.style.overflow='hidden';
 const sh=$('#sheet');sh.setAttribute('tabindex','-1');const f=sh.querySelector('input');
 if(f&&!('ontouchstart' in window))f.focus();else sh.focus({preventScroll:true})}
function closeSheet(){if(!$('#scrim').classList.contains('open'))return;$('#scrim').classList.remove('open');$('#sheet').innerHTML='';document.body.style.overflow='';
 const o=opener;opener=null;if(o&&o.isConnected&&o.focus)o.focus({preventScroll:true})}
$('#scrim').addEventListener('click',e=>{if(e.target.id==='scrim')closeSheet()});
document.addEventListener('keydown',e=>{if(!$('#scrim').classList.contains('open'))return;
 if(e.key==='Escape'){e.preventDefault();closeSheet();return}
 if(e.key==='Tab'){const f=focusables();if(!f.length){e.preventDefault();return}const i=f.indexOf(document.activeElement);
  if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===-1||i===f.length-1)){e.preventDefault();f[0].focus()}}});
const sheetHead=(t,save='Salvar')=>`<div class="sh"><button class="link" data-act="close">Cancelar</button><h3>${esc(t)}</h3><button class="link" data-act="ok" style="font-weight:600">${save}</button></div>`;
const peopleOpts=(sel,withAll)=>(withAll?`<option value="todos"${sel==='todos'?' selected':''}>Todo mundo</option>`:'')+`<option value=""${!sel?' selected':''}>Ninguém</option>`+S.people.map(p=>`<option value="${esc(p.id)}"${p.id===sel?' selected':''}>${esc(label(p))}</option>`).join('');

let onOk=null;
function sheetItem(id){
 const it=id?S.items.find(i=>i.id===id):null;
 const cats=[...new Set(S.items.sort((a,b)=>(a.catOrder||0)-(b.catOrder||0)).map(i=>i.cat))];
 openSheet(sheetHead(it?it.name:'Item comprado')+`<div class="form">
  ${it?'':'<label><span>Item</span><input id="fName" placeholder="Ex.: Carvão"></label>'}
  <label><span>Categoria</span><select id="fCat">${cats.map(c=>`<option${(it?it.cat:'Outros')===c?' selected':''}>${esc(c)}</option>`).join('')}${cats.includes('Outros')?'':`<option${it?'':' selected'}>Outros</option>`}</select></label>
  <label><span>Quantidade</span><input id="fQty" value="${esc(it?it.qty:'')}" placeholder="Ex.: 2 pacotes"></label>
  <label><span>Valor unitário</span><input id="fPrice" inputmode="decimal" value="${esc(it?fmtNum(it.price):'')}" placeholder="R$ 0,00"></label>
  <label><span>Qtd. de unidades</span><input id="fUnits" inputmode="decimal" value="${esc(it?fmtNum(it.units):'')}" placeholder="1"></label>
 </div>
 <p class="muted" style="font-size:13px;margin:0 4px 14px">${it?'':'Já entra marcado como comprado. '}Valor final = valor unitário × unidades.</p>
 ${it?'<button class="btn danger" data-act="del">Apagar item</button>':''}`);
 onOk=async()=>{
  const data={cat:$('#fCat').value,qty:$('#fQty').value.trim(),price:parseNum($('#fPrice').value),units:parseNum($('#fUnits').value)};
  if(it){if(data.cat!==it.cat){const t=S.items.find(i=>i.cat===data.cat&&i.id!==it.id);data.catOrder=t?.catOrder??99;data.sec=t?.sec??null}
   if(await save(()=>db.collection('items').doc(it.id).update(data)))closeSheet()}
  else{const name=$('#fName').value.trim();if(!name){toast('Dá um nome ao item.');return}
   const same=S.items.filter(i=>i.cat===data.cat);const co=same[0]?.catOrder??99;
   if(await save(()=>db.collection('items').add({...data,name,catOrder:co,sec:same[0]?.sec??null,order:Math.max(0,...same.map(i=>i.order||0))+1,bought:true})))closeSheet()}};
 onDel=it?async()=>{if(await save(()=>db.collection('items').doc(it.id).delete()))closeSheet()}:null}

function sheetMeal(id){const m=S.menu.find(x=>x.id===id);if(!m)return;
 openSheet(sheetHead(m.meal+' · '+dayOf(m.day).date)+`<div class="form">
  <label><span>Prato</span><input id="fDish" value="${esc(m.dish||'')}"></label>
  <label><span>Sobremesa</span><input id="fDes" value="${esc(m.dessert||'')}" placeholder="Opcional"></label></div>`);
 onOk=async()=>{if(await save(()=>db.collection('menu').doc(m.id).update({dish:$('#fDish').value.trim(),dessert:$('#fDes').value.trim()})))closeSheet()};onDel=null}

function sheetShift(id){const s=S.shifts.find(x=>x.id===id);if(!s)return;const pr=s.pair||[];
 openSheet(sheetHead(dayOf(s.day).short+' · '+dayOf(s.day).date)+`<div class="form">
  <label><span>Quando</span><input id="fWhen" value="${esc(s.when)}"></label>
  <label><span>Pessoa 1</span><select id="fA">${peopleOpts(pr[0],true)}</select></label>
  <label><span>Pessoa 2</span><select id="fB">${peopleOpts(pr.includes('todos')?'':pr[1])}</select></label></div>
`);
 onOk=async()=>{const a=$('#fA').value,b=$('#fB').value;const pair=a==='todos'?['todos']:[a,b].filter(Boolean);
  if(await save(()=>db.collection('shifts').doc(s.id).update({when:$('#fWhen').value.trim(),pair})))closeSheet()};onDel=null}

function sheetCeia(){const c=calcCeia();const dishes=[...new Set(c.rows.map(r=>r.dish))];
 openSheet(`<div class="sh"><span></span><h3>Ingredientes da ceia</h3><button class="link" data-act="close" style="font-weight:600">OK</button></div>
 <p class="muted" style="font-size:13px;margin:0 4px 12px">Valor de cada ingrediente = quantidade usada na ceia × valor unitário da lista de compras. Total ${money(c.total)}, dividido por ${S.people.length+EXTRAS.length}.${c.priced<c.rows.length?` Faltam preços em ${c.rows.length-c.priced} de ${c.rows.length}: o total só fica completo quando os preços forem preenchidos na lista.`:''}</p>
 ${dishes.map(d=>`<div class="cat" style="position:static;background:none"><span>${esc(d)}</span><span>${money(c.rows.filter(r=>r.dish===d).reduce((a,r)=>a+(r.val||0),0))}</span></div>
 <div class="form list">${c.rows.filter(r=>r.dish===d).map(r=>`<button data-act="ceiaing" data-id="${esc(r.k)}" style="border:0;background:none;width:100%;text-align:left;color:inherit;font:inherit"><span style="flex:1"><span style="display:block">${esc(r.name)}</span><span class="muted" style="display:block;font-size:13px">Usa ${esc(fmtNum(r.used))}${r.it?` de ${esc(fmtNum(r.it.units))} (${esc(r.it.qty||'')})`:''}</span></span><span class="num" style="font-size:15px">${r.val!=null?money(r.val):'<span class="muted">sem preço</span>'}</span></button>`).join('')}</div>`).join('')}
 <button class="btn sec2" data-act="ceiaing" data-id="">Adicionar ingrediente</button>`);onOk=null;onDel=null}
async function saveCeia(list){return save(()=>db.collection('config').doc('ceia').set({list}))}
function sheetCeiaIng(k){const list=ceiaList();const r=k?list.find(x=>x.k===k):null;const dishes=[...new Set(list.map(x=>x.dish).concat(['Risoto','Ancho','Pavê']))];
 const its=S.items.slice().sort((a,b)=>(a.catOrder||0)-(b.catOrder||0)||(a.order||0)-(b.order||0));
 openSheet(sheetHead(r?ceiaRow(r).name:'Novo ingrediente')+`<div class="form">
  <label><span>Prato</span><select id="cDish">${dishes.map(d=>`<option${(r?r.dish:'Risoto')===d?' selected':''}>${esc(d)}</option>`).join('')}</select></label>
  <label><span>Ingrediente</span><select id="cItem">${its.map(i=>`<option value="${esc(i.id)}"${r&&r.item===i.id?' selected':''}>${esc(i.name)}</option>`).join('')}<option value=""${r&&!r.item?' selected':''}>Outro, fora da lista</option></select></label>
  <label class="cOut"><span>Nome</span><input id="cName" value="${esc(r&&!r.item?r.name||'':'')}" placeholder="Ex.: sal grosso"></label>
  <label class="cOut"><span>Valor unitário</span><input id="cPrice" inputmode="decimal" value="${esc(r&&!r.item&&r.price!=null?fmtNum(r.price):'')}" placeholder="R$ 0,00"></label>
  <label><span>Usa na ceia</span><input id="cUsed" inputmode="decimal" value="${esc(r?fmtNum(r.used):'1')}" placeholder="1"></label></div>
 <p class="muted" style="font-size:13px;margin:0 4px 14px" id="cHint"></p>
 ${r?'<button class="btn danger" data-act="del">Tirar da ceia</button>':''}`);
 const upd=()=>{const id=$('#cItem').value;const it=S.items.find(i=>i.id===id);document.querySelectorAll('.cOut').forEach(e=>e.style.display=id?'none':'');
  $('#cHint').textContent=it?`Na lista: ${it.qty||''}, ${fmtNum(it.units)} unidade(s)${it.price!=null?`, ${money(it.price)} cada`:', ainda sem preço'}. Coloque quanto disso vai na ceia.`:'Ingrediente que não está na lista de compras: coloque o valor unitário e quantas unidades usa.'};
 $('#cItem').addEventListener('change',upd);upd();
 onOk=async()=>{const item=$('#cItem').value||null;const used=parseNum($('#cUsed').value);if(used==null){toast('Coloque quanto usa na ceia.');return}
  const n={k:r?r.k:'c'+Date.now().toString(36),dish:$('#cDish').value,item,used};
  if(!item){n.name=$('#cName').value.trim();n.price=parseNum($('#cPrice').value);if(!n.name){toast('Dá um nome ao ingrediente.');return}}
  const nl=r?list.map(x=>x.k===r.k?n:x):list.concat([n]);if(await saveCeia(nl))sheetCeia()};
 onDel=r?async()=>{if(await saveCeia(list.filter(x=>x.k!==r.k)))sheetCeia()}:null}
function sheetPagVal(k){const g=calcPag();const cur=g.beb;const t='Valor das bebidas';
 openSheet(sheetHead(t)+`<div class="form"><label><span>${t}</span><input id="fPag" inputmode="decimal" value="${esc(cur!=null?fmtNum(cur):'')}" placeholder="R$ 0,00"></label></div>
 <p class="muted" style="font-size:13px;margin:0 4px">${'Dividido entre Sofia Miranda, Sofia Esteves, Gabi e Joana.'} Esse valor sai do total da compra antes de dividir o resto por 8.</p>`);
 onOk=async()=>{const v=parseNum($('#fPag').value);if(await save(()=>db.collection('config').doc('pagamentos').set({[k]:v==null?null:Math.round(v*100)/100},{merge:true})))closeSheet()};onDel=null}
function sheetNota(){const c=calc();
 openSheet(sheetHead('Valor da nota')+`<div class="form"><label><span>Total da nota</span><input id="fTot" inputmode="decimal" value="${esc(c.nota!=null?fmtNum(c.nota):'')}" placeholder="R$ 0,00"></label></div>
 <p class="muted" style="font-size:13px;margin:0 4px">Com a nota preenchida, a divisão por pessoa usa o valor dela. Deixe vazio para voltar a usar a soma dos itens.</p>`);
 onOk=async()=>{const v=parseNum($('#fTot').value);if(await save(()=>db.collection('config').doc('compra').set({total:v==null?null:Math.round(v*100)/100})))closeSheet()};onDel=null}
function sheetProfile(){const p=P(me);if(!p)return;const n=myShifts().filter(x=>!(x.pair||[]).includes('todos')).length;const fin=myShifts().length>n;
 openSheet(`<div class="sh"><span></span><h3>Perfil</h3><button class="link" data-act="close" style="font-weight:600">OK</button></div>
 <div style="text-align:center;padding:8px 0 18px">${avatar(me,84)}<div style="font-size:24px;font-weight:700;margin-top:12px;letter-spacing:-.02em">${esc(p.name)}</div>
 <div class="muted" style="font-size:15px">${isAdm()?'Organização · pode editar':'Participante'} · ${n} ${n===1?'turno':'turnos'} de limpeza${fin?' + faxina final':''}</div></div>
 <div class="form list" style="margin-bottom:14px"><button data-act="logout" style="border:0;background:none;width:100%;color:var(--blue);font-size:17px;justify-content:center">Trocar de perfil</button></div>`);
 const a=$('#sheet .av');if(a)a.style.margin='0 auto'}
function doLogin(who){me=who;try{localStorage.setItem('vs.me',me)}catch(_){}tab='hoje';history.replaceState(null,'','#hoje');closeSheet();render();scrollTo(0,0)}
function askPin(who){
 const pins=(S.config.find(c=>c.id==='pin')||{});const has=typeof pins[who]==='string';
 openSheet(sheetHead(has?'Digite seu PIN':'Crie seu PIN','Entrar')+`<div class="form">
  <label><span>PIN</span><input id="fPin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4 dígitos"></label>
  ${has?'':'<label><span>Repetir PIN</span><input id="fPin2" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4 dígitos"></label>'}</div>
  <p class="muted" style="font-size:13px;margin:0 4px">${has?'Esse login é protegido.':'Escolha 4 números. Fica salvo neste celular: da próxima vez você já entra direto.'}</p>`);
 setTimeout(()=>{const f=$('#fPin');f&&f.focus()},50);
 onOk=async()=>{const v=$('#fPin').value.trim();if(!/^\d{4}$/.test(v)){toast('O PIN tem 4 números.');return}
  if(has){if(hashPin(v)===pins[who])doLogin(who);else{toast('PIN errado.');$('#fPin').value=''}return}
  if($('#fPin2').value.trim()!==v){toast('Os PINs não são iguais.');return}
  const ref=db.collection('config').doc('pin');
  if(await save(async()=>{const cur=await ref.get();if(cur.exists)await ref.update({[who]:hashPin(v)});else await ref.set({[who]:hashPin(v)})}))doLogin(who)};onDel=null}

function sheetPeople(){
 openSheet(sheetHead('Nomes da turma')+`<div class="form">${S.people.map(p=>`<label><span>${avatar(p.id)}</span><input data-pid="${esc(p.id)}" value="${esc(p.name)}" style="text-align:left"></label>`).join('')}</div>
 <p class="muted" style="font-size:13px;margin:0 4px">Mudar o nome aqui muda em todo o app: escala, compras e login.</p>`);
 onOk=async()=>{const ins=[...document.querySelectorAll('[data-pid]')];let ok=true;
  for(const i of ins){const p=P(i.dataset.pid);const v=i.value.trim();if(p&&v&&v!==p.name)ok=await save(()=>db.collection('people').doc(p.id).update({name:v}))&&ok}
  if(ok)closeSheet()};onDel=null}
let onDel=null;const pend=new Set();

/* events */
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-tab],[data-day],[data-shop],[data-act],[data-login],#meBtn');if(!t)return;
 if(t.dataset.tab){tab=t.dataset.tab;history.replaceState(null,'','#'+tab);render();scrollTo(0,0);return}
 if(t.dataset.day){selDay=t.dataset.day;render();return}
 if(t.dataset.shop){shopFilter=t.dataset.shop;render();return}
 if(t.dataset.login){const who=t.dataset.login;return askPin(who);doLogin(who);return}
 if(t.id==='meBtn'){if(P(me))sheetProfile();else render();return}
 if(t.dataset.act==='logout'){me=null;try{localStorage.clear();sessionStorage.clear()}catch(_){}closeSheet();render();scrollTo(0,0);return}
 const a=t.dataset.act,id=t.dataset.id;
 if(a==='close')return closeSheet();
 if(a==='ok'||a==='del'){const fn=a==='ok'?onOk:onDel;if(!fn||t.disabled)return;const all=[...$('#sheet').querySelectorAll('[data-act="ok"],[data-act="del"]')];
  all.forEach(b=>b.disabled=true);try{await fn()}finally{all.forEach(b=>{if(b.isConnected)b.disabled=false})}return}
 if(a==='buy'){const it=S.items.find(i=>i.id===id);if(!it||pend.has(id))return;const nb=!it.bought;
  const setB=async v=>{pend.add(id);it.bought=v;render();const ok=await save(()=>db.collection('items').doc(id).update({bought:v}));pend.delete(id);if(!ok){it.bought=!v;render()}return ok};
  await setB(nb);return}
 if(a==='item')return isAdm()&&sheetItem(id);
 if(a==='nota')return isAdm()&&sheetNota();
 if(a==='pagval')return isAdm()&&sheetPagVal(id);
 if(a==='ceia')return isAdm()&&sheetCeia();
 if(a==='ceiaing')return isAdm()&&sheetCeiaIng(id);
 if(a==='pago'){if(!isAdm()||pend.has('pg:'+id))return;const g=S.config.find(x=>x.id==='pagamentos');const v=!(g&&g.pago&&g.pago[id]);
  pend.add('pg:'+id);await save(()=>db.collection('config').doc('pagamentos').set({pago:{[id]:v}},{merge:true}));pend.delete('pg:'+id);return}
 if(a==='newitem')return isAdm()&&sheetItem(null);
 if(a==='meal')return sheetMeal(id);
 if(a==='editshift')return sheetShift(id);
 if(a==='people')return sheetPeople();
});
document.addEventListener('input',e=>{if(e.target.id==='shopQ'){shopQ=e.target.value;clearTimeout(window.__q);window.__q=setTimeout(render,120)}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)&&h!==tab){tab=h;render();scrollTo(0,0)}});

render();

/* data: Firebase Firestore */
const SEED={"menu/2026-12-30-1": {"day": "2026-12-30", "order": 1, "meal": "Café da manhã", "dish": "—", "dessert": ""}, "menu/2026-12-30-2": {"day": "2026-12-30", "order": 2, "meal": "Almoço", "dish": "— (chegada à tarde)", "dessert": ""}, "menu/2026-12-30-3": {"day": "2026-12-30", "order": 3, "meal": "Jantar", "dish": "Cachorro-quente", "dessert": "Mousse de maracujá e limão"}, "menu/2026-12-31-1": {"day": "2026-12-31", "order": 1, "meal": "Café da manhã", "dish": "Pão de queijo e misto (pão com presunto e muçarela)", "dessert": ""}, "menu/2026-12-31-2": {"day": "2026-12-31", "order": 2, "meal": "Almoço", "dish": "Strogonoff com arroz e batata palha", "dessert": "Torta gelada"}, "menu/2026-12-31-3": {"day": "2026-12-31", "order": 3, "meal": "Ceia da virada", "dish": "Risoto e Ancho", "dessert": "Pavê"}, "menu/2027-01-01-1": {"day": "2027-01-01", "order": 1, "meal": "Café da manhã", "dish": "Pão de queijo e misto (pão com presunto e muçarela)", "dessert": ""}, "menu/2027-01-01-2": {"day": "2027-01-01", "order": 2, "meal": "Almoço", "dish": "Lasanha", "dessert": "Palha italiana"}, "menu/2027-01-01-3": {"day": "2027-01-01", "order": 3, "meal": "Jantar", "dish": "Hambúrguer artesanal com batata frita", "dessert": ""}, "menu/2027-01-02-1": {"day": "2027-01-02", "order": 1, "meal": "Café da manhã", "dish": "Pão de queijo e misto (pão com presunto e muçarela)", "dessert": ""}, "menu/2027-01-02-2": {"day": "2027-01-02", "order": 2, "meal": "Almoço", "dish": "Arroz, bife, batata frita e farofa (a definir)", "dessert": ""}, "menu/2027-01-02-3": {"day": "2027-01-02", "order": 3, "meal": "Jantar", "dish": "— (volta pra casa)", "dessert": ""}, "shifts/2026-12-30-1": {"day": "2026-12-30", "order": 1, "when": "Depois do jantar", "after": "Jantar", "pair": ["ana", "guilherme"], "done": false}, "shifts/2026-12-31-1": {"day": "2026-12-31", "order": 1, "when": "Depois do café da manhã", "after": "Café da manhã", "pair": ["gabi", "joana"], "done": false}, "shifts/2026-12-31-2": {"day": "2026-12-31", "order": 2, "when": "Depois do almoço", "after": "Almoço", "pair": ["sofia-j", "joao-vitor"], "done": false}, "shifts/2026-12-31-3": {"day": "2026-12-31", "order": 3, "when": "Depois da ceia da virada", "after": "Ceia da virada", "pair": ["sofia-m", "marcelo"], "done": false}, "shifts/2027-01-01-1": {"day": "2027-01-01", "order": 1, "when": "Depois do café da manhã", "after": "Café da manhã", "pair": ["ana", "guilherme"], "done": false}, "shifts/2027-01-01-2": {"day": "2027-01-01", "order": 2, "when": "Depois do almoço", "after": "Almoço", "pair": ["gabi", "joana"], "done": false}, "shifts/2027-01-01-3": {"day": "2027-01-01", "order": 3, "when": "Depois do jantar", "after": "Jantar", "pair": ["sofia-j", "joao-vitor"], "done": false}, "shifts/2027-01-02-1": {"day": "2027-01-02", "order": 1, "when": "Depois do café da manhã", "after": "Café da manhã", "pair": ["sofia-m", "marcelo"], "done": false}, "shifts/2027-01-02-2": {"day": "2027-01-02", "order": 2, "when": "Depois do almoço + faxina final", "after": "Almoço", "pair": ["todos"], "done": false}, "items/carne-moida": {"cat": "Carnes", "catOrder": 1, "order": 1, "name": "Carne moída", "qty": "2,7 kg", "price": null, "units": 2.7, "bought": false}, "items/peito-de-frango": {"cat": "Carnes", "catOrder": 1, "order": 2, "name": "Peito de frango", "qty": "1,2 kg", "price": null, "units": 1.2, "bought": false}, "items/salsicha": {"cat": "Carnes", "catOrder": 1, "order": 3, "name": "Salsicha", "qty": "1 kg", "price": null, "units": 1, "bought": false}, "items/bacon": {"cat": "Carnes", "catOrder": 1, "order": 4, "name": "Bacon", "qty": "1 pacote", "price": null, "units": 1, "bought": false}, "items/ancho": {"cat": "Carnes", "catOrder": 1, "order": 5, "name": "Ancho", "qty": "3 peças", "price": null, "units": 3, "bought": false}, "items/mucarela": {"cat": "Frios e laticínios", "catOrder": 2, "order": 1, "name": "Muçarela", "qty": "2,2 kg", "price": null, "units": 2.2, "bought": false}, "items/presunto": {"cat": "Frios e laticínios", "catOrder": 2, "order": 2, "name": "Presunto", "qty": "1,5 kg", "price": null, "units": 1.5, "bought": false}, "items/cheddar-fatiado": {"cat": "Frios e laticínios", "catOrder": 2, "order": 3, "name": "Cheddar fatiado", "qty": "1 pacote", "price": null, "units": 1, "bought": false}, "items/queijo-parmesao": {"cat": "Frios e laticínios", "catOrder": 2, "order": 4, "name": "Queijo parmesão", "qty": "2 pacotes com 4", "price": null, "units": 2, "bought": false}, "items/manteiga": {"cat": "Frios e laticínios", "catOrder": 2, "order": 5, "name": "Manteiga", "qty": "1 kg", "price": null, "units": 1, "bought": false}, "items/leite-condensado": {"cat": "Frios e laticínios", "catOrder": 2, "order": 6, "name": "Leite condensado", "qty": "13 latas", "price": null, "units": 13, "bought": false}, "items/creme-de-leite-200-g": {"cat": "Frios e laticínios", "catOrder": 2, "order": 7, "name": "Creme de leite (200 g)", "qty": "17 caixinhas", "price": null, "units": 17, "bought": false}, "items/leite-caixa-1-l": {"cat": "Frios e laticínios", "catOrder": 2, "order": 8, "name": "Leite (caixa 1 L)", "qty": "3 caixas", "price": null, "units": 3, "bought": false}, "items/leite-em-po-ninho-400-g": {"cat": "Frios e laticínios", "catOrder": 2, "order": 9, "name": "Leite em pó (Ninho, 400 g)", "qty": "1 pacote", "price": null, "units": 1, "bought": false}, "items/ovos": {"cat": "Frios e laticínios", "catOrder": 2, "order": 10, "name": "Ovos", "qty": "1 dúzia", "price": null, "units": 1, "bought": false}, "items/pao-de-queijo-congelado": {"cat": "Padaria", "catOrder": 3, "order": 1, "name": "Pão de queijo congelado", "qty": "3 kg", "price": null, "units": 3, "bought": false}, "items/pao-de-forma": {"cat": "Padaria", "catOrder": 3, "order": 2, "name": "Pão de forma", "qty": "2 pacotes", "price": null, "units": 2, "bought": false}, "items/pao-de-cachorro-quente": {"cat": "Padaria", "catOrder": 3, "order": 3, "name": "Pão de cachorro-quente", "qty": "3 pacotes", "price": null, "units": 3, "bought": false}, "items/pao-de-hamburguer": {"cat": "Padaria", "catOrder": 3, "order": 4, "name": "Pão de hambúrguer", "qty": "12 unidades", "price": null, "units": 12, "bought": false}, "items/arroz": {"cat": "Mercearia", "catOrder": 4, "order": 1, "name": "Arroz", "qty": "1 kg", "price": null, "units": 1, "bought": false}, "items/arroz-arboreo-risoto": {"cat": "Mercearia", "catOrder": 4, "order": 2, "name": "Arroz arbóreo (risoto)", "qty": "1 kg", "price": null, "units": 1, "bought": false}, "items/massa-de-lasanha": {"cat": "Mercearia", "catOrder": 4, "order": 3, "name": "Massa de lasanha", "qty": "3 pacotes", "price": null, "units": 3, "bought": false}, "items/molho-de-tomate": {"cat": "Mercearia", "catOrder": 4, "order": 4, "name": "Molho de tomate", "qty": "7 sachês", "price": null, "units": 7, "bought": false}, "items/milho-verde": {"cat": "Mercearia", "catOrder": 4, "order": 5, "name": "Milho verde", "qty": "2 latas", "price": null, "units": 2, "bought": false}, "items/batata-palha": {"cat": "Mercearia", "catOrder": 4, "order": 6, "name": "Batata palha", "qty": "4 pacotes", "price": null, "units": 4, "bought": false}, "items/caldo-de-legumes": {"cat": "Mercearia", "catOrder": 4, "order": 7, "name": "Caldo de legumes", "qty": "1 caixa", "price": null, "units": 1, "bought": false}, "items/oleo-900-ml": {"cat": "Mercearia", "catOrder": 4, "order": 8, "name": "Óleo (900 ml)", "qty": "2 garrafas", "price": null, "units": 2, "bought": false}, "items/biscoito-maisena": {"cat": "Doces", "catOrder": 5, "order": 1, "name": "Biscoito maisena", "qty": "4 pacotes", "price": null, "units": 4, "bought": false}, "items/toddy-400-g": {"cat": "Doces", "catOrder": 5, "order": 2, "name": "Toddy (400 g)", "qty": "1 pote", "price": null, "units": 1, "bought": false}, "items/acucar": {"cat": "Doces", "catOrder": 5, "order": 3, "name": "Açúcar", "qty": "1 kg", "price": null, "units": 1, "bought": false}, "items/amido-de-milho": {"cat": "Doces", "catOrder": 5, "order": 4, "name": "Amido de milho", "qty": "1 caixa", "price": null, "units": 1, "bought": false}, "items/suco-de-maracuja-concentrado": {"cat": "Doces", "catOrder": 5, "order": 5, "name": "Suco de maracujá concentrado", "qty": "1 garrafa", "price": null, "units": 1, "bought": false}, "items/cebola": {"cat": "Hortifrúti", "catOrder": 6, "order": 1, "name": "Cebola", "qty": "7 unidades", "price": null, "units": 7, "bought": false}, "items/alho": {"cat": "Hortifrúti", "catOrder": 6, "order": 2, "name": "Alho", "qty": "2 cabeças", "price": null, "units": 2, "bought": false}, "items/limao": {"cat": "Hortifrúti", "catOrder": 6, "order": 3, "name": "Limão", "qty": "4 unidades", "price": null, "units": 4, "bought": false}, "items/batata": {"cat": "Hortifrúti", "catOrder": 6, "order": 4, "name": "Batata", "qty": "1,5 kg", "price": null, "units": 1.5, "bought": false}, "items/tomate": {"cat": "Hortifrúti", "catOrder": 6, "order": 5, "name": "Tomate", "qty": "0,5 kg", "price": null, "units": 0.5, "bought": false}, "items/alface": {"cat": "Hortifrúti", "catOrder": 6, "order": 6, "name": "Alface", "qty": "1 pé", "price": null, "units": 1, "bought": false}, "items/coca-cola-2-l": {"cat": "Bebidas e gelo", "catOrder": 7, "order": 1, "name": "Coca-Cola 2 L", "qty": "9 garrafas", "price": null, "units": 9, "bought": false}, "items/guarana-2-l": {"cat": "Bebidas e gelo", "catOrder": 7, "order": 2, "name": "Guaraná 2 L", "qty": "7 garrafas", "price": null, "units": 7, "bought": false}, "items/suco-de-uva": {"cat": "Bebidas e gelo", "catOrder": 7, "order": 3, "name": "Suco de uva", "qty": "5 L", "price": null, "units": 5, "bought": false}, "items/suco-de-laranja": {"cat": "Bebidas e gelo", "catOrder": 7, "order": 4, "name": "Suco de laranja", "qty": "5 L", "price": null, "units": 5, "bought": false}, "items/batata-frita": {"cat": "Lanches rápidos", "catOrder": 8, "order": 1, "name": "Batata frita", "qty": "1 pacote grande", "price": null, "units": 1, "bought": false}, "items/nugget": {"cat": "Lanches rápidos", "catOrder": 8, "order": 2, "name": "Nugget", "qty": "4 pacotes", "price": null, "units": 4, "bought": false}, "people/marcelo": {"name": "Marcelo", "order": 1, "color": "#c0912b"}, "people/sofia-m": {"name": "Sofia Miranda", "order": 2, "color": "#c0912b"}, "people/ana": {"name": "Ana", "order": 3, "color": "#5e5ce6"}, "people/guilherme": {"name": "Guilherme", "order": 4, "color": "#5e5ce6"}, "people/sofia-j": {"name": "Sofia Esteves", "order": 5, "color": "#ff375f"}, "people/joao-vitor": {"name": "João Vitor", "order": 6, "color": "#ff375f"}, "people/gabi": {"name": "Gabi", "order": 7, "color": "#30b0c7"}, "people/joana": {"name": "Joana", "order": 8, "color": "#34c759"}};
(async()=>{
 const msg=t=>{$('#view').innerHTML='<div class="card" style="margin-top:20px"><p class="empty">'+esc(t)+'</p></div>'};
 const CFG=window.FIREBASE_CONFIG||{};
 if(!CFG.projectId||/COLE/.test(CFG.projectId)){msg('Falta configurar o Firebase no arquivo config.js.');return}
 const timer=setTimeout(()=>{if(!S.loaded.size)msg('Sem conexão com o banco ainda. Confira a internet e tente de novo.')},10000);
 let F;
 try{
  const appM=await import('./vendor/firebase-app.js');
  F=await import('./vendor/firebase-firestore.js');
  const app=appM.initializeApp(CFG);
  let fdb;try{fdb=F.initializeFirestore(app,{localCache:F.persistentLocalCache()})}catch(e){fdb=F.getFirestore(app)}
  const wrap=g=>({id:g.id,exists:g.exists(),data:()=>g.data(),metadata:{fromCache:g.metadata.fromCache}});
  db={collection:name=>({
   onSnapshot:(cb,err)=>F.onSnapshot(F.collection(fdb,name),{includeMetadataChanges:true},snap=>cb({docs:snap.docs.map(wrap),metadata:{fromCache:snap.metadata.fromCache}}),err),
   doc:id=>{const r=F.doc(fdb,name,id);return{get:async()=>wrap(await F.getDoc(r)),set:(d,o)=>o?F.setDoc(r,d,o):F.setDoc(r,d),update:d=>F.updateDoc(r,d),delete:()=>F.deleteDoc(r)}},
   add:d=>F.addDoc(F.collection(fdb,name),d)})};
  window.__seed=async()=>{const b=F.writeBatch(fdb);for(const[p,d]of Object.entries(SEED)){const[c,i]=p.split('/');b.set(F.doc(fdb,c,i),d)}await b.commit()};
 }catch(e){clearTimeout(timer);msg('Não consegui carregar o Firebase. Confira a internet.');return}
 let seeded=false;
 const sub=(name,map)=>db.collection(name).onSnapshot(snap=>{
  S[name]=snap.docs.map(d=>({id:d.id,...d.data()}));if(map)S[name].sort(map);
  if(!snap.metadata.fromCache){S.loaded.add(name);clearTimeout(timer);
   if(name==='people'&&snap.docs.length===0&&!seeded){seeded=true;window.__seed().catch(()=>toast('Não consegui criar os dados iniciais. Confira as regras do Firestore.'))}}
  render()},err=>{clearTimeout(timer);toast(err&&err.code==='permission-denied'?'Sem permissão no banco. Confira as regras do Firestore.':'Erro ao carregar '+name)});
 sub('people',(a,b)=>(a.order||0)-(b.order||0));
 sub('items');sub('menu');sub('shifts');sub('config');
})();
addEventListener('offline',()=>toast('Sem internet. O app mostra os últimos dados salvos.'));
addEventListener('online',()=>toast('Internet de volta.'));
if('serviceWorker' in navigator){
 // Quando sai uma versão nova, o celular troca sozinho e recarrega uma vez.
 const had=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!reloaded){reloaded=true;location.reload()}});
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})});
}
}
