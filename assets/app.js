(function(){
const S=window.SITE,$=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const SRC=document.currentScript.src;let user=null,authDone,access={};
const fbp=import(new URL("firebase.js",SRC).href).catch(()=>null);
const authReady=new Promise(r=>authDone=r);
const mem=b=>b.access==="members"?' <i class="badge">Members only</i>':b.access==="paid"?' <i class="badge">Subscribers</i>':"";
const isHi=b=>/hindi|हिं?दी/i.test(b.language);
const lk=b=>isHi(b)?' lang="hi"':"";
let B=[];const st={lang:"All",cat:"All",q:"",sort:"new",n:S.perPage||24};

/* Header, logo and static text */
document.title=S.name+" | Read Hindi and English Books Online";
let li=0;const logo=document.createElement("img");logo.alt="";
logo.onerror=()=>{li++;if(li<S.logos.length)logo.src=S.logos[li];else logo.remove()};logo.src=S.logos[0];
$("#brand").append(logo);const nm=document.createElement("span");nm.textContent=S.name;if(S.showName===false)nm.style.cssText="position:absolute;left:-9999px";$("#brand").append(nm);
$("#tagline").innerHTML=(S.nameHindi?`<span class="sub" lang="hi">${esc(S.nameHindi)}</span>`:"")+esc(S.tagline);
$("#intro").textContent=S.intro;$("#aboutText").textContent=S.about;
$("#mail").textContent=S.email;$("#mail").href="mailto:"+S.email;
$("#copy").textContent="\u00A9 "+new Date().getFullYear()+" "+S.name;
const topEl=$("#top"),onScroll=()=>topEl.classList.toggle("solid",scrollY>30);addEventListener("scroll",onScroll,{passive:true});onScroll();

/* Catalogue (CSV) */
function parseCSV(t){t=t.replace(/^\uFEFF/,"");const rows=[];let r=[],f="",q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==","){r.push(f);f=""}else if(c=="\n"){r.push(f);rows.push(r);r=[];f=""}else if(c!="\r")f+=c}
 if(f||r.length){r.push(f);rows.push(r)}
 const h=rows.shift().map(x=>x.trim().toLowerCase());
 return rows.filter(r=>r.some(x=>x.trim())).map(r=>Object.fromEntries(h.map((k,i)=>[k,(r[i]||"").trim()])))}
const PAL=[["#14213D","#2A9D8F"],["#6B2D5C","#F2A93B"],["#0F766E","#14213D"],["#8A2D3B","#F2A93B"],["#1F4E79","#6B2D5C"],["#264653","#E9C46A"],["#3A2E6B","#2A9D8F"]],PAT=["lines","dots","arcs"];
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
function norm(o,i){const h=hash(o.id||o.title||String(i)),p=PAL[h%PAL.length];
 return{id:o.id||("book-"+i),title:o.title||"Untitled",author:o.author||"",language:o.language||"English",category:o.category||"Books",summary:o.summary||"",
 cover:o.cover,featured:/^(yes|y|1|true)$/i.test(o.featured||""),c1:o.color1||p[0],c2:o.color2||p[1],pattern:o.pattern||PAT[h%3],file:o.file||("data/content/"+(o.id||"book-"+i)+".txt"),access:/^paid/i.test(o.access||"")?"paid":/^member/i.test(o.access||"")?"members":"",n:i}}
const cv=b=>b.cover?`<div class="cover img"><img loading="lazy" src="data/covers/${esc(b.cover)}" alt="${esc(b.title)}"></div>`
 :`<div class="cover p-${b.pattern}"${lk(b)} style="background:linear-gradient(160deg,${b.c1},${b.c2})"><b>${esc(b.title)}</b><small>${esc(b.author)}</small></div>`;

const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.05});
const uniq=k=>[...new Set(B.map(b=>b[k]))].sort();
function chips(el,key,vals){$(el).innerHTML=["All",...vals].map(v=>`<button class="chip" aria-pressed="${st[key]===v}" data-v="${esc(v)}">${esc(v)}</button>`).join("")}
function filtered(){const q=st.q.toLowerCase();
 const l=B.filter(b=>(st.lang==="All"||b.language===st.lang)&&(st.cat==="All"||b.category===st.cat)&&(!q||(b.title+" "+b.author+" "+b.summary).toLowerCase().includes(q)));
 return st.sort==="az"?l.sort((a,b)=>a.title.localeCompare(b.title)):l.sort((a,b)=>b.n-a.n)}
