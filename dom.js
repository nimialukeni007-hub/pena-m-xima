/* Criação segura de elementos: texto nunca é interpretado como HTML. Carregar antes dos outros scripts. */
(function(){
const add=(n,k)=>{if(k==null||k===false)return;if(Array.isArray(k))k.forEach(x=>add(n,x));else n.append(k instanceof Node?k:String(k))};
/* só ligações http(s) absolutas (bloqueia javascript:, data:, etc.) */
window.safeUrl=u=>{u=String(u==null?'':u).trim();if(!/^https?:\/\//i.test(u))return'';try{return new URL(u).href}catch(e){return''}};
/* fotos de jogadores: só imagem raster em base64 (nunca SVG nem endereços externos) */
window.safeImg=s=>typeof s==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+=*$/.test(s)?s:'';
window.dom=function(tag,attrs,...kids){const e=document.createElement(tag);
  for(const k in attrs||{}){const v=attrs[k];if(v==null||v===false||/^on/i.test(k)||k==='srcdoc')continue;
    if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;
    else if(k==='href'){const u=safeUrl(v);if(u)e.setAttribute('href',u)}
    else if(k==='src'){const u=safeImg(v);if(u)e.setAttribute('src',u)}
    else e.setAttribute(k,v===true?'':String(v))}
  add(e,kids);return e};
window.fill=(n,...kids)=>{n.textContent='';add(n,kids);return n};
})();
