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

const hero = document.querySelector('header');
const trackLight = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
hero.addEventListener('pointermove', event => {
  if (!trackLight.matches || event.pointerType === 'touch') return;
  const bounds = hero.getBoundingClientRect();
  hero.style.setProperty('--spot-x', (event.clientX - bounds.left) + 'px');
  hero.style.setProperty('--spot-y', (event.clientY - bounds.top) + 'px');
});

const videoPanel = document.querySelector('#kroc-video');
const preview = videoPanel.querySelector('.preview');
function stopInline() {
  videoPanel.querySelector('iframe')?.remove();
  preview.hidden = false;
}

for (const paper of document.querySelectorAll('#paper article')) {
  const controls = paper.querySelectorAll('button[aria-controls]');
  for (const button of controls) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.classList.add('paper-panel');
    button.onclick = () => {
      panel.hidden = !panel.hidden;
      for (const control of controls) {
        if (control.getAttribute('aria-controls') === panel.id) {
          control.setAttribute('aria-expanded', String(!panel.hidden));
        }
      }
      paper.classList.toggle('expanded', !!paper.querySelector('.paper-panel:not([hidden])'));
      if (panel === videoPanel && panel.hidden) stopInline();
      if (panel === videoPanel && !panel.hidden) {
        panel.scrollIntoView({block: 'nearest'});
      }
    };
  }
  paper.addEventListener('click', event => {
    if (event.target.closest('a,button,.paper-panel,.citation-slot') || window.getSelection().toString()) return;
    paper.querySelector('.expand').click();
  });
}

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
for(const link of document.querySelectorAll('.play, .preview')){
  link.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||!player.showModal)return;
    event.preventDefault();
    stopInline();
    const frame=document.createElement('iframe');
    frame.title=link.getAttribute('aria-label');
    frame.allow='autoplay; fullscreen; picture-in-picture';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+link.dataset.video+'?autoplay=1&playsinline=1';
    if (link === preview) {
      preview.hidden = true;
      preview.after(frame);
      frame.focus({preventScroll:true});
      return;
    }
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
