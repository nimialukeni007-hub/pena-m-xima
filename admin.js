/* Painel de administração. A proteção real são as regras da base de dados (regras-firebase.json):
   esconder botões no cliente não protege nada. */
const $=s=>document.querySelector(s);
async function panelInit(){$('#lg').hidden=true;$('#rt').hidden=false;$('#ad').hidden=false;$('#st').hidden=false;$('#gf').hidden=false;gfLoad(true);setInterval(()=>gfLoad(true),20000);$('#nt').hidden=false;$('#ml').hidden=false;mlInit0();alertInit();loadAds();loadStats();setInterval(loadStats,30000);try{const r=await DB.get('config/usdRate');if(r)$('#rate').value=r}catch(e){}load();fpCard()}
$('#in').onclick=async()=>{try{if(!AUTH.live())throw Error('Falta a chave Firebase em config.js.');const u=await AUTH.login($('#e').value,$('#p').value);if((u.email||'').toLowerCase()!==CFG.admin.toLowerCase())throw Error('Esta conta não é de administrador.');await panelInit()}catch(e){$('#m').textContent=e.message}};
/* impressão digital do dispositivo (WebAuthn): bloqueia a abertura do painel neste telemóvel */
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),unb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const fpOk=()=>!!(window.PublicKeyCredential&&navigator.credentials);
const fpId=()=>{try{return localStorage.getItem('adm_fp')}catch(e){return null}};
async function fpAsk(){const id=fpId();await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:unb64(id)}],userVerification:'required',timeout:60000}})}
async function fpReg(){const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Pena Máxima Admin'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'admin',displayName:'Admin'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});localStorage.setItem('adm_fp',b64(c.rawId))}
function fpCard(){if(!fpOk())return;let d=$('#fpC');if(!d){d=document.createElement('div');d.id='fpC';d.className='c';$('#rt').before(d)}
  const on=!!fpId(),p=dom('p',{class:'s'},on?'Ativa neste telemóvel. O painel só abre depois de confirmares a tua impressão digital ou o bloqueio do telemóvel.':'Ativa para abrir o painel com a tua impressão digital, sem escrever a senha.'),b=dom('button',null,on?'Desativar':'Ativar impressão digital');
  b.addEventListener('click',async()=>{try{if(on){localStorage.removeItem('adm_fp')}else{await fpReg()}fpCard()}catch(e){p.textContent='Não foi possível: '+(e.message||e.name)}});fill(d,dom('b',null,'Impressão digital'),p,b)}
(function(){if(!fpOk()||!fpId())return;
  const L=document.createElement('div');L.style.cssText='position:fixed;inset:0;z-index:99;background:#0b1620;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center';
  L.append(dom('h1',{style:'margin:0'},'Admin bloqueado'),dom('p',{class:'s',id:'fpM'},'Confirma a tua impressão digital para abrir.'),dom('button',{id:'fpB',style:'min-height:52px;padding:0 22px'},'Abrir com impressão digital'),dom('button',{id:'fpP',style:'background:#4a5c6a;color:#fff'},'Entrar com senha'));document.body.appendChild(L);
  const go=async()=>{try{await fpAsk();AUTH.restore();const u=AUTH.user;if(u&&(u.email||'').toLowerCase()===CFG.admin.toLowerCase()&&AUTH.live()){L.remove();await panelInit()}else{L.remove();$('#m').textContent='Sessão expirada. Entra com a senha.'}}catch(e){$('#fpM').textContent='Não confirmado. Tenta de novo.'}};
  $('#fpB').onclick=go;$('#fpP').onclick=()=>L.remove();setTimeout(go,400)})();
$('#rs').onclick=async()=>{try{const n=Number($('#rate').value);if(!(n>100&&n<5000))throw Error('Valor inválido');await DB.patch('config',{usdRate:n});$('#rm').textContent='Guardado: 1 $ = '+n+' Kz'}catch(e){$('#rm').textContent=e.message}};
function adRow(x){x=x||{};const inp=(c,ph,v)=>dom('input',{class:c,placeholder:ph,style:'width:100%;box-sizing:border-box',value:v||''}),rm=dom('button',{class:'ax',style:'background:#4a5c6a;color:#fff'},'Remover');
  const d=dom('div',{class:'c'},inp('at','Texto do anúncio',x.t),inp('au','Link (https://...)',x.u),inp('ac','Texto do botão (ex: Ver site)',x.c),rm);rm.addEventListener('click',()=>d.remove());$('#adl').appendChild(d)}
async function keys(p){try{const t=await AUTH.token();const r=await fetch(CFG.dbUrl+'/'+p+'.json?shallow=true&auth='+t);const o=r.ok?await r.json():null;return o?Object.keys(o):[]}catch(e){return[]}}
async function loadStats(){try{const o=await DB.get('presence')||{},n=Date.now(),d0=new Date();d0.setHours(0,0,0,0);const t0=d0.getTime(),L=Object.values(o).filter(x=>x&&x.t);
  const on=L.filter(x=>n-x.t<150000),td=L.filter(x=>x.t>=t0),n1=L.filter(x=>x.c>=t0),n7=L.filter(x=>x.c>=n-7*864e5);
  const all=new Set(Object.keys(o));for(const p of ['profiles','rank'])(await keys(p)).forEach(k=>all.add(k));
  try{const rq=await DB.get('requests')||{};Object.values(rq).forEach(v=>v&&v.uid&&all.add(v.uid))}catch(e){}
  const cell=(v,l)=>dom('div',{style:'background:#11212d;border-radius:12px;padding:10px'},dom('div',{style:'font-size:26px;font-weight:700'},v),dom('div',{class:'s'},l));
  fill($('#stG'),cell(on.length,'Online agora'),cell(td.length,'Entraram hoje'),cell(n1.length,'Contas novas hoje'),cell(n7.length,'Contas novas (7 dias)'),cell(all.size,'Total de jogadores (inclui antigos)'));
  $('#stL').textContent=(on.length?'Online: '+on.map(x=>String(x.n||'?')).join(', '):'Ninguém online neste momento.')+' | Contas antigas que ainda não abriram esta versão só entram na contagem quando abrirem o jogo. O total exato está no Firebase, Authentication, Users.'}catch(e){$('#stL').textContent='Não foi possível ler as estatísticas ('+e.message+')'}}
$('#stR').onclick=loadStats;
async function loadAds(){try{const c=await DB.get('config')||{};const L=c.ads?Object.values(c.ads):[];$('#adl').textContent='';L.forEach(adRow);if(!L.length)adRow()}catch(e){}}
$('#adsA').onclick=()=>adRow();
$('#adsS').onclick=async()=>{try{const L=[...document.querySelectorAll('#adl .c')].map(d=>({t:d.querySelector('.at').value.trim(),u:d.querySelector('.au').value.trim(),c:d.querySelector('.ac').value.trim()||'Ver'})).filter(x=>x.t);if(L.some(x=>x.u&&!safeUrl(x.u)))throw Error('Os links têm de começar por https://');await DB.set('config/ads',L);$('#adsM').textContent='Guardado ('+L.length+' anúncios)'}catch(e){$('#adsM').textContent=e.message}};
$('#ppS').onclick=async()=>{try{const p=Number($('#pp').value),d=Number($('#pd').value);if(!(p>0&&p<=90&&d>0&&d<=60))throw Error('Desconto 1-90 % e dias 1-60');await DB.set('config/promo',{pct:p,until:Date.now()+d*864e5,label:$('#pl').value.slice(0,40)});$('#ppM').textContent='Promoção ativa por '+d+' dias'}catch(e){$('#ppM').textContent=e.message}};
$('#ppX').onclick=async()=>{try{await DB.set('config/promo',null);$('#ppM').textContent='Promoção terminada'}catch(e){$('#ppM').textContent=e.message}};
/* catálogo do lado do admin: o pedido do jogador só serve para dizer QUAL item; nome e preço vêm daqui.
   [nome, preço em $]. O Modo World tem preço fixo em Kz (config.js). Atualiza se mudares a loja. */
const CATALOG={world:['Modo World (online)',0],passe:['Passe Premium',4],coin_s:['+600 Kz no jogo',1],coin_m:['+1500 Kz no jogo',2],coin_l:['+4000 Kz no jogo',4],
  gift_c1:['Gift card: 600 Kz no jogo',1],gift_c2:['Gift card: 1500 Kz no jogo',2],gift_c3:['Gift card: 4000 Kz no jogo',4],gift_p:['Gift card: Passe Premium 30 dias',4],
  pack_ouro:['Pack Ouro',3],pack_neon:['Pack Neon',2],pack_preto:['Pack Preto',1],hair_tranca:['Cabelo: Tranças',1],hair_coque:['Cabelo: Coque',1],
  acc_oculos:['Óculos escuros',1],acc_bone:['Boné',1],acc_corrente:['Corrente de ouro',1]};
const known=item=>typeof item==='string'&&Object.prototype.hasOwnProperty.call(CATALOG,item);
function price(item){if(item==='world')return CFG.prices.world+' Kz';const u=CATALOG[item][1],rate=Number($('#rate').value)||CFG.usdRate;return u+' $ (≈ '+Math.round(u*rate/10)*10+' Kz)'}
/* leituras */
const readRequests=async()=>Object.entries(await DB.get('requests')||{}).filter(([k,v])=>v&&v.status==='pending');
const readRequest=k=>DB.get('requests/'+k);
/* escritas */
const writeStatus=(k,status)=>DB.patch('requests/'+k,{status});
async function stillPending(k){const cur=await readRequest(k);if(!cur||cur.status!=='pending')throw Error('Este pedido já foi tratado (talvez noutro aparelho).');return cur}
const fail=e=>{$('#gfM').style.color='#ff9c9c';$('#gfM').textContent='Erro: '+e.message};
async function load(){const a=(await readRequests()).sort((x,y)=>y[1].ts-x[1].ts);const L=$('#ls');L.textContent='';if(!a.length)L.textContent='Sem pedidos pendentes.';
for(const[k,v]of a){const ok=dom('button',null,'Aprovar (confirmei o pagamento)'),no=dom('button',{style:'margin-left:8px;background:#4a5c6a;color:#fff'},'Recusar');
const head=known(v.item)?CATALOG[v.item][0]+' - preço da loja: '+price(v.item)+' (sem promoção)':'ITEM DESCONHECIDO: '+String(v.item).slice(0,40)+' - recusa este pedido';
const d=dom('div',{class:'c'},dom('b',null,head),dom('div',{class:'s'},'Declarado pelo jogador: '+(Number(v.usd)?Number(v.usd)+' $ = ':'')+(Number(v.amount)||'?')+' Kz'),
  dom('div',{class:'s'},String(v.email)+' | '+String(v.method)+' | ref '+String(v.ref)+' | '+new Date(v.ts).toLocaleString('pt-PT')),ok,no);
if(!known(v.item))ok.disabled=true;
ok.addEventListener('click',async()=>{ok.disabled=no.disabled=true;try{const cur=await stillPending(k);await approveReq(k,cur);await writeStatus(k,'approved');await load()}catch(e){fail(e);ok.disabled=no.disabled=false}});
no.addEventListener('click',async()=>{ok.disabled=no.disabled=true;try{await stillPending(k);await writeStatus(k,'rejected');await load()}catch(e){fail(e);ok.disabled=no.disabled=false}});
L.appendChild(d)}}

const GT={A:['600 Kz no jogo',600,'c'],B:['1500 Kz no jogo',1500,'c'],C:['4000 Kz no jogo',4000,'c'],P:['Passe Premium 30 dias',30,'p']},GK={gift_c1:'A',gift_c2:'B',gift_c3:'C',gift_p:'P'};
let GCUR={},gfBusy=false;
function genCode(t){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=[...crypto.getRandomValues(new Uint8Array(11))].map(x=>a[x%a.length]);return 'PM-'+t+r.slice(0,3).join('')+'-'+r.slice(3,7).join('')+'-'+r.slice(7,11).join('')}
async function gfNew(t){const code=genCode(t);await DB.set('giftcards/'+code,{k:GT[t][2],v:GT[t][1],ts:Date.now()});GCUR[code]={k:GT[t][2],v:GT[t][1]};return code}
async function gfLoad(top){if(gfBusy)return;gfBusy=true;try{GCUR=await DB.get('giftcards')||{};
  if(top){const n=Math.max(1,Math.min(30,Number($('#gfN').value)||5));for(const t in GT){let c=Object.entries(GCUR).filter(([k,v])=>k[3]===t&&!v.sold).length;while(c<n){await gfNew(t);c++}}}
  let used=0;try{used=Object.keys(await DB.get('giftclaim')||{}).length}catch(e){}
  gfDraw(used)}catch(e){$('#gfM').textContent='Erro: '+e.message}gfBusy=false}
function gfDraw(used){const L=$('#gfL');fill(L,dom('p',{class:'s'},'Códigos já resgatados: '+used));
  for(const t in GT){const h=document.createElement('b');h.textContent=GT[t][0];h.style.display='block';h.style.marginTop='10px';L.appendChild(h);
    Object.entries(GCUR).filter(([k,x])=>k[3]===t&&!x.name).sort((a,b)=>(a[1].sold?1:0)-(b[1].sold?1:0)).forEach(([code,v])=>{const d=document.createElement('div');d.className='s';d.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #253745;padding:6px 0';
      const sp=document.createElement('span');sp.style.cssText='font-family:monospace;color:#fff;font-size:15px';sp.textContent=code;const st=document.createElement('span');st.textContent=v.sold?'vendido a '+String(v.sold.to||'?'):'em stock';st.style.color=v.sold?'#ffcf8a':'#9fe3a0';
      const cp=document.createElement('button');cp.textContent='Copiar';cp.style.padding='6px 10px';cp.onclick=async()=>{try{await navigator.clipboard.writeText(code);cp.textContent='Copiado'}catch(e){prompt('Copia:',code)}};
      const wa=document.createElement('a');wa.textContent='WhatsApp';wa.target='_blank';wa.rel='noopener';wa.style.cssText='color:#ffcf8a;padding:6px';wa.href='https://wa.me/?text='+encodeURIComponent('O teu gift card Pena Máxima: '+code+'\nMenu > Gift card > escreve o código. Só pode ser usado uma vez.');
      d.append(sp,st,cp,wa);if(v.sold&&v.sold.to){const rm=document.createElement('button');rm.textContent='Reenviar email';rm.style.padding='6px 10px';rm.onclick=async()=>{rm.textContent='…';rm.textContent=(await sendMail(v.sold.to,v.name||GT[code[3]]&&GT[code[3]][0]||'Gift card',code)).slice(0,40)};d.append(rm)}L.appendChild(d)})}
  const pr=Object.entries(GCUR).filter(([k,x])=>x.name);if(pr.length){const h=document.createElement('b');h.textContent='Gift cards de produtos (criados nas compras)';h.style.cssText='display:block;margin-top:14px';L.appendChild(h);
    pr.forEach(([code,v])=>{const d=document.createElement('div');d.className='s';d.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #253745;padding:6px 0';
      const sp=document.createElement('span');sp.style.cssText='font-family:monospace;color:#fff;font-size:15px';sp.textContent=code;const st=document.createElement('span');st.style.color='#ffcf8a';st.textContent=v.name+' - '+String(v.sold&&v.sold.to||'');
      const cp=document.createElement('button');cp.textContent='Copiar';cp.style.padding='6px 10px';cp.onclick=async()=>{try{await navigator.clipboard.writeText(code);cp.textContent='Copiado'}catch(e){}};
      const rm=document.createElement('button');rm.textContent='Reenviar email';rm.style.padding='6px 10px';rm.onclick=async()=>{rm.textContent='…';rm.textContent=(await sendMail(v.sold.to,v.name,code)).slice(0,40)};
      d.append(sp,st,cp,rm);L.appendChild(d)})}
}
async function gfSell(v){const t=GK[v.item];if(!t)throw Error('Tipo de gift card desconhecido');await gfLoad(false);
  let code=Object.entries(GCUR).find(([k,x])=>k[3]===t&&!x.sold);code=code?code[0]:await gfNew(t);
  await DB.patch('giftcards/'+code,{sold:{to:v.email,ts:Date.now()}});GCUR[code].sold={to:v.email};
  const m=$('#gfM');m.style.color='#9fe3a0';m.textContent='Código para '+v.email+': '+code+'. A enviar email…';const res=await sendMail(v.email,GT[t][0],code);m.textContent='Código para '+v.email+': '+code+'. '+res;
  await gfLoad(true)}
$('#gfR').onclick=()=>gfLoad(true);

/* alertas de novas compras (funciona com esta página aberta) */
let seen=null,flash=0;
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();[880,1175,880].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.15;o.connect(g);g.connect(a.destination);o.start(a.currentTime+i*.22);o.stop(a.currentTime+i*.22+.18)});if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}}
function alertInit(){ntShow();
  const b=document.createElement('div');b.id='ab';b.style.cssText='position:fixed;left:10px;right:10px;top:10px;z-index:9;background:#2f9e5b;color:#fff;padding:14px;border-radius:12px;font-weight:700;display:none';b.onclick=()=>{b.style.display='none'};document.body.appendChild(b);
  poll();setInterval(poll,12000)}
