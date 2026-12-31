const menu = [...document.querySelectorAll('nav a')];
const sections = menu.slice(1).map(a => document.querySelector(a.hash));
function highlight() {
  document.querySelector(".back").hidden=window.scrollY<380;
  let active = 0;
  sections.forEach((section,i) => {
    if (section.getBoundingClientRect().top <= 125) active = i+1;
  });
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight-2) active = 3;
  menu.forEach((link,i) => {
    if (i===active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
highlight();

document.querySelectorAll('.actions button').forEach(button=>{
  button.onclick=()=>{
    const panel=document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden=!panel.hidden;
    button.setAttribute('aria-expanded',String(!panel.hidden));
  };
});
for (const copy of document.querySelectorAll('.copy')) {
copy.onclick=async()=>{
  const bib=copy.parentElement.querySelector('pre');
  try{
    await navigator.clipboard.writeText(bib.innerText);
    copy.textContent='Copied ✓';
  }catch{
    getSelection().selectAllChildren(bib);
    copy.textContent='Selected · Ctrl/Cmd+C';
  }
  setTimeout(()=>copy.textContent='Copy BibTeX',2200);
};

}
const player=document.querySelector('dialog');
for(const link of document.querySelectorAll('.play')){
  link.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||!player.showModal)return;
    event.preventDefault();
    const frame=document.createElement('iframe');
    frame.title=link.querySelector('h3').textContent;
    frame.allow='autoplay; fullscreen; picture-in-picture';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+link.dataset.video+'?autoplay=1&playsinline=1';
    player.querySelector('a').href=link.href;
    player.append(frame);
    player.showModal();
  };
}
player.querySelector('button').onclick=()=>player.close();
player.onclick=e=>{if(e.target===player)player.close()};
player.onclose=()=>player.querySelector('iframe')?.remove();

if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('section').forEach(section=>observer.observe(section));
}

for (const slot of document.querySelectorAll('.citation-slot')) {
  const count = slot.querySelector('.cited');
  const reveal = slot.querySelector('button');
  if (!count || count.hidden) continue;
  reveal.hidden = false;
  reveal.onclick = () => {
    reveal.hidden = true;
    slot.classList.add('revealed');
    if (reveal.matches(':focus-visible')) count.focus({preventScroll: true});
  };
}
