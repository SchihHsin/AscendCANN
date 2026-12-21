// node render.cjs <report.html> <empty staging folder> (playwright, sharp, Chrome)
// Render locally. Only the generated reader and page images belong in the Pages upload.
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');

const [source, work] = process.argv.slice(2);
const width = 1600, height = 900;
async function render(page) {
  await page.goto(pathToFileURL(path.resolve(source)).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, image => image.decode()));
  });
  await page.addStyleTag({content: [
    '#controls,#navDots,#toggle,#panel{display:none!important}',
    'html{scroll-behavior:auto!important;scroll-snap-type:none!important;scrollbar-width:none}',
    '*,*::before,*::after{transition:none!important;animation:none!important}'
  ].join('\n')});
  await page.waitForFunction(() => Array.from(document.querySelectorAll('[data-carousel]'))
    .every(track => track.querySelector('.is-active')));
  const slides = await page.locator('.slide').evaluateAll(nodes => nodes.map(s => ({
    id: s.id, dark: s.matches('.s-cover,.s-glow'),
    count: s.querySelector('[data-carousel]')?.children.length || 1
  })));
  if (!slides.length) throw Error('No report pages found');
  for (const [index, slide] of slides.entries()) {
    slide.frames = [];
    for (let frame = 0; frame < slide.count; frame++) {
      const links = await page.evaluate(async ({index, frame}) => {
        const el = document.querySelectorAll('.slide')[index];
        window.scrollTo(0, el.offsetTop);
        const track = el.querySelector('[data-carousel]');
        if (track) {
          const card = track.children[frame];
          track.scrollLeft = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
        }
        const tick = () => new Promise(r => requestAnimationFrame(r));
        await tick(); await tick(); await tick();
        if (Math.abs(el.getBoundingClientRect().top) > 1 ||
            (track && !track.children[frame].classList.contains('is-active'))) {
          throw Error('Wrong frame on ' + el.id + '/' + frame);
        }
        return Array.from(el.querySelectorAll('[data-go], a[href], .p21c-nav'), a => {
          const {x,y,width,height} = a.getBoundingClientRect();
          const rect = [x,y,width,height].map(n => +n.toFixed(2));
          const action = a.dataset.go || a.href || (a.matches('.p21c-prev') ? 'prev' : 'next');
          return {rect, action, label: a.getAttribute('aria-label') || a.textContent.trim()};
        });
      }, {index,frame});
      slide.links = links;
      const png = await page.screenshot({animations:'disabled'});
      const full = await sharp(png).webp({quality:94,smartSubsample:true,effort:3}).toBuffer();
      const id = createHash('sha256').update(full).digest('hex').slice(0,20);
      await fs.writeFile(path.join(work,'pages',id+'.webp'), full);
      if (!frame) {
        await sharp(png).resize(560).webp({quality:82}).toFile(path.join(work,'pages',id+'-s.webp'));
      }
      slide.frames.push(id);
    }
    console.log(index+1, slide.id, slide.frames.length, slide.links.length);
  }
  await fs.writeFile(path.join(work,'slides.json'), JSON.stringify(slides));
}

(async () => {
  await fs.mkdir(path.join(work,'pages'), {recursive:true});
  const browser = await chromium.launch({channel:'chrome'});
  try { await render(await browser.newPage({viewport:{width,height},deviceScaleFactor:2})); }
  finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode=1;});
