/* Personagem humanoide com esqueleto procedural: caminhar, correr, respirar, soco, queda */
const CSKIN=['#f1c9a5','#d9a47c','#b57a52','#8a5636','#6b3f26','#4a2a18'];
const HAIRC=['#0d0a08','#2b1b12','#5a3a20','#b88a45','#8a8a8a','#c43b3b'];
const CHAIR=[['bald','Careca',0],['short','Curto',0],['afro','Afro',0],['tranca','Tranças',1],['coque','Coque',1]];
const SETS=[['pris','Prisional laranja',0,'#d9741c','#d9741c'],['guard','Guarda',0,'#27406e','#1c2c4a'],['white','Branco simples',0,'#e8e6e0','#3d5a8a'],['ouro','Pack Ouro',1,'#d7b25a','#3b2a14'],['neon','Pack Neon',1,'#d8409a','#2a1f4d'],['preto','Pack Preto',1,'#1d1d22','#1d1d22']];
SETS.push(['civil','Civil casual',1,'#e7e4dc','#32507f'],['corvos','Traje dos Corvos',1,'#101012','#1b1b1f'],['serp','Traje das Serpentes',1,'#1f7a45','#242b27'],['farda','Farda de guarda',1,'#233459','#16203a'],['fato','Fato do Responsável',1,'#0f0f12','#101013'],['choque','Polícia de choque',1,'#16203a','#141b30']);
const SETINFO={preto:{usd:1,perk:'De noite os guardas veem-te 25% menos; de dia desconfiam 15% mais.'},civil:{usd:1,perk:'Só estilo, sem vantagem.'},neon:{usd:2,perk:'Cantina 8% mais barata, mas a suspeita sobe 10% mais depressa.'},corvos:{usd:2,group:'corvos',perk:'Suspeita sobe 15% mais devagar. Os rivais atacam-te mais.'},serp:{usd:2,group:'serpentes',perk:'Suspeita sobe 15% mais devagar. Os rivais atacam-te mais.'},farda:{usd:2,perk:'Suspeita sobe 25% mais devagar. Se o alarme tocar, ganhas +1 dia de pena.'},ouro:{usd:3,perk:'Cantina 12% mais barata, mas os rivais atacam-te mais.'},fato:{usd:3,perk:'Cantina 20% mais barata, mas a suspeita sobe 10% mais depressa.'},choque:{usd:3,perk:'Levas 15% menos dano, mas corres 7% mais devagar.'}};
function lookStr(l){return [l.skin,l.hair,l.hairc,l.set,Math.round((l.build||1)*100),Math.round((l.height||1)*100),(l.acc||[]).join('+')].join(',')}
function lookFromStr(t){if(typeof t!=='string')return null;const a=t.split(',');if(a.length<7)return null;const n=(i,d,m)=>{const v=parseInt(a[i]);return isFinite(v)?Math.max(0,Math.min(m,v)):d};const l=defaultLook();l.skin=n(0,1,CSKIN.length-1);l.hair=n(1,1,CHAIR.length-1);l.hairc=n(2,0,HAIRC.length-1);l.set=n(3,0,SETS.length-1);l.build=Math.max(.8,Math.min(1.25,n(4,100,200)/100));l.height=Math.max(.85,Math.min(1.2,n(5,100,200)/100));l.acc=a[6]?a[6].split('+').filter(x=>ACCS.some(q=>q[0]===x)):[];return l}
const ACCS=[['oculos','Óculos escuros',1],['bone','Boné',1],['corrente','Corrente de ouro',1]];
const defaultLook=()=>({skin:1,hair:1,hairc:0,set:0,build:1,height:1,acc:[],beard:0});
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
function look2cols(l){const s=SETS[l.set]||SETS[0];return{skin:hex(CSKIN[l.skin]),hair:hex(HAIRC[l.hairc]),top:hex(s[3]),pants:hex(s[4]),shoe:[.08,.07,.07]}}
/* Malhas anatómicas: superfícies de revolução com perfil de músculo, sem cubos */
const PERFIS={coxa:[[0,.72],[.1,1.04],[.32,1.02],[.62,.82],[.88,.66],[1,.6]],
canela:[[0,.82],[.12,.9],[.27,1.08],[.45,.94],[.72,.62],[1,.52]],
braco:[[0,.7],[.1,1.08],[.26,1],[.5,1.06],[.78,.86],[1,.72]],
antebraco:[[0,.8],[.2,1.12],[.45,.96],[.75,.66],[1,.55]],
tronco:[[0,.3],[.05,.72],[.14,1],[.3,.97],[.52,.86],[.68,.83],[.82,.86],[1,.8]],
anca:[[0,.74],[.3,.92],[.6,.9],[.85,.66],[1,.25]],
pescoco:[[0,.8],[.5,.86],[1,1.12]],
cabeca:[[-1,.04],[-.93,.42],[-.72,.78],[-.35,.98],[0,1],[.28,.95],[.55,.86],[.78,.66],[.93,.38],[1,.04]]};
function torneado(g,perfil,seg){const P=[],N=[],T=[],I=[],pts=[],cab=perfil[0][0]<0;
  if(cab){for(let i=perfil.length-1;i>=0;i--)pts.push([perfil[i][0],perfil[i][1]])}
  else{pts.push([0,.02]);for(const [d,r] of perfil)pts.push([-d,r]);pts.push([-perfil[perfil.length-1][0],.02])}
  const n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let nr=a[0]-b[0],ny=b[1]-a[1];const L=Math.hypot(nr,ny)||1;nr/=L;ny/=L;
    for(let j=0;j<=seg;j++){const p=j/seg*Math.PI*2,c=Math.cos(p),z=Math.sin(p);P.push(c*pts[i][1],pts[i][0],z*pts[i][1]);N.push(c*nr,ny,z*nr);T.push(j/seg,1-i/(n-1))}}
  for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const A=i*(seg+1)+j,B=A+seg+1;I.push(A,A+1,B,A+1,B+1,B)}
  return g.mesh(P,N,T,I)}