async function poll(){try{const r=await DB.get('requests')||{};const P=Object.entries(r).filter(([k,v])=>v&&v.status==='pending');
  const ids=P.map(x=>x[0]);if(seen===null){seen=new Set(ids)}else{const nw=P.filter(([k])=>!seen.has(k));
    if(nw.length){nw.forEach(([k])=>seen.add(k));const t=nw.map(([k,v])=>(known(v.item)?CATALOG[v.item][0]+' - '+price(v.item):'item desconhecido')+' - '+String(v.email||'')).join(' | ');
      beep();const b=$('#ab');b.textContent='Nova compra: '+t;b.style.display='block';notify('Pena Máxima: nova compra',t);load()}}
  document.title=(P.length?'('+P.length+') ':'')+'Pena Máxima - Admin'}catch(e){}}

function ntShow(){const e=$('#ntS');if(!window.Notification){e.textContent='Este navegador não suporta notificações. Os avisos de som e vibração continuam a funcionar.';return}
  const p=Notification.permission;e.textContent=p==='granted'?'Notificações ativas. Mantém esta página aberta (pode ficar em segundo plano).':p==='denied'?'Bloqueadas. Nas definições do site no navegador, muda Notificações para Permitir e recarrega.':'Toca em Ativar notificações e escolhe Permitir.'}
