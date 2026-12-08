/* Menu, contact form, statement highlight and language switch for every page. */
(function(){
'use strict';
const $=i=>document.getElementById(i),mb=$('mb'),menu=$('menu'),hd=$('hd');
const tog=o=>{menu.hidden=!o;mb.textContent=o?'Close':'Menu';mb.setAttribute('aria-expanded',o);hd.style.color=o?'#140d4f':'';$('top').inert=o;document.querySelector('footer').inert=o;document.documentElement.style.overflow=o?'hidden':''};
mb.onclick=()=>tog(menu.hidden);
menu.addEventListener('click',e=>{if(e.target.closest('a'))tog(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){tog(false);mb.focus()}});
addEventListener('pageshow',()=>{if(!menu.hidden)tog(false)});

const say=document.querySelector('#say p');
if(say&&'IntersectionObserver'in window){const io=new IntersectionObserver(e=>say.classList.toggle('on',e[0].isIntersecting),{threshold:.6});io.observe(say)}else if(say)say.classList.add('on');

const f=$('f');
if(f)f.addEventListener('submit',async e=>{
  e.preventDefault();const b=f.querySelector('button'),fail=$('fail');fail.hidden=true;b.disabled=true;b.textContent='Sending';
  try{const r=await fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});if(!r.ok)throw 0;f.hidden=true;$('done').hidden=false;$('done').focus()}
  catch(x){fail.hidden=false;b.disabled=false;b.textContent='Send message'}
});

const lb=[...document.querySelectorAll('[data-lang-btn]')];
if(lb.length){const set=l=>{document.body.classList.toggle('lang-de',l==='de');document.body.classList.toggle('lang-en',l==='en');document.documentElement.lang=l;try{localStorage.setItem('servizions-lang',l)}catch(e){}lb.forEach(b=>b.setAttribute('aria-pressed',b.dataset.langBtn===l))};
  let l='de';try{l=localStorage.getItem('servizions-lang')||'de'}catch(e){}set(l==='en'?'en':'de');lb.forEach(b=>b.onclick=()=>set(b.dataset.langBtn))}
})();
