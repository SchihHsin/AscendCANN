// Check the exact directory passed to Wrangler. The editable source and zip stay outside it.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {setTimeout: delay} = require('node:timers/promises');

const root = path.join(__dirname,'dist','site');
const read = file => fs.readFileSync(path.join(root,file));
const slides = JSON.parse(read('slides.json'));
const live = 'https://cann-usability.pages.dev/';

function checkOutput() {
  const source = fs.readFileSync(path.resolve(__dirname,'../../cann-usability-report-9843bcf8d586.html'),'utf8');
  const ids = [...source.matchAll(/<section\s+id="([^"]+)"\s+class="slide\b/g)].map(m=>m[1]);
  assert(ids.length > 0 && new Set(ids).size === ids.length, 'Invalid slide IDs');
  assert.deepEqual(slides.map(s=>s.id),ids,'Viewer order must match the source');
  const html = read('index.html').toString();
  assert(html.includes('id="deck"') && html.includes("load('slides.json')"));
  assert(!/<section\b|data:image|class="cv-author"/i.test(html), 'Source embedded in the reader');
  const files = ['_headers','index.html','slides.json'];
  for (const slide of slides) {
    assert(slide.frames.length && slide.frames.length === slide.count);
    for (const link of slide.links) {
      assert(['prev','next',...ids].includes(link.action) || link.action.startsWith('https://'),
        'Unresolved link on ' + slide.id);
    }
    for (const id of slide.frames) {
      assert.match(id,/^[0-9a-f]{20}$/);
      const name = 'pages/'+id+'.webp';
      const bytes = read(name);
      assert.equal(bytes.toString('ascii',8,12), 'WEBP');
      assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,20), id);
      files.push(name);
    }
    const thumb = 'pages/'+slide.frames[0]+'-s.webp';
    assert(read(thumb).length > 0);
    files.push(thumb);
  }
  const actual = fs.readdirSync(root,{recursive:true,withFileTypes:true})
    .filter(entry=>!entry.isDirectory())
    .map(entry=>{
      assert(entry.isFile());
      return path.relative(root,path.join(entry.parentPath,entry.name));
    });
  assert.deepEqual(actual.sort(),[...new Set(files)].sort(),'Unexpected or missing site files');
  console.log('Validated',slides.length,'slides and',actual.length,'public files');
}

async function checkLive() {
  // The dashboard may report success a few seconds before the production hostname updates.
  for (let attempt=0; ; attempt++) {
    try {
      for (const name of ['index.html','slides.json','pages/'+slides[0].frames[0]+'.webp']) {
        const data = execFileSync('curl',['-fsS','--max-time','15',live+(name==='index.html'?'':name)],
          {maxBuffer:10*1024*1024});
        assert(data.equals(read(name)), 'Production does not yet match ' + name);
      }
      console.log('Verified', live);
      return;
    } catch (err) {
      if (attempt >= 11) throw err;
      await delay(5000);
    }
  }
}
checkOutput();
if (process.argv.includes('--live')) checkLive().catch(err=>{console.error(err);process.exitCode=1;});
