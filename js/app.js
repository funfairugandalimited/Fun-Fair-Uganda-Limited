/* Page behaviour. Prices come from js/pricing.js */
const WA='256752485485',LEAD=3;
const L={ebb:'Entebbe Airport (EBB)',kla:'Kampala Central',jnj:'Jinja City',muk:'Mukono Town',ent:'Entebbe Town',other:'Other location'};
const VN=PRICING.vehicles;
// one-way road distance in km and drive time in minutes
const R={'ebb-kla':[45,50],'ebb-jnj':[120,150],'ebb-muk':[65,72],'ebb-ent':[8,15],'jnj-kla':[80,120],'kla-muk':[20,30],'ent-kla':[38,45],'jnj-muk':[60,84],'ent-jnj':[112,144],'ent-muk':[57,66]};
const route=(a,b)=>R[[a,b].sort().join('-')]||R[[b,a].join('-')]||null;
const $=id=>document.getElementById(id);
const P=new URLSearchParams(location.search);
let cur='USD',mode='route';
const money=u=>cur==='USD'?'USD '+u:'UGX '+(Math.round(u*PRICING.rate/1000)*1000).toLocaleString('en-US');
const dur=m=>m>=60?(m/60).toFixed(1).replace('.0','')+' hrs':m+' mins';
const num=id=>$(id)?+$(id).value||0:0;
// mobile menu
if($('menu'))$('menu').onclick=()=>{const o=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',o);$('menu').textContent=o?'✕':'☰'};
// pricing basis note
document.querySelectorAll('.basis').forEach(e=>e.textContent=`Fares use pump prices of UGX ${PRICING.petrolUGX.toLocaleString('en-US')} (petrol) and UGX ${PRICING.dieselUGX.toLocaleString('en-US')} (diesel) per litre and UGX ${PRICING.rate.toLocaleString('en-US')} per US dollar, as of ${PRICING.updated}. They change when fuel prices change, and dispatch confirms every booking.`);
// hero (home)
if($('slides')){
 const D=[['Kampala','Hotels, offices and the CBD','kampala-taxi-park-uganda','kla'],['Jinja','Bujagali Falls and the Nile','bujagali-white-water-rafting-jinja','jnj'],['Murchison Falls','Boat trips below the falls','murchison-falls-boat-trip-uganda','other'],['Sipi Falls','Waterfalls in the east','sipi-falls-uganda','other'],['Lake and Entebbe','Lakeside, minutes from the airport','boat-ride-uganda-flag','ent']];
 let di=0,timer;
 const go=i=>{di=i;document.querySelectorAll('.slide').forEach((e,k)=>e.classList.toggle('on',k===i));document.querySelectorAll('.dest').forEach((e,k)=>e.classList.toggle('on',k===i));
  $('hero-cta').href=D[i][3]==='other'?'booking.html?m=dist':'booking.html?t='+D[i][3];$('hero-cta').textContent=D[i][3]==='other'?'Price a trip to '+D[i][0]:'See your fare to '+D[i][0]};
 D.forEach((d,i)=>{const s=document.createElement('div');s.className='slide img'+(i?'':' on');s.style.cssText=`--img:url(../images/${d[2]}.jpg)`;$('slides').appendChild(s);
  const b=document.createElement('button');b.type='button';b.className='dest'+(i?'':' on');b.setAttribute('aria-label','Show '+d[0]);b.innerHTML=`<span><b>${d[0]}</b>${d[1]}</span><i class="img" style="--img:url(../images/${d[2]}.jpg)"></i>`;b.onclick=()=>{go(i);clearInterval(timer)};$('dots').appendChild(b)});
 go(0);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)timer=setInterval(()=>go((di+1)%D.length),6000);
}
// calculator (home strip + booking page)
function setMode(m){mode=m;document.querySelectorAll('.seg button').forEach(b=>{b.classList.toggle('on',b.dataset.m===m);b.setAttribute('aria-pressed',b.dataset.m===m)});
 if($('rbox'))$('rbox').hidden=m!=='route';if($('dbox'))$('dbox').hidden=m!=='dist';calc()}