function renderGrid(){
 const all=filtered(),list=all.slice(0,st.n);
 $("#grid").innerHTML=list.map((b,i)=>`<a class="book" style="transition-delay:${(i%6)*60}ms" href="book/${esc(b.id)}/">${cv(b)}<div class="meta"><h3${lk(b)}>${esc(b.title)}</h3><span>${esc(b.language)}, ${esc(b.category)}${mem(b)}</span></div></a>`).join("");
 $("#empty").hidden=all.length>0;$("#more").hidden=all.length<=st.n;
 $("#count").textContent=all.length?`Showing ${list.length} of ${all.length} books`:"";
 document.querySelectorAll(".book").forEach(el=>io.observe(el));
}
function renderFilters(){chips("#langs","lang",uniq("language"));chips("#cats","cat",uniq("category"))}
["#langs","#cats"].forEach((el,i)=>$(el).onclick=e=>{const c=e.target.closest(".chip");if(!c)return;st[i?"cat":"lang"]=c.dataset.v;st.n=S.perPage||24;renderFilters();renderGrid()});
$("#q").oninput=e=>{st.q=e.target.value;st.n=S.perPage||24;renderGrid()};
$("#sort").onchange=e=>{st.sort=e.target.value;renderGrid()};
$("#more").onclick=()=>{st.n+=S.perPage||24;renderGrid()};

function hero(){
 const f=B.filter(b=>b.featured),pick=(f.length?f:B).slice(0,3),stage=$("#stage");
 stage.innerHTML=pick.map(b=>`<a class="fb" href="book/${esc(b.id)}/" aria-label="Read ${esc(b.title)}">${cv(b)}</a>`).join("");
 stage.parentElement.addEventListener("mousemove",e=>{const r=stage.getBoundingClientRect();stage.style.setProperty("--mx",((e.clientX-r.left)/r.width-.5).toFixed(2));stage.style.setProperty("--my",((e.clientY-r.top)/r.height-.5).toFixed(2))});
 const nums=[[B.length,"Books"],[uniq("language").length,"Languages"],[uniq("category").length,"Categories"]];
 $("#stats").innerHTML=nums.map(([n,l])=>`<div><dt>${l}</dt><dd>${n}</dd></div>`).join("");
 const lb=B.find(b=>b.id===store.get("last"));
 if(lb)$("#resume").innerHTML=`<a href="#/read/${esc(lb.id)}/${+store.get("pos:"+lb.id)||0}">Continue reading: ${esc(lb.title)}</a>`;
}

const card=b=>`<a class="book" href="book/${esc(b.id)}/">${cv(b)}<div class="meta"><h3${lk(b)}>${esc(b.title)}</h3><span>${esc(b.language)}, ${esc(b.category)}${mem(b)}</span></div></a>`;
function shelves(){
 const row=(t,k,v,l)=>l.length?`<section class="shelf"><div class="shead"><h2>${esc(t)}</h2><button class="link" data-k="${k}" data-v="${esc(v)}">See all</button></div><div class="row">${l.slice(0,14).map(card).join("")}</div></section>`:"";
 const latest=[...B].sort((a,b)=>b.n-a.n);
 $("#shelves").innerHTML=row("Latest additions","all","",latest)+uniq("language").map(v=>row(v+" books","lang",v,latest.filter(b=>b.language===v))).join("")+uniq("category").slice(0,4).map(v=>row(v,"cat",v,latest.filter(b=>b.category===v))).join("");
}
function pick(k,v){st.lang="All";st.cat="All";if(k==="lang")st.lang=v;if(k==="cat")st.cat=v;st.n=S.perPage||24;renderFilters();renderGrid();$("#catalogue").scrollIntoView()}
function strip(){
 const items=[["all","","All books"],...uniq("language").map(v=>["lang",v,v]),...uniq("category").slice(0,8).map(v=>["cat",v,v])];
 $("#strip").innerHTML=items.map(([k,v,t])=>`<button class="link" data-k="${k}" data-v="${esc(v)}">${esc(t)}</button>`).join("");
}
document.addEventListener("click",e=>{const b=e.target.closest("button.link");if(b)pick(b.dataset.k,b.dataset.v)});
$("#q").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("#catalogue").scrollIntoView()}});
/* Sign in */
function ui(){$("#authBtn").textContent=user?"Sign out":"Sign in";$("#authBtn").title=user?user.email:""}
function openAuth(m){$("#aMsg").textContent=m||"Create a free account or sign in to read members-only books.";$("#aErr").textContent="";$("#auth").hidden=false;$("#aEmail").focus()}
const closeAuth=()=>{$("#auth").hidden=true};
const errs={"auth/invalid-credential":"Email or password is not correct.","auth/wrong-password":"Email or password is not correct.","auth/user-not-found":"No account with this email. Click Create account.","auth/email-already-in-use":"This email already has an account. Click Sign in.","auth/weak-password":"Password must have at least 6 characters.","auth/invalid-email":"Please enter a valid email.","auth/operation-not-allowed":"This sign-in method is not turned on in Firebase yet.","auth/unauthorized-domain":"Add this website in Firebase > Authentication > Settings > Authorized domains.","auth/popup-closed-by-user":""};
async function doAuth(kind){const F=await fbp;if(!F){$("#aErr").textContent="Sign-in is not available right now. Check your internet and try again.";return}
 try{$("#aErr").textContent="";if(kind==="g")await F.google();else{const e=$("#aEmail").value.trim(),p=$("#aPass").value;if(!e||!p){$("#aErr").textContent="Enter your email and password.";return}await(kind==="up"?F.signUp(e,p):F.signIn(e,p))}}
 catch(x){$("#aErr").textContent=errs[x.code]!==undefined?errs[x.code]:x.message}}
