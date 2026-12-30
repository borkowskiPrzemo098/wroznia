const $=s=>document.querySelector(s),D=window.DANE,cicho=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* nagłówek */
const gora=$('#gora'),ham=$('.ham'),pas=()=>gora.classList.toggle('pelna',scrollY>40);addEventListener('scroll',pas,{passive:true});pas();
const menu=o=>{gora.classList.toggle('otwarte',o);ham.setAttribute('aria-expanded',o)};ham.onclick=()=>menu(!gora.classList.contains('otwarte'));$('#menu').onclick=()=>menu(false);addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
/* karta dnia: jedna na dobę, zapamiętana w tej przeglądarce (ten sam zapis co na wroznia.pl) */
const KL='wr_daily_card_v1',dzis=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date()),W=$('#wachlarz'),O=$('#odkryta'),N=22;
for(let i=0;i<N;i++){const b=document.createElement('button');b.type='button';b.className='k';b.style.setProperty('--i',(i-(N-1)/2).toFixed(1));b.setAttribute('aria-label',`Karta ${i+1} z ${N}`);b.onclick=()=>wybierz(b);W.append(b)}
function wpisz(k){$('#d-img').src=`img/karty/${k[0]}.webp`;$('#d-img').alt=k[1];$('#d-n').textContent=k[1];$('#d-o').textContent=k[2]}
function pokaz(k,skad){wpisz(k);$('#d-przed').hidden=true;$('#d-po').hidden=false;O.setAttribute('aria-hidden','false');$('.dzien').classList.add('po');
  if(skad&&!cicho){const a=skad.getBoundingClientRect(),b=O.getBoundingClientRect();O.animate([{transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${skad.offsetWidth/b.width})`},{transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});setTimeout(()=>O.classList.add('obrot'),420)}else O.classList.add('obrot');
  if(k[3]&&!cicho){const v=document.createElement('video');Object.assign(v,{src:'img/karty/'+k[3],muted:true,loop:true,playsInline:true});v.setAttribute('aria-hidden','true');v.oncanplay=()=>v.classList.add('gra');$('.lico').append(v);setTimeout(()=>v.play().catch(()=>0),skad?1300:0)}}
function wybierz(b){const k=D.karty[Math.floor(Math.random()*D.karty.length)];try{localStorage.setItem(KL,JSON.stringify({date:dzis(),id:k[0]}))}catch{}b.style.visibility='hidden';pokaz(k,b);$('#d-n').focus({preventScroll:true})}
try{const z=JSON.parse(localStorage.getItem(KL)),k=z&&z.date===dzis()&&D.karty.find(k=>k[0]===z.id);if(k)pokaz(k)}catch{}
/* rozkłady */
const L=(s,m)=>`https://wroznia.pl/?service=${s}&mode=${m}#wr-order`;
function rozklad(){const v=$('[name=r]:checked').value,r=D.r[v];document.querySelectorAll('#r-foto img').forEach(i=>i.classList.toggle('jest',i.dataset.r===v));
  $('#r-o').textContent=r.o;$('#r-kropki').innerHTML=r.k.map((k,i)=>`<i style="left:${k[1]}%;top:${k[2]}%">${i+1}</i>`).join('');$('#r-p').innerHTML=r.p.map(p=>`<li>${p}</li>`).join('');$('#r-p').className='n'+v;
  $('#r-a b').textContent=r.a+'\u00a0zł';$('#r-b b').textContent=r.b+'\u00a0zł';$('#r-czas').textContent='Z rozmową, '+r.c.replace(/ /g,'\u00a0');$('#r-a').href=L(v,'individual');$('#r-b').href=L(v,'consultation')}
$('.wyb').onchange=rozklad;rozklad();
$('#r-p').onpointerover=e=>{const li=e.target.closest('li');if(li)[...$('#r-kropki').children].forEach((k,i)=>k.classList.toggle('na',i===[...li.parentNode.children].indexOf(li)))};$('#r-p').onpointerleave=()=>[...$('#r-kropki').children].forEach(k=>k.classList.remove('na'));
/* liczba życia */
$('#n-d').max=dzis();$('#n-f').onsubmit=e=>{e.preventDefault();const f=$('#n-d'),d=f.value;if(!d||!f.checkValidity()){$('#n-e').textContent='Wpisz pełną datę urodzenia, nie późniejszą niż dzisiejsza.';f.focus();return}$('#n-e').textContent='';
  const [r,m,g]=d.split('-');let c=[...(g+m+r)],s,w=[];do{s=c.reduce((a,b)=>a+ +b,0);w.push(c.join(' + ')+' = '+s);c=[...String(s)]}while(s>9);
  $('#n-l').textContent=s;$('#n-r').innerHTML=w.join('<br>');$('#n-o').textContent=D.liczby[s];$('#n-c').textContent=`Wynik dla daty ${g}.${m}.${r}`;if(!cicho)$('#n-l').animate([{opacity:.2,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:500,easing:'cubic-bezier(.2,.8,.2,1)'})};
/* stałe wysokości: najdłuższa treść wyznacza miejsce, więc strona nie skacze przy zmianie wyboru */
const lista=r=>r.p.map(p=>`<li>${p}</li>`).join('');
function miejsca(){const o=$('.opis'),k=o.cloneNode(true);k.removeAttribute('aria-live');k.style.cssText=`position:absolute;visibility:hidden;min-height:0;width:${o.offsetWidth}px`;o.after(k);let h=0;for(const v in D.r){k.children[0].textContent=D.r[v].o;k.children[1].className='n'+v;k.children[1].innerHTML=lista(D.r[v]);h=Math.max(h,k.offsetHeight)}k.remove();o.style.minHeight=h+24+'px';
  const n=$('#n-o'),t=n.textContent;n.style.minHeight='';h=0;for(const z of D.liczby.slice(1)){n.textContent=z;h=Math.max(h,n.offsetHeight)}n.textContent=t;n.style.minHeight=h+'px'}
let szer=0;const mierz=()=>{if(innerWidth!==szer){szer=innerWidth;miejsca()}};document.fonts.ready.then(miejsca);addEventListener('resize',mierz);miejsca();