function trip(){if(mode==='dist'){const km=num('km');return km>0?{km,minutes:Math.round(km/PRICING.avgSpeed*60)}:null}
 const r=route($('from').value,$('to').value);return r?{km:r[0],minutes:r[1]}:null}
var calc=ev=>{if(!$('from'))return;const f=$('from'),t=$('to');
 if(ev&&ev.target&&(ev.target===f||ev.target===t)&&f.value===t.value&&f.value!=='other'){ev.target===f?t.value=calc.p.t:f.value=calc.p.f}
 calc.p={f:f.value,t:t.value};const v=+$('veh').value,tr=trip(),rt=$('trip')&&$('trip').value==='return';
 if($('go'))$('go').href=`booking.html?f=${f.value}&t=${t.value}&v=${v}`;
 if($('bd'))$('bd').innerHTML='';
 if(!tr){$('meta').textContent=mode==='dist'?'Enter the distance in km':'Custom route';$('amt').textContent=mode==='dist'?'–':'Request a quote';$('note').textContent=mode==='dist'?'Use the distance from your map app':'Choose "Custom distance" to price any trip';return}
 const q=quote({km:tr.km,minutes:tr.minutes,v,round:rt,wait:num('wait'),nights:num('nights')});
 $('meta').textContent=`About ${tr.km} km${rt?' each way':''} · ${dur(tr.minutes)}${rt?' each way':''}`;$('amt').textContent=money(q.total);$('note').textContent=rt?'All-inclusive, return trip':'All-inclusive, one way';
 if($('bd'))$('bd').innerHTML=q.lines.map(l=>`<li><span>${l[0]}</span><b>${money(l[1])}</b></li>`).join('')+`<li class="tot"><span>Total</span><b>${money(q.total)}</b></li>`;
 if($('cap'))cap();last=q};
calc.p={};var last=null;
if($('from')){
 const o=Object.entries(L).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 $('from').innerHTML=o;$('to').innerHTML=o;
 $('veh').innerHTML=VN.map((v,i)=>`<option value="${i}">${v.name} (1–${v.pax} pax, ${v.bags} bags)</option>`).join('');
 $('from').value=L[P.get('f')]?P.get('f'):'ebb';$('to').value=L[P.get('t')]?P.get('t'):'kla';if(VN[P.get('v')])$('veh').value=P.get('v');
 ['from','to','veh','trip','wait','nights','km'].forEach(i=>$(i)&&$(i).addEventListener('input',calc));
 document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
 if(P.get('m')==='dist'||P.get('f')==='other'||P.get('t')==='other')setMode('dist');else setMode('route');
}
function cap(){const v=VN[+$('veh').value],p=num('pax'),b=num('bags');$('cap').textContent=p>v.pax||b>v.bags?`${v.name} takes up to ${v.pax} passengers and ${v.bags} bags. Pick a larger vehicle or call dispatch.`:''}
// cars page: per-km rates, "from" prices and fare table
function carsUI(){
 document.querySelectorAll('.vr').forEach(e=>{const x=ratePerKm(VN[+e.dataset.v]);e.textContent=cur==='USD'?`USD ${x.toFixed(2)} per km`:`UGX ${(Math.round(x*PRICING.rate/50)*50).toLocaleString('en-US')} per km`});
 document.querySelectorAll('.vf').forEach(e=>{const q=quote({km:45,minutes:50,v:+e.dataset.v});e.textContent=money(q.total)});
 if($('ft')){const nm={ebb:'Airport',kla:'Kampala',jnj:'Jinja',muk:'Mukono',ent:'Entebbe town'};
  $('ft').innerHTML='<tbody>'+Object.entries(R).map(([k,r])=>{const[a,b]=k.split('-');return `<tr><td>${nm[a]} ⇄ ${nm[b]}<br><small style="color:var(--mute)">${r[0]} km · ${dur(r[1])}</small></td>${VN.map((_,v)=>`<td><b>${money(quote({km:r[0],minutes:r[1],v}).total)}</b></td>`).join('')}</tr>`}).join('')+'</tbody>'}}
