const menu = [...document.querySelectorAll('nav a')];
const sections = menu.slice(1).map(a => document.querySelector(a.hash));
function highlight() {
  document.querySelector(".back").classList.toggle("on", scrollY > 500);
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

for (const paper of document.querySelectorAll('#paper article')) {
  const controls = paper.querySelectorAll('button[aria-controls]');
  for (const button of controls) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (panel.hidden) {
      const slide = document.createElement('div');
      slide.className = 'paper-panel';
      const inner = document.createElement('div');
      panel.before(slide);
      slide.append(inner);
      inner.append(panel);
      panel.hidden = false;
      slide.inert = true;
    }
    const slide = panel.closest('.paper-panel');
    button.onclick = () => {
      if (paper.id === 'kroc-2027') {
        for (const other of paper.querySelectorAll('.paper-panel.open')) {
          if (other === slide) continue;
          other.classList.remove('open');
          other.inert = true;
          for (const item of controls) {
            if (other.contains(document.getElementById(item.getAttribute('aria-controls')))) {
              item.setAttribute('aria-expanded','false');
            }
          }
        }
      }
      const open = slide.classList.toggle('open');
      slide.inert = !open;
      if (open && paper.id === 'kroc-2027') {
        requestAnimationFrame(async () => {
          await Promise.allSettled(slide.getAnimations().map(a => a.finished));
          if (slide.inert) return;
          const top = paper.querySelector('.actions').getBoundingClientRect().top;
          const bottom = panel.getBoundingClientRect().bottom + 20;
          const ceiling = document.querySelector('nav').offsetHeight + 14;
          if (bottom > innerHeight && top > ceiling) {
            window.scrollBy({top: Math.min(top - ceiling, bottom - innerHeight)});
          }
        });
      }
      for (const control of controls) {
        if (control.getAttribute('aria-controls') === panel.id) {
          control.setAttribute('aria-expanded', String(open));
        }
      }
      paper.classList.toggle('expanded', !!paper.querySelector('.paper-panel.open'));
    };
  }
  paper.addEventListener('click', event => {
    if (event.target.closest('a,button,.paper-panel,.citation-slot') || window.getSelection().toString()) return;
    paper.querySelector('.paper-title').click();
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
for(const link of document.querySelectorAll('.play')){
  link.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||!player.showModal)return;
    event.preventDefault();
    const frame=document.createElement('iframe');
    frame.title=link.getAttribute('aria-label');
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

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if ('IntersectionObserver' in window && motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  for (const el of document.querySelectorAll('section h2, .demos > div, section article')) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('waiting');
    observer.observe(el);
  }
  motion.addEventListener('change', () => {
    observer.disconnect();
    document.querySelectorAll('.waiting').forEach(el => el.classList.remove('waiting'));
  }, {once:true});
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

const replay = document.querySelector('.replay');
replay.onclick = () => {
  for (const mark of document.querySelectorAll('.track i')) {
    for (const animation of mark.getAnimations()) { animation.currentTime = 0; animation.play(); }
  }
};
if (location.hash === '#kroc-2027' && new URLSearchParams(location.search).has('results')) {
  document.querySelector('#kroc-2027 .paper-title').click();
  document.querySelector('#kroc-2027').scrollIntoView({behavior:'instant'});
}
const rate = document.querySelector('#rate');
function updateBudget(){
  const ms = 1000 / Number(rate.value);
  const chart = rate.closest('.latency');
  chart.style.setProperty('--budget', (ms / 40 * 100) + '%');
  chart.querySelector('output').textContent = Number(ms.toFixed(1)) + ' ms per cycle at ' + rate.value + ' Hz';
}
rate.addEventListener('change',updateBudget);
updateBudget();
