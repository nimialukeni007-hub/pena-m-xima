/* Contas: Firebase Auth (REST) quando há chave de API; modo local de teste quando não há. Senhas nunca guardadas em texto. */
const FB='https://identitytoolkit.googleapis.com/v1/',TK='https://securetoken.googleapis.com/v1/token';
const SESS='pm_sess',SESS_MAX=30*864e5; /* sessão expira após 30 dias sem uso */
/* erros em que a sessão deixou mesmo de ser válida (falhas de rede ou do servidor não terminam a sessão) */
const SESS_MORTA=/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|MISSING_REFRESH_TOKEN|INVALID_GRANT/;
const semRede=()=>Error('Sem ligação. Verifica a internet e tenta de novo.');
const credErr=m=>Object.assign(Error(m),{cred:true});
const jwt=t=>{try{const p=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(p+'==='.slice((p.length+3)%4)))))}catch(e){return null}};
const AUTH={user:null,live:()=>!!CFG.apiKey,
err(c){const m={EMAIL_EXISTS:'Este email já tem conta.',INVALID_LOGIN_CREDENTIALS:'Email ou senha incorretos.',EMAIL_NOT_FOUND:'Email ou senha incorretos.',INVALID_PASSWORD:'Senha incorreta.',WEAK_PASSWORD:'Senha demasiado fraca.',TOO_MANY_ATTEMPTS_TRY_LATER:'Demasiadas tentativas. Espera uns minutos.',INVALID_EMAIL:'Email inválido.',USER_DISABLED:'Conta desativada.'};const k=Object.keys(m).find(x=>String(c).includes(x));return m[k]||'Não foi possível concluir. Tenta outra vez.'},
async call(ep,body){let r,j;try{r=await fetch(FB+ep+'?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});j=await r.json()}catch(e){throw semRede()}
if(!r.ok){const c=String(j.error&&j.error.message);const e=Error(AUTH.err(c));e.cred=/INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND|INVALID_PASSWORD/.test(c);throw e}return j},
lock(){try{const t=JSON.parse(localStorage.getItem('pm_lock')||'{}');return{n:+t.n||0,u:+t.u||0}}catch(e){return{n:0,u:0}}},
/* travão de conveniência; o limite real de tentativas é o do Firebase */
async guard(fn){const l=AUTH.lock();if(l.u>Date.now())throw Error('Conta bloqueada por 60 s após várias tentativas falhadas.');try{const r=await fn();localStorage.setItem('pm_lock','{"n":0,"u":0}');return r}catch(e){if(e.cred){l.n++;if(l.n>=5){l.u=Date.now()+60000;l.n=0}localStorage.setItem('pm_lock',JSON.stringify(l))}throw e}},
/* só o necessário vai para o localStorage: o token de acesso (id) fica apenas em memória */
save(){const u=AUTH.user;if(!u)return;try{localStorage.setItem(SESS,JSON.stringify(u.local?{uid:u.uid,email:u.email,name:u.name,local:1,at:Date.now()}:{uid:u.uid,email:u.email,name:u.name,rt:u.rt,at:Date.now()}))}catch(e){}},
set(j,extra){AUTH.user=Object.assign({uid:j.localId,email:j.email,name:j.displayName||(j.email||'').split('@')[0],id:j.idToken,rt:j.refreshToken,exp:Date.now()+(+j.expiresIn||3600)*1000},extra||{});AUTH.save();return AUTH.user},
async token(){const u=AUTH.user;if(!u||!AUTH.live()||u.local)return null;
  if(u.id&&Date.now()<=u.exp-60000)return u.id;
  if(!AUTH._rf)AUTH._rf=AUTH.refresh(u).finally(()=>{AUTH._rf=null}); /* um só pedido de renovação de cada vez */
  return AUTH._rf},
async refresh(u){let r,j;try{r=await fetch(TK+'?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(u.rt)});j=await r.json()}catch(e){throw semRede()}
  if(AUTH.user!==u)throw Error('Sessão terminada.');
  if(!r.ok){if(SESS_MORTA.test(String(j.error&&j.error.message))){AUTH.logout();throw Error('Sessão expirada.')}throw Error('Não foi possível renovar a sessão. Tenta de novo.')}
  u.id=j.id_token;u.rt=j.refresh_token;u.exp=Date.now()+(+j.expires_in||3600)*1000;
  const c=jwt(u.id);if(c&&c.user_id){u.uid=c.user_id;if(c.email)u.email=c.email} /* o token manda, não o que estava guardado */
  AUTH.save();return u.id},
restore(){try{const s=JSON.parse(localStorage.getItem(SESS)||'null');if(!s)return AUTH.user;
  const str=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n;
  const ok=str(s.uid,128)&&/^[A-Za-z0-9_+\/=-]+$/.test(s.uid)&&str(s.email,254)&&s.email.includes('@')&&!(s.at&&Date.now()-s.at>SESS_MAX)&&(s.local?!AUTH.live()&&!!AUTH.users()[s.email]:AUTH.live()&&str(s.rt,4096));
  if(!ok){localStorage.removeItem(SESS);return AUTH.user}
  const u={uid:s.uid,email:s.email,name:String(s.name||s.email.split('@')[0]).slice(0,60),exp:0};
  if(s.local)u.local=1;else{u.id='';u.rt=s.rt}
  AUTH.user=u;AUTH.save() /* regrava sem o token antigo */
  }catch(e){try{localStorage.removeItem(SESS)}catch(x){}}return AUTH.user},
/* PBKDF2 para o modo local */
async hash(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:150000},k,256);return btoa(String.fromCharCode(...new Uint8Array(b)))},
users(){return JSON.parse(localStorage.getItem('pm_users')||'{}')},
strong(p){return p.length>=8&&/[A-Za-z]/.test(p)&&/\d/.test(p)},
async register(email,pw){email=email.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(email))throw Error('Email inválido.');if(!AUTH.strong(pw))throw Error('Usa 8 ou mais caracteres, com letras e números.');
if(AUTH.live()){const j=await AUTH.call('accounts:signUp',{email,password:pw,returnSecureToken:true});try{await AUTH.call('accounts:sendOobCode',{requestType:'VERIFY_EMAIL',idToken:j.idToken})}catch(e){}return AUTH.set(j)}
const us=AUTH.users();if(us[email])throw Error('Este email já tem conta.');const salt=crypto.getRandomValues(new Uint8Array(16));us[email]={s:btoa(String.fromCharCode(...salt)),h:await AUTH.hash(pw,salt)};localStorage.setItem('pm_users',JSON.stringify(us));return AUTH.set({localId:'L'+btoa(email).slice(0,12),email,idToken:'',refreshToken:''},{local:1})},
login(email,pw){email=email.trim().toLowerCase();return AUTH.guard(async()=>{if(AUTH.live()){const j=await AUTH.call('accounts:signInWithPassword',{email,password:pw,returnSecureToken:true});return AUTH.set(j)}
const u=AUTH.users()[email];if(!u)throw credErr('Não existe conta com este email.');const salt=Uint8Array.from(atob(u.s),c=>c.charCodeAt(0));if(await AUTH.hash(pw,salt)!==u.h)throw credErr('Email ou senha incorretos.');return AUTH.set({localId:'L'+btoa(email).slice(0,12),email,idToken:'',refreshToken:''},{local:1})})},
async reset(email){email=email.trim().toLowerCase();if(!AUTH.live())throw Error('A recuperação por email precisa da chave Firebase. Está desativada no modo de teste.');try{await AUTH.call('accounts:sendOobCode',{requestType:'PASSWORD_RESET',email})}catch(e){if(!/incorretos/.test(e.message))throw e}return true},
/* Entrar com Google: Google Identity Services devolve um id_token que o Firebase troca por sessão */
google(){return new Promise((res,rej)=>{if(!AUTH.live()||!CFG.googleClientId)return rej(Error('O login Google precisa da chave Firebase e do ID de cliente Google (ver instruções).'));
const fin=async(tok)=>{try{const j=await AUTH.call('accounts:signInWithIdp',{postBody:'access_token='+encodeURIComponent(tok)+'&providerId=google.com',requestUri:location.origin,returnIdpSignal:true,returnSecureToken:true});res(AUTH.set(j))}catch(e){rej(e)}};
const go=()=>{try{const tc=google.accounts.oauth2.initTokenClient({client_id:CFG.googleClientId,scope:'openid email profile',callback:r=>{if(r&&r.access_token)fin(r.access_token);else rej(Error(r&&r.error==='access_denied'?'Cancelaste o login com Google.':'O Google não concluiu o login. Tenta outra vez.'))},error_callback:e=>rej(Error(e&&e.type==='popup_closed'?'Fechaste a janela do Google.':'O Google bloqueou a janela. Ativa pop-ups para este site e tenta outra vez.'))});tc.requestAccessToken({prompt:'select_account'})}catch(e){rej(Error('O Google não abriu. Tenta noutro navegador (Chrome).'))}};
if(window.google&&google.accounts&&google.accounts.oauth2)return go();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=go;s.onerror=()=>rej(Error('Sem ligação ao Google.'));document.head.appendChild(s)})},
preloadG(){if(window.google&&google.accounts)return;const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;document.head.appendChild(s)},
logout(){AUTH.user=null;try{localStorage.removeItem('pm_sess')}catch(e){}}};
/* Base de dados (REST) */
const DB={async f(path,method='GET',body){const t=await AUTH.token();const r=await fetch(CFG.dbUrl+'/'+path+'.json'+(t?'?auth='+t:''),{method,body:body==null?undefined:JSON.stringify(body)});if(!r.ok)throw Error('Base de dados indisponível ('+r.status+')');return r.json()},
get:p=>DB.f(p),set:(p,v)=>DB.f(p,'PUT',v),post:(p,v)=>DB.f(p,'POST',v),patch:(p,v)=>DB.f(p,'PATCH',v)};
