const menu=document.getElementById('menu');
const nav=document.getElementById('nav-links');
const year=document.getElementById('year');

if(year) year.textContent=new Date().getFullYear();

if(menu && nav){
  menu.setAttribute('aria-expanded','false');
  menu.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',String(open));
    menu.textContent=open?'×':'☰';
  });
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded','false');
    menu.textContent='☰';
  }));
}

// Reveal sections as they enter the viewport.
const revealTargets=document.querySelectorAll('.section-head,.work h2,.project,.manifesto-content,.service,.studio-image,.studio-copy,.contact > *');
revealTargets.forEach((el,index)=>{
  el.classList.add('reveal');
  if(el.classList.contains('project')) el.style.transitionDelay=`${(index%3)*90}ms`;
});
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },{threshold:0.12,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach(el=>observer.observe(el));
}else{
  revealTargets.forEach(el=>el.classList.add('is-visible'));
}

// Reading progress indicator.
const progress=document.querySelector('.scroll-progress');
const updateProgress=()=>{
  if(!progress)return;
  const scrollable=document.documentElement.scrollHeight-window.innerHeight;
  const amount=scrollable>0?window.scrollY/scrollable*100:0;
  progress.style.transform=`scaleX(${amount/100})`;
};
window.addEventListener('scroll',updateProgress,{passive:true});
updateProgress();
