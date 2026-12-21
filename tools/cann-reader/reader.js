const byId = id => document.getElementById(id);
const deck = byId('deck'), notice = byId('notice');
const dots = byId('navDots'), controls = byId('controls');
const prev = byId('prevBtn'), next = byId('nextBtn'), full = byId('fsBtn');
deck.replaceChildren();
dots.replaceChildren();
deck.hidden = true;
notice.hidden = false;
notice.textContent = '请通过原网址在线查看报告';

async function load(url) {
  const response = await fetch(url, {mode:'same-origin',cache:'no-store'});
  if (!response.ok) throw Error('Load failed');
  return response;
}

if (location.origin === 'https://cann-usability.pages.dev' ||
    ['127.0.0.1','localhost'].includes(location.hostname)) {
  notice.textContent = '正在加载报告…';
  load('slides.json').then(r => r.json()).then(start).catch(() => {
    notice.textContent = '报告加载失败，请刷新重试';
    notice.hidden = false;
  });
}

function start(pages) {
  const pad = n => String(n).padStart(2,'0');
  const legacy = {p17l:'p17',p17a:'p18',p18b:'p18',p21b:'p23b'};
  function fromHash() {
    const key = location.hash.slice(1);
    if (/^\d+$/.test(key) && +key >= 1 && +key <= pages.length) return +key-1;
    return Math.max(0,pages.findIndex(p => p.id === (legacy[key] || key)));
  }
  let current = fromHash(), overview = false;
  const title = i => pad(i+1)+' / '+pad(pages.length);
  const nearby = new Set();

  // Canvas pixels are not part of the saved HTML. Keep full-size buffers only near the viewport.
  async function paint(i) {
    const p = pages[i], canvas = p.canvas;
    const id = overview ? p.frames[0]+'-s' : p.frames[p.active];
    if (p.request === id) return;
    p.request = id;
    p.frame.querySelector('.retry')?.remove();
    try {
      const response = await load('pages/'+id+'.webp');
      const bitmap = await createImageBitmap(await response.blob());
      if (p.request === id) {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d',{alpha:false}).drawImage(bitmap,0,0);
      }
      bitmap.close();
    } catch {
      if (p.request !== id) return;
      p.request = null;
      const retry = document.createElement('button');
      retry.className = 'retry';
      retry.textContent = '加载失败，点击重试';
      retry.onclick = () => paint(i);
      p.frame.append(retry);
    }
  }

  function carousel(i,delta) {
    const p = pages[i];
    p.active = Math.max(0,Math.min(p.frames.length-1, p.active+delta));
    p.frame.querySelector('.prev').disabled = p.active === 0;
    p.frame.querySelector('.next').disabled = p.active === p.frames.length-1;
    paint(i);
  }

  function addLink(i, {action,rect,label}) {
    const external = action.startsWith('https://');
    const el = document.createElement(external ? 'a' : 'button');
    const [x,y,w,h] = rect;
    Object.assign(el.style,{left:x/16+'%', top:y/9+'%', width:w/16+'%', height:h/9+'%'});
    el.setAttribute('aria-label',label);
    if (external) {
      el.href = action;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    } else if (action === 'prev' || action === 'next') {
      el.className = action;
      el.disabled = action === 'prev';
      el.onclick = () => carousel(i,action === 'prev' ? -1 : 1);
    } else {
      el.onclick = () => go(pages.findIndex(p => p.id === action));
    }
    pages[i].frame.append(el);
  }

  pages.forEach((p,i) => {
    p.active = 0;
    p.section = document.createElement('section');
    p.section.className = 'slide';
    p.section.dataset.index = i;
    p.section.setAttribute('aria-label', title(i));
    p.frame = document.createElement('div');
    p.frame.className = 'frame';
    p.frame.dataset.page = title(i);
    p.canvas = document.createElement('canvas');
    p.canvas.width = p.canvas.height = 1;
    p.frame.append(p.canvas);
    p.section.append(p.frame);
    deck.append(p.section);
    p.links.forEach(link => addLink(i,link));
    p.section.onclick = () => { if (overview) go(i); };
    if (p.frames.length > 1) {
      let x, y;
      p.frame.addEventListener('touchstart',e => {
        x = e.touches[0].clientX; y = e.touches[0].clientY;
      }, {passive:true});
      p.frame.addEventListener('touchend',e => {
        const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
        if (Math.abs(dx) > Math.max(40,Math.abs(dy))) carousel(i,dx<0 ? 1 : -1);
      });
    }
    p.dot = document.createElement('button');
    p.dot.className = 'nav-dot';
    p.dot.title = title(i);
    p.dot.onclick = () => go(i);
    dots.append(p.dot);
  });

  function update(i) {
    pages[current].dot.classList.remove('active');
    current = i;
    pages[i].dot.classList.add('active');
    byId('counter').textContent = title(i);
    prev.disabled = i === 0;
    next.disabled = i === pages.length-1;
    document.body.classList.toggle('on-dark',pages[i].dark || overview);
    if (!overview) history.replaceState(null,'','#'+(i+1));
  }

  function go(i, smooth = false) {
    if (i < 0 || i >= pages.length) return;
    if (overview) {
      overview = false;
      deck.classList.remove('overview');
      nearby.forEach(j => { if (Math.abs(j-i) < 2) paint(j); });
    }
    paint(i);
    deck.scrollTo({top:pages[i].section.offsetTop, behavior:smooth?'smooth':'instant'});
    if (!smooth) update(i);
  }
  function toggleOverview() {
    if (overview) return go(current);
    overview = true;
    deck.classList.add('overview');
    nearby.forEach(paint);
    pages[current].section.scrollIntoView({block:'center'});
  }
  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }
  prev.onclick = () => go(current-1,!overview);
  next.onclick = () => go(current+1,!overview);
  byId('ovBtn').onclick = toggleOverview;
  full.onclick = toggleFull;
  document.addEventListener('fullscreenchange',() => {
    full.title = document.fullscreenElement ? '退出全屏 F' : '全屏 F';
  });
  document.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (['ArrowDown','ArrowRight','PageDown',' '].includes(e.key)) next.click();
    else if (['ArrowUp','ArrowLeft','PageUp'].includes(e.key)) prev.click();
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(pages.length-1);
    else if (e.key.toLowerCase() === 'o') toggleOverview();
    else if (e.key.toLowerCase() === 'f') toggleFull();
    else if (e.key === 'Escape' && overview) go(current);
    else return;
    e.preventDefault();
  });
  document.addEventListener('mousemove',e => {
    controls.classList.toggle('show',e.clientY > innerHeight-120);
    dots.classList.toggle('show',e.clientX > innerWidth-120);
  });
  document.addEventListener('mouseleave',() => {
    controls.classList.remove('show');
    dots.classList.remove('show');
  });
  deck.oncontextmenu = e => { if (e.target.tagName === 'CANVAS') e.preventDefault(); };
  deck.addEventListener('scroll',() => {
    if (overview) return;
    const i = Math.round(deck.scrollTop/deck.clientHeight);
    if (i !== current && pages[i]) update(i);
  },{passive:true});
  window.addEventListener('hashchange',() => go(fromHash()));
  window.addEventListener('resize',() => {if (!overview) go(current);});
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const i = +entry.target.dataset.index, p = pages[i];
      if (entry.isIntersecting) { nearby.add(i); paint(i); }
      else {
        nearby.delete(i);
        p.request = null;
        p.canvas.width = p.canvas.height = 1;
      }
    }
  }, {root:deck, rootMargin:'90% 0px'});
  notice.hidden = true;
  deck.hidden = false;
  go(current);
  pages.forEach(p => observer.observe(p.section));
}