/* caixa de cantos redondos, do mesmo tamanho do antigo cubo */
function seixo(g){const P=[],N=[],T=[],I=[],a=10,b=14,f=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  for(let i=0;i<=a;i++){const t=i/a*Math.PI;for(let j=0;j<=b;j++){const p=j/b*Math.PI*2,x=Math.sin(t)*Math.cos(p),y=Math.cos(t),z=Math.sin(t)*Math.sin(p);
    P.push(f(x,.6)/2,f(y,.6)/2,f(z,.6)/2);const nx=f(x,1.4),ny=f(y,1.4),nz=f(z,1.4),L=Math.hypot(nx,ny,nz)||1;N.push(nx/L,ny/L,nz/L);T.push(j/b,1-i/a)}}
  for(let i=0;i<a;i++)for(let j=0;j<b;j++){const A=i*(b+1)+j,B=A+b+1;I.push(A,A+1,B,A+1,B+1,B)}
  return g.mesh(P,N,T,I)}
function malhas(g,longe){const k=longe?'_corpoLo':'_corpo';if(!g[k]){const o={rb:seixo(g)};for(const n in PERFIS)o[n]=torneado(g,PERFIS[n],longe?10:20);g[k]=o}return g[k]}
class Char{
constructor(look,name){this.name=name||'';this.x=0;this.z=0;this.yaw=0;this.ph=0;this.sp=0;this.punch=0;this.dead=0;this.hp=100;this.fall=0;this.stun=0;this.blinkT=1.2+Math.random()*3.2;this.blinkK=0;this._bl=null;this.hairLagX=0;this.hairLagV=0;this._pyaw=0;this.setLook(look)}
setLook(l){this.look=l;this.c=look2cols(l)}
pose(dt,speed){dt=Math.min(dt,.05);const antes=this.sp;this.sp+=(speed-this.sp)*(1-Math.exp(-dt*(speed>this.sp?7:11)));this.ph+=this.sp*dt*(2.5/Math.max(.7,this.look.height));
  const acel=dt>0?(this.sp-antes)/dt:0;this.lv=(this.lv||0)+((acel*.018-(this.lean||0))*90-(this.lv||0)*13)*dt;this.lean=Math.max(-.22,Math.min(.22,(this.lean||0)+this.lv*dt));if(this.punch>0)this.punch=Math.max(0,this.punch-dt*3.2);if(this.dead)this.fall=Math.min(1,this.fall+dt*(2.9-1.7*this.fall));
  if(this._bl==null){this.blinkT-=dt;if(this.blinkT<=0){this.blinkT=2.4+Math.random()*3.6;this._bl=0}}
  else{this._bl+=dt;const dur=.16;this.blinkK=this._bl<dur*.4?this._bl/(dur*.4):this._bl<dur?1-(this._bl-dur*.4)/(dur*.6):0;if(this._bl>=dur){this._bl=null;this.blinkK=0}}
  let dyaw=this.yaw-this._pyaw;dyaw=Math.atan2(Math.sin(dyaw),Math.cos(dyaw));this._pyaw=this.yaw;
  const target=-dyaw*2.2-this.sp*.05;this.hairLagV+=(target-this.hairLagX)*dt*40;this.hairLagV*=Math.max(0,1-dt*6);this.hairLagX+=this.hairLagV*dt;this.hairLagX=Math.max(-.5,Math.min(.5,this.hairLagX))}
draw(g,tint){
const lod=this.lod||0,l=this.look,c=this.fall>.3?Object.assign({},this.c,{skin:this.c.skin.map(v=>v*.68+.1)}):this.c,S=l.height,b=l.build,t=performance.now()/1000;
const SPH=lod>=2?(g.sphLo||g.sph):g.sph;const hLag=this.hairLagX||0;
const sw=Math.sin(this.ph),sw2=Math.sin(this.ph+Math.PI),run=Math.min(1,this.sp/4.2),a=Math.min(1,this.sp/1.2),br=Math.sin(t*1.8)*.012*(1-a);
const bob=(Math.cos(this.ph*2)*-.5+.5)*(.022+run*.04)*a*S-run*.03*S,MS=malhas(g,lod>=1),peso=Math.sin(t*.7+(this.ph0||0))*(1-a),pk=this.punch>0?Math.sin(this.punch*Math.PI):0;
const col=k=>tint?[k[0]*tint,k[1]*tint,k[2]*tint]:k;
const D=(mesh,m,c2,o)=>{g.draw(mesh,m,Object.assign({col:col(c2),spec:.05,toon:1},o||{}));if(!this._sh&&!lod&&!(o&&o.noOut))g.draw(mesh,m,{col:[0,0,0],out:.011*S*(this.big||1)})};
let root=M.mul(M.T(this.x,0,this.z),M.RY(this.yaw));
if(this.fall>.6&&lod<1)D(SPH,M.mul(M.T(this.x,.012,this.z),M.mul(M.RY(this.yaw),M.mul(M.T(.05*S,0,-.35*S),M.S(.32*S*this.fall,.01,.22*S*this.fall)))),[.32,.02,.03],{noOut:1,spec:.35});
if(this.fall>0)root=M.mul(root,M.mul(M.T(0,.14*this.fall,-.3*this.fall),M.RX(-1.5*this.fall)));
const hip=.92*S,leg=.46*S,sh=.44*S,tor=.56*S,ua=.3*S,fa=.28*S;
const pel=M.mul(root,M.mul(M.T(peso*.018*S,hip+bob,0),M.mul(M.RY(sw*.11*a),M.RZ(peso*.025+sw*.03*a))));
const torso=M.mul(pel,M.mul(M.RX(.04*a+.16*run+(this.lean||0)-(this.hunch||0)*.32),M.mul(M.RY(pk*.55-sw*.2*a),M.RZ(-peso*.02-sw*.025*a))));
for(const sd of[-1,1]){const s=sd>0?sw:sw2,av=Math.cos(this.ph+(sd>0?0:Math.PI));
const anca=s*(.46+run*.42)*a-.05*run,kn=(Math.pow(Math.max(0,-av),1.5)*(.95+run*.85)+Math.max(0,av)*.12)*a+.045;
const hm=M.mul(pel,M.mul(M.T(sd*.1*b*S,0,0),M.mul(M.RZ(sd*.02),M.RX(anca))));
const km=M.mul(hm,M.mul(M.T(0,-leg,0),M.RX(kn)));
D(MS.coxa,M.mul(hm,M.S(.098*b*S,leg,.103*b*S)),c.pants);D(MS.canela,M.mul(km,M.S(.072*b*S,sh,.078*b*S)),c.pants);
D(SPH,M.mul(km,M.S(.063*b*S,.066*S,.066*b*S)),c.pants,{noOut:1});
const fm=M.mul(km,M.mul(M.T(0,-sh,0),M.RX(-(anca+kn)*.75+Math.max(0,-s)*.25*a)));
D(MS.rb,M.mul(fm,M.mul(M.T(0,-.012*S,.055*S),M.S(.12*S,.085*S,.27*S))),c.shoe,{spec:.35});
if(lod<1)D(MS.rb,M.mul(fm,M.mul(M.T(0,-.048*S,.057*S),M.S(.126*S,.026*S,.278*S))),[.82,.8,.76],{noOut:1})}
D(MS.anca,M.mul(torso,M.mul(M.T(0,.17*S,0),M.S(.172*b*S,.27*S,.122*b*S))),c.pants);
D(MS.tronco,M.mul(torso,M.mul(M.T(0,tor+br+.045*S,0),M.S(.222*b*S,tor*.97,.136*b*S))),c.top);
if(lod<1){D(MS.anca,M.mul(torso,M.mul(M.T(0,.11*S,0),M.S(.174*b*S,.055*S,.126*b*S))),[.14,.1,.07],{noOut:1,spec:.2});D(MS.rb,M.mul(torso,M.mul(M.T(0,.085*S,.116*b*S),M.S(.045*S,.035*S,.016*S))),[.8,.7,.3],{spec:.9,noOut:1})}
const chest=M.mul(torso,M.T(0,tor+br,0));
if(lod<1){for(const sd of[-1,1]){D(SPH,M.mul(chest,M.mul(M.T(sd*.075*b*S,-.085*S,.07*b*S),M.S(.085*b*S,.06*S,.05*b*S))),c.top,{noOut:1});D(SPH,M.mul(chest,M.mul(M.T(sd*.12*b*S,.0,-.03*S),M.S(.07*b*S,.05*S,.07*b*S))),c.top,{noOut:1})}D(SPH,M.mul(chest,M.mul(M.T(0,.0,-.01*S),M.S(.12*b*S,.035*S,.08*b*S))),c.top,{noOut:1});D(g.limb,M.mul(torso,M.mul(M.T(0,.075*S,0),M.S(.168*b*S,.04*S,.1*b*S))),[.14,.1,.07],{spec:.2});D(MS.rb,M.mul(torso,M.mul(M.T(0,.055*S,.1*b*S),M.S(.04*S,.03*S,.012*S))),[.8,.7,.3],{spec:.9,noOut:1})}
for(const sd of[-1,1]){const ps=(sd>0?pk:0)+(sd>0?(this.gest||0)*(.5+.25*Math.sin(t*6.5+(this.ph0||0))):0),s=(sd>0?sw2:sw)*(.42+run*.55)*a+Math.sin(t*1.3+sd)*.025*(1-a);
const sm=M.mul(chest,M.mul(M.T(sd*.208*b*S,-.045*S,0),M.mul(M.RX(s-ps*1.75-(this.gd||0)*1.15),M.RZ(sd*(.09+ps*.15+(this.fall||0)*.75)))));
const el=M.mul(sm,M.mul(M.T(0,-ua,0),M.RX(-.18-run*1.15*a-Math.max(0,-s)*.35-ps*.2)));
D(SPH,M.mul(sm,M.mul(M.T(-sd*.016*S,-.035*S,0),M.S(.066*b*S,.078*S,.072*b*S))),c.top,{noOut:1});D(MS.braco,M.mul(sm,M.S(.068*b*S,ua,.07*b*S)),c.top);D(SPH,M.mul(el,M.S(.047*b*S,.05*S,.047*b*S)),c.skin,{noOut:1});D(MS.antebraco,M.mul(el,M.S(.052*b*S,fa,.052*b*S)),c.skin);D(SPH,M.mul(M.mul(el,M.T(0,-fa,0)),M.S(.031*S,.034*S,.031*S)),c.skin,{noOut:1});{const hh2=M.mul(el,M.T(0,-fa,0));if(lod<1){D(MS.rb,M.mul(hh2,M.mul(M.T(0,-.04*S,.004*S),M.S(.046*S,.06*S,.026*S))),c.skin,{noOut:1});for(let i=0;i<4;i++)D(g.limb,M.mul(hh2,M.mul(M.T((i-1.5)*.0115*S,-.068*S,.012*S),M.mul(M.RX(.35),M.S(.0055*S,.05*S,.0055*S)))),c.skin,{noOut:1})}else D(SPH,M.mul(hh2,M.mul(M.T(0,-.045*S,.004*S),M.S(.05*S,.05*S,.034*S))),c.skin);D(g.limb,M.mul(hh2,M.mul(M.T(-sd*.04*S,-.01*S,.01*S),M.mul(M.RZ(sd*.7),M.S(.016*S,.045*S,.016*S)))),c.skin,{noOut:1})}
if(sd>0&&this.hand&&lod<1)this.hand(g,M.mul(el,M.T(0,-fa-.05,0)))}
const nk=M.mul(chest,M.T(0,.02*S,0));if(lod<1){if((l.fx||0)&4)D(SPH,M.mul(nk,M.mul(M.T(.034*S,.045*S,.028*S),M.S(.02*S,.03*S,.012*S))),[.1,.13,.25],{noOut:1});if((this.bld||0)>.2){D(SPH,M.mul(chest,M.mul(M.T(.06*b*S,-.2*S,.118*b*S),M.S(.05*S,.07*S,.012*S))),[.45,.04,.04],{noOut:1});if(this.bld>.6)D(SPH,M.mul(chest,M.mul(M.T(-.08*b*S,-.34*S,.114*b*S),M.S(.04*S,.05*S,.012*S))),[.4,.03,.03],{noOut:1})}}D(MS.pescoco,M.mul(nk,M.mul(M.T(0,.15*S,0),M.S(.058*b*S,.19*S,.056*b*S))),c.skin);
const hd=M.mul(M.mul(nk,M.mul(M.T(0,.09*S+.15*S,0),M.mul(M.RY(-pk*.3+Math.sin(t*4.2)*.07*(this.gest||0)),M.RX((this.hunch||0)*.22)))),M.S(1.12*(l.jaw||1),1.12,1.12));
D(MS.cabeca,M.mul(hd,M.S(.103*S,.128*S,.112*S)),c.skin,{spec:.12});
if(lod<1)for(const sd of[-1,1]){D(SPH,M.mul(hd,M.mul(M.T(sd*.041*S,.018*S,.095*S),M.S(.021*S,.015*S,.018*S))),[.97,.97,.95],{noOut:1});D(SPH,M.mul(hd,M.mul(M.T(sd*.041*S,.018*S,.107*S),M.S(.011*S,.012*S,.008*S))),this.iris||[.3,.19,.1],{noOut:1,spec:.3});D(SPH,M.mul(hd,M.mul(M.T(sd*.041*S,.018*S,.111*S),M.S(.006*S,.007*S,.005*S))),[.02,.015,.015],{noOut:1});D(SPH,M.mul(hd,M.mul(M.T(sd*.105*S,0,0),M.S(.018*S,.03*S,.02*S))),c.skin)}
if(lod<1){const ex=this.expr||0,sk=c.skin,BR=[.07,.05,.04],T=(x,y,z)=>M.mul(hd,M.T(x*S,y*S,z*S)),mth=[.5,.14,.14];
const brA=[0,-.05,.5,-.4,.3,-.3][ex]||0,lid=Math.max(ex===4?1:ex===5?.55:0,this.blinkK||0);
for(const sd of[-1,1]){D(MS.rb,M.mul(M.mul(T(sd*.046,.062+(ex===3?.012:0),.098),M.RZ(sd*brA)),M.S(.04*S*(l.brow||1),.012*S*(l.brow||1),.014*S)),(l.hair>0||l.hx)?c.hair.map(v=>v*.8):BR,{noOut:1,spec:0});
 if(lid)D(SPH,M.mul(T(sd*.045,.02+(1-lid)*.012,.094),M.S(.034*S,.034*S*lid,.024*S)),sk,{noOut:1,spec:.05})}
if(ex===1){for(let i=-2;i<=2;i++)D(MS.rb,M.mul(M.mul(T(i*.014,-.048+Math.abs(i)*.0045,.1),M.RZ(-i*.16)),M.S(.016*S,.01*S,.012*S)),mth,{noOut:1})}
else if(ex===2){for(let i=-2;i<=2;i++)D(MS.rb,M.mul(M.mul(T(i*.013,-.056-Math.abs(i)*.003,.1),M.RZ(i*.1)),M.S(.015*S,.01*S,.012*S)),mth,{noOut:1});D(MS.rb,M.mul(T(0,-.05,.101),M.S(.026*S,.006*S,.008*S)),[.95,.95,.92],{noOut:1})}
else if(ex===3||ex===4){D(SPH,M.mul(T(0,-.052,.099),M.S(.019*S,.026*S,.012*S)),[.2,.04,.05],{noOut:1})}
else if(ex===5){for(let i=-2;i<=2;i++)D(MS.rb,M.mul(M.mul(T(i*.013,-.054-(2-Math.abs(i))*.004,.1),M.RZ(i*.12)),M.S(.015*S,.009*S,.012*S)),mth,{noOut:1})}
else D(MS.rb,M.mul(T(0,-.05,.1),M.S(.05*S,.01*S,.012*S)),mth,{noOut:1});
if(ex===3)D(SPH,M.mul(T(.075,.075,.08),M.S(.012*S,.018*S,.008*S)),[.6,.85,1],{noOut:1,em:.2});
const fx=l.fx||0;
if(fx&1)D(MS.rb,M.mul(M.mul(T(.052,-.022,.094),M.RZ(.5)),M.S(.004*S,.042*S,.006*S)),[.6,.28,.28],{noOut:1});
if(fx&2)D(SPH,M.mul(T(-.045,-.004,.092),M.S(.038*S,.028*S,.012*S)),[sk[0]*.55,sk[1]*.4,sk[2]*.55],{noOut:1});
if(fx&8)D(SPH,M.mul(T(-.108,-.035,0),M.S(.011*S,.011*S,.011*S)),[.95,.78,.3],{spec:.9,noOut:1});
if(fx&16)D(MS.rb,M.mul(T(-.05,.062,.104),M.S(.008*S,.018*S,.014*S)),sk,{noOut:1});
if((fx&32)||(this.wound||0)>.7){D(MS.rb,M.mul(T(.03,.075,.1),M.S(.06*S,.026*S,.014*S)),[.93,.93,.9],{noOut:1});D(MS.rb,M.mul(T(.03,.075,.108),M.S(.012*S,.05*S,.012*S)),[.93,.93,.9],{noOut:1})}
if((this.wound||0)>.3){D(SPH,M.mul(T(.06,-.025,.092),M.S(.016*S,.022*S,.01*S)),[.55,.04,.04],{noOut:1});D(SPH,M.mul(T(-.02,.09,.09),M.S(.02*S,.012*S,.01*S)),[.5,.04,.04],{noOut:1})}
const hx=l.hx||0,hc=c.hair,hairRoot=M.mul(hd,M.RX(hLag*.5));
if(hx===1)for(let i=-3;i<=3;i++)D(SPH,M.mul(M.mul(hairRoot,M.T(0,.118*S-i*i*.0035*S,i*.032*S-.004*S)),M.S(.02*S,.04*S,.032*S)),hc);
if(hx===2)D(SPH,M.mul(M.mul(hairRoot,M.T(0,.03*S,-.004*S)),M.S(.106*S*(1+Math.abs(hLag)*.05),.118*S,.113*S)),hc.map((v,i)=>v*.45+sk[i]*.55),{noOut:1});
if(hx===3)for(let i=0;i<9;i++){const an=i/9*Math.PI*2;D(g.limb,M.mul(M.mul(hairRoot,M.mul(M.T(Math.cos(an)*.075*S,.085*S,Math.sin(an)*.075*S-.01*S),M.RZ(-Math.cos(an)*.5-hLag*Math.sin(an)*.4))),M.S(.016*S,.1*S,.016*S)),hc)}
if(hx===4)D(MS.rb,M.mul(T(0,.125,-.005),M.S(.075*S,.05*S,.09*S)),hc)}
D(SPH,M.mul(hd,M.mul(M.T(0,-.01*S,.107*S),M.S(.016*S*(l.nose||1),.02*S*(l.nose||1),.014*S*(l.nose||1)))),c.skin.map(v=>v*.88));
const hs=CHAIR[l.hair][0],cap=M.mul(hd,M.mul(M.T(0,.035*S,-.006*S),M.S(.108*S,.12*S,.115*S)));
if(hs=='short'||hs=='tranca'||hs=='coque')D(SPH,cap,c.hair);
if(hs=='afro')D(SPH,M.mul(hd,M.mul(M.T(0,.05*S,-.01*S),M.S(.15*S,.15*S,.15*S))),c.hair);
if(hs=='coque')D(SPH,M.mul(hd,M.mul(M.T(0,.15*S,-.03*S),M.S(.055*S,.055*S,.055*S))),c.hair);
if(hs=='tranca'&&lod<1)for(let i=-3;i<=3;i++)D(g.limb,M.mul(hd,M.mul(M.T(i*.03*S,0,-.085*S),M.mul(M.RX(.08+hLag*.55+Math.sin(this.ph+i)*.05*a),M.S(.014*S,.22*S,.014*S)))),c.hair);
const bd=l.beard||0;
if(bd==2)D(SPH,M.mul(hd,M.mul(M.T(0,-.084*S,.02*S),M.S(.076*S,.052*S,.08*S))),c.hair);
if(bd==1)D(SPH,M.mul(hd,M.mul(M.T(0,-.08*S,.018*S),M.S(.074*S,.048*S,.08*S))),c.skin.map((v,i)=>v*.55+c.hair[i]*.45),{noOut:1});
if(bd==3||bd==4)D(SPH,M.mul(hd,M.mul(M.T(0,-.032*S,.104*S),M.S(.05*S,.013*S,.02*S))),c.hair,{noOut:1});
if(bd==3)D(SPH,M.mul(hd,M.mul(M.T(0,-.09*S,.085*S),M.S(.028*S,.036*S,.03*S))),c.hair,{noOut:1});
if(l.acc.includes('oculos'))D(MS.rb,M.mul(hd,M.mul(M.T(0,.017*S,.1*S),M.S(.2*S,.036*S,.02*S))),[.02,.02,.025],{spec:.9});
if(l.acc.includes('bone')){D(g.cyl,M.mul(hd,M.mul(M.T(0,.1*S,0),M.S(.112*S,.06*S,.12*S))),[.1,.1,.14]);D(MS.rb,M.mul(hd,M.mul(M.T(0,.075*S,.115*S),M.S(.12*S,.012*S,.09*S))),[.1,.1,.14])}
if(l.acc.includes('corrente')&&lod<1)for(let i=0;i<12;i++){const an=i/12*Math.PI*2;D(SPH,M.mul(chest,M.mul(M.T(Math.cos(an)*.09*b*S,Math.sin(an)*.02*S-.04*S,(.1*Math.abs(Math.sin(an))+.03)*S),M.S(.011*S,.011*S,.011*S))),[.95,.75,.25],{spec:.9,em:.2})}
}
/* sombra projetada no chão: mesmo desenho, achatado segundo a direção do sol */
drawShadow(g){this._sh=1;const s=g.env.sun,m=M.id();m[4]=-s[0]/s[1];m[5]=0;m[6]=-s[2]/s[1];m[13]=.015;const keep=g.draw;g.draw=(mesh,mat,o)=>keep.call(g,mesh,M.mul(m,mat),{col:[0,0,0],a:.38,spec:0});this.draw(g);g.draw=keep;this._sh=0}
}
