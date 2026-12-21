// node pack.cjs <report.html> <staging folder from render.cjs> (jszip)
const fs = require('node:fs');
const path = require('node:path');
const JSZip = require('jszip');
const [source, folder] = process.argv.slice(2);
const sourceHtml = fs.readFileSync(source,'utf8');
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const staged = name => fs.readFileSync(path.join(folder,name));
const slides = JSON.parse(staged('slides.json'));
const zip = new JSZip();
const root = path.join(folder,'site');
fs.mkdirSync(path.join(root,'pages'), {recursive:true});
function add(name, data) {
  zip.file(name,data);
  fs.writeFileSync(path.join(root,name),data);
}
for (const slide of slides) {
  for (const id of slide.frames.concat(slide.frames[0]+'-s')) {
    const name = 'pages/'+id+'.webp';
    add(name, staged(name));
  }
}
const controls = sourceHtml.match(/<nav class="nav-dots"[\s\S]*?<\/div>/)[0];
const controlCSS = sourceHtml.match(/\.nav-dots\{[\s\S]*?\.ctrl-sep\{[^}]+\}/)[0];
add('index.html', '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1">'+
  sourceHtml.match(/<title>.*?<\/title>/)[0] +
  '<style>'+ controlCSS + '\n'+read('reader.css')+'</style></head><body>'+
  '<p id="notice" role="status">请通过原网址在线查看报告</p>'+
  '<main id="deck" hidden></main>'+controls.replace('01 / 31','')+
  '<script type="module">'+read('reader.js')+'</script></body></html>');
add('slides.json',JSON.stringify(slides));
add('_headers', [
  '/*','  Cache-Control: private, no-store','  X-Robots-Tag: noindex, noarchive, noimageindex',
  '  Cross-Origin-Resource-Policy: same-origin','  ! Access-Control-Allow-Origin',
  "  Content-Security-Policy: default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; object-src 'none'; base-uri 'none'"
].join('\n')+'\n');
zip.generateAsync({type:'nodebuffer'}).then(bytes => {
  fs.writeFileSync(path.join(folder,'cann-reader.zip'),bytes);
  console.log(slides.length+' slides, '+bytes.length+' bytes');
});