document.querySelectorAll('.th').forEach(b=>b.onclick=()=>{const c=b.closest('.vcar');c.querySelector('.img').style.setProperty('--img',`url(../images/${b.dataset.i}.jpg)`);c.querySelectorAll('.th').forEach(x=>x.classList.toggle('on',x===b))});
document.querySelectorAll('.cur button').forEach(b=>b.onclick=()=>{cur=b.dataset.c;document.querySelectorAll('.cur button').forEach(x=>x.classList.toggle('on',x===b));calc();carsUI()});
carsUI();
// booking form
if($('bk')){
 const dt=$('dt'),pad=n=>String(n).padStart(2,'0'),m=new Date(Date.now()+LEAD*36e5);
 dt.min=`${m.getFullYear()}-${pad(m.getMonth()+1)}-${pad(m.getDate())}T${pad(m.getHours())}:${pad(m.getMinutes())}`;
 ['pax','bags'].forEach(i=>$(i).addEventListener('input',cap));cap();
 $('bk').onsubmit=e=>{e.preventDefault();const E=$('err');E.textContent='';
  if(!$('n').value.trim()||!/^\+?[0-9\s-]{9,16}$/.test($('p').value.trim())){E.textContent='Enter your name and a valid phone number, such as +256 700 000000.';return}
  if(!dt.value||dt.value<dt.min){E.textContent='Choose a pickup at least 3 hours from now. For sooner, call dispatch on +256 752 485 485.';return}
  if(!$('ok').checked){E.textContent='Tick the box to agree that your details go to WhatsApp.';return}
  const v=+$('veh').value,tr=trip(),rt=$('trip').value==='return',q=tr&&quote({km:tr.km,minutes:tr.minutes,v,round:rt,wait:num('wait'),nights:num('nights')});
  const where=mode==='dist'?`Custom trip, about ${tr?tr.km:'?'} km`:`${L[$('from').value]} to ${L[$('to').value]}`;
  const msg=`Hello Fun Fair Uganda, new booking request:\nName: ${$('n').value}\nPhone: ${$('p').value}\nPickup time: ${dt.value.replace('T',' ')} (Uganda time)\nTrip: ${where}${rt?' (return trip)':''}\nVehicle: ${VN[v].name}\nPassengers: ${$('pax').value}, bags: ${$('bags').value}\n`+(q?`Fare shown: USD ${q.total}\n`:'')+(num('wait')?`Waiting: ${num('wait')} h\n`:'')+(num('nights')?`Overnight stays: ${num('nights')}\n`:'')+($('a').value?`Pickup address: ${$('a').value}\n`:'')+($('d').value?`Drop-off address: ${$('d').value}\n`:'')+($('f').value?`Flight: ${$('f').value}\n`:'')+($('cs').checked?'Child seat needed\n':'')+($('x').value?`Notes: ${$('x').value}`:'');
  window.open(`https://wa.me/${WA}?text=`+encodeURIComponent(msg),'_blank','noopener')};
}
// gallery filter + lightbox
const figs=[...document.querySelectorAll('.gal figure')];
if(figs.length){
 let vis=figs,i=0;const lb=$('lb');
 document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('on',x===b));
  figs.forEach(f=>f.hidden=!(b.dataset.c==='all'||f.dataset.c.split(' ').includes(b.dataset.c)));vis=figs.filter(f=>!f.hidden)});
 const show=n=>{i=(n+vis.length)%vis.length;const im=vis[i].querySelector('img');$('lbi').src=im.src;$('lbi').alt=im.alt;$('lbc').textContent=vis[i].querySelector('figcaption').textContent};
 figs.forEach(f=>f.onclick=()=>{show(vis.indexOf(f));lb.classList.add('open');document.body.style.overflow='hidden'});
 const close=()=>{lb.classList.remove('open');document.body.style.overflow=''};
 $('lbx').onclick=close;$('lbp').onclick=()=>show(i-1);$('lbn').onclick=()=>show(i+1);lb.onclick=e=>{if(e.target===lb)close()};
 document.addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
}