$("#aIn").onclick=()=>doAuth("in");$("#aUp").onclick=()=>doAuth("up");$("#aG").onclick=()=>doAuth("g");$("#aClose").onclick=closeAuth;
$("#auth").addEventListener("click",e=>{if(e.target.id==="auth")closeAuth()});
$("#authBtn").onclick=async()=>{if(user){const F=await fbp;F.out()}else openAuth()};
fbp.then(F=>{if(!F){authDone();return}F.onUser(u=>{const was=user;user=u;ui();authDone();if(u&&!/@dhanvista-admin\.local$/.test(u.email||"")){F.touchUser(u).catch(()=>{});F.myAccess().then(x=>{access=x;ads()}).catch(()=>{})}else{access={};ads()}
 if(!u)B.forEach(b=>{if(b.access)delete b.chapters});
 if(u)closeAuth();if(was!==u&&/^#\/read\//.test(location.hash))route()})});
function ads(){const on=!!S.adHtml&&access.ads!==false;["#adslot","#rAd"].forEach(s=>{const e=$(s);if(e){e.innerHTML=on?S.adHtml:"";e.hidden=!on}})}
function showMsg(t,m){$("#sBody").innerHTML="<h2>"+esc(t)+"</h2><p>"+esc(m)+"</p>";$("#sub").hidden=false}
async function showSub(){
 let p={};try{const r=await fetch("data/payment.json?t="+Date.now());if(r.ok)p=await r.json()}catch(e){}
 const h=["<h2>Subscribers only</h2>",`<p>${esc(S.subText||"This book is for paid subscribers.")}</p>`];
 if(p.plans)h.push(`<p><b>${esc(p.plans)}</b></p>`);
 if(p.upi)h.push(`<p>Pay by UPI to <b>${esc(p.upi)}</b>${p.pname?" ("+esc(p.pname)+")":""}</p><a class="btn gold wide" href="upi://pay?pa=${p.upi}&pn=${encodeURIComponent(p.pname||"")}&cu=INR&tn=${encodeURIComponent((S.name||"Library")+" subscription")}">Pay with UPI app</a><button id="sCopy" class="rbtn" type="button" style="margin-top:10px">Copy UPI ID</button>`);
 if(/^https:\/\//.test(p.plink||""))h.push(`<a class="btn dark wide" target="_blank" rel="noopener" href="${esc(p.plink)}">Pay online (card, UPI, net banking)</a>`);
 if(p.contact)h.push(`<p style="margin-top:12px">After paying, send the payment screenshot and the email you signed in with to <b>${esc(p.contact)}</b>. Your access is switched on within a few hours.</p>`);
 if(!p.upi&&!p.plink)h.push("<p>Subscription details will be available soon. Please contact the library.</p>");
 $("#sBody").innerHTML=h.join("");const c=$("#sCopy");if(c)c.onclick=()=>navigator.clipboard.writeText(p.upi).then(()=>{c.textContent="Copied"}).catch(()=>{});
 $("#sub").hidden=false}
$("#sClose").onclick=()=>{$("#sub").hidden=true};$("#sub").addEventListener("click",e=>{if(e.target.id==="sub")$("#sub").hidden=true});
/* Reader */
let cur=null,ch=0,fs=+(store.get("fs")||19),ready;
const R=$("#reader");
const para=t=>t.split(/\n\s*\n/).map(p=>`<p>${esc(p.trim())}</p>`).join("");
function parseChapters(t){t=t.replace(/^\uFEFF/,"").replace(/\r/g,"");
 const parts=t.split(/^##\s+/m).filter(x=>x.trim());
 if(!/^##\s+/m.test(t))return[{title:"Full text",text:t.trim()}];
 return parts.map(p=>{const i=p.indexOf("\n");return{title:p.slice(0,i<0?p.length:i).trim(),text:(i<0?"":p.slice(i+1)).trim()}})}
function show(){
 const b=cur,c=b.chapters[ch];
 $("#rTitle").textContent=b.title;
 $("#rChap").innerHTML=b.chapters.map((x,i)=>`<option value="${i}"${i===ch?" selected":""}>${esc(x.title)}</option>`).join("");
 $("#rBody").innerHTML=`<article${lk(b)}><h2>${esc(c.title)}</h2>${para(c.text)}</article>`;
 $("#rBody").style.setProperty("--fs",fs+"px");$("#rBody").scrollTop=0;$("#prog").style.width="0";
 $("#rPos").textContent=(ch+1)+" of "+b.chapters.length;
 $("#rPrev").disabled=ch===0;$("#rNext").disabled=ch===b.chapters.length-1;
 store.set("pos:"+b.id,ch);store.set("last",b.id);
}
async function route(){
 const m=location.hash.match(/^#\/read\/([^/]+)\/(\d+)/);
 if(!m){R.hidden=true;document.body.style.overflow="";return}
 await ready;const b=B.find(x=>x.id===m[1]);
 if(!b){R.hidden=true;return}
 if(b.access&&!b.chapters){await fbp.then(F=>F&&authReady);if(!user){R.hidden=true;document.body.style.overflow="";openAuth("This is a members-only book. Sign in or create a free account to read it.");return}let a={};try{a=await(await fbp).myAccess()}catch(e){}access=a;ads();if(a.blocked){R.hidden=true;document.body.style.overflow="";showMsg("Your account is blocked","Please contact the library for help.");return}if(b.access==="paid"&&!(a.paidUntil&&a.paidUntil>new Date())){R.hidden=true;document.body.style.overflow="";showSub();return}}
 cur=b;R.hidden=false;document.body.style.overflow="hidden";$("#rBack").focus();
 if(!b.chapters){$("#rTitle").textContent=b.title;$("#rBody").innerHTML='<article><p>Loading book...</p></article>';
  try{let tx;if(b.access){tx=await(await fbp).readPrivate(b.id,b.access==="paid"?"books_paid":"books_private");if(!tx)throw 0}else{const r=await fetch(b.file);if(!r.ok)throw 0;tx=await r.text()}b.chapters=parseChapters(tx)}
  catch(e){$("#rBody").innerHTML='<article><h2>This book could not be opened</h2><p>The file <b>'+esc(b.file)+'</b> was not found. Check that it is uploaded to data/content and that the id matches.</p></article>';return}}
 ch=Math.min(+m[2],b.chapters.length-1);show();
}
const go=n=>{location.hash="#/read/"+cur.id+"/"+n};
$("#rBody").addEventListener("scroll",e=>{const t=e.target;$("#prog").style.width=Math.min(100,t.scrollTop/Math.max(1,t.scrollHeight-t.clientHeight)*100)+"%"});
$("#rBack").onclick=()=>{location.hash="#catalogue"};
$("#rPrev").onclick=()=>go(ch-1);$("#rNext").onclick=()=>go(ch+1);$("#rChap").onchange=e=>go(+e.target.value);
$("#rBig").onclick=()=>{fs=Math.min(30,fs+2);store.set("fs",fs);show()};
$("#rSmall").onclick=()=>{fs=Math.max(14,fs-2);store.set("fs",fs);show()};
function theme(){const n=store.get("night")==="1";R.classList.toggle("night",n);$("#rTheme").textContent=n?"Day":"Night"}
$("#rTheme").onclick=()=>{store.set("night",store.get("night")==="1"?"0":"1");theme()};
document.addEventListener("keydown",e=>{if(R.hidden||!cur||!cur.chapters)return;if(e.key==="Escape")$("#rBack").click();if(e.key==="ArrowRight"&&ch<cur.chapters.length-1)go(ch+1);if(e.key==="ArrowLeft"&&ch>0)go(ch-1)});
addEventListener("hashchange",route);theme();

ready=fetch(S.catalogue).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{B=parseCSV(t).map(norm);const qp=new URLSearchParams(location.search).get("q");if(qp){st.q=qp;$("#q").value=qp}
 renderFilters();renderGrid();hero();shelves();strip();ads()})
 .catch(()=>{$("#grid").innerHTML='<p class="empty">The book list could not be loaded. Open the site from its GitHub link (or a local server), and make sure data/books.csv exists.</p>'});
ready.then(route);
})();