async function notify(title,body){try{if(!window.Notification||Notification.permission!=='granted')return;
  if('serviceWorker' in navigator){const r=await navigator.serviceWorker.register('adm-sw.js');await navigator.serviceWorker.ready;await r.showNotification(title,{body,icon:'icon.svg',vibrate:[200,100,200],tag:'pm-compra',renotify:true});return}
  new Notification(title,{body})}catch(e){try{new Notification(title,{body})}catch(x){}}}
$('#ntB').onclick=async()=>{try{const p=await Notification.requestPermission();ntShow();if(p==='granted')notify('Notificações ativas','Vais receber aqui os avisos de compra.')}catch(e){$('#ntS').textContent='Não foi possível pedir permissão neste navegador.'}};
$('#ntT').onclick=()=>{beep();notify('Teste','Se vês isto, as notificações funcionam.')};

/* gift card por produto + email automático */
const COINV={coin_s:600,coin_m:1500,coin_l:4000};
function mlCfg(){try{return JSON.parse(localStorage.getItem('adm_mail')||'null')}catch(e){return null}}
async function mlInit0(){let c=mlCfg();try{const d=await DB.get('adminconf/email');if(d&&d.s&&d.t&&d.k){if(!c||!c.s){localStorage.setItem('adm_mail',JSON.stringify(d))}}else if(c&&c.s){await DB.set('adminconf/email',c)}}catch(e){}mlInit()}
function mlInit(){const c=mlCfg()||{};$('#mlS').value=c.s||'';$('#mlT').value=c.t||'';$('#mlK').value=c.k||'';$('#mlM').textContent=c.s?'Configurado.':'Ainda sem configuração. Sem isto o código só aparece aqui e tens de o enviar à mão.'}
$('#mlG').onclick=async()=>{const c={s:$('#mlS').value.trim(),t:$('#mlT').value.trim(),k:$('#mlK').value.trim()};localStorage.setItem('adm_mail',JSON.stringify(c));try{await DB.set('adminconf/email',c);$('#mlM').textContent='Guardado neste telemóvel e na tua conta admin.'}catch(e){$('#mlM').textContent='Guardado neste telemóvel. Falhou guardar na conta: '+e.message}};
$('#mlX').onclick=async()=>{$('#mlM').textContent='A enviar…';try{$('#mlM').textContent=await sendMail(CFG.admin,'Produto de teste','PM-TEST-0000-0000')}catch(e){$('#mlM').textContent=e.message}};
async function sendMail(to,product,code){const c=mlCfg();if(!c||!c.s||!c.t||!c.k)return 'Email não configurado: envia o código à mão.';
  try{const r=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:c.s,template_id:c.t,user_id:c.k,template_params:{to_email:to,product,code,game_url:'https://nimialukeni007-hub.github.io/pena-m-xima/'}})});
    return r.ok?'Email enviado para '+to:'Falha no email: '+(await r.text()).slice(0,100)}catch(e){return 'Falha no email: '+e.message}}
function genAny(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>a[x%a.length]);return 'PM-'+r.slice(0,4).join('')+'-'+r.slice(4,8).join('')+'-'+r.slice(8).join('')}
async function approveReq(k,v){
  if(!known(v.item))throw Error('Item desconhecido: pedido não aprovado.');
  if(/^gift_/.test(v.item)){await gfSell(v);return}
  let card;if(v.item==='passe')card={k:'p',v:30};else if(COINV[v.item])card={k:'c',v:COINV[v.item]};else card={k:'i',v:v.item};
  const name=CATALOG[v.item][0];card.name=name;card.ts=Date.now();card.sold={to:v.email,ts:Date.now()};
  const code=genAny();await DB.set('giftcards/'+code,card);
  const m=$('#gfM');m.style.color='#9fe3a0';m.textContent='Gift card "'+name+'" criado: '+code+' ... a enviar email';
  const res=await sendMail(v.email,name,code);m.textContent='Gift card "'+name+'": '+code+'. '+res;
  await gfLoad(true)}
