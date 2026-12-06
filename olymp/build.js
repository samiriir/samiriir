// Build: src.html (+ img/*.webp, stone tile) -> index.html, one self-contained file.
// 1. Inline the stone tile and the hero photo as data: URIs.
// 2. Run the page once in Chromium with window.__BUILD=1 (the script stops before scroll effects)
//    and window.__PH = photo data, then copy the generated markup into the static HTML.
//    <html data-pre> tells the script not to render it again, so the page reads without JavaScript.
// Usage: node build.js   (needs Playwright; photo data in img/photos.json)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const dir = __dirname;
const meta = JSON.parse(fs.readFileSync(path.join(dir, 'img/photos.json'), 'utf8'));
const uri = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(dir, 'img', f)).toString('base64');
const PH = {};
for (const [k, v] of Object.entries(meta)) PH[k] = { ...v, uri: uri(k + '.webp') };

let src = fs.readFileSync(path.join(dir, 'src.html'), 'utf8')
  .replace('%%STONE%%', uri('stone.webp'))
  .replace('%%HERO%%', PH.hero.uri);

// symbol cards: photo + story per symbol, read by the page on first click
const st = JSON.parse(fs.readFileSync(path.join(dir, 'img/sym/text.json'), 'utf8'));
const sm = JSON.parse(fs.readFileSync(path.join(dir, 'img/sym/meta.json'), 'utf8'));
const SY = {};
for (const [k, v] of Object.entries(sm)) SY[k] = { u: uri('sym/' + v.f), w: v.w, h: v.h, id: v.id, d: st[k][0], c: st[k][1] };
src = src.replace('<!--sym-->', () => '<script type="application/json" id="symdata">' + JSON.stringify(SY).split('<').join('\\u003c') + '</script>');

const stage = src.replace('<!--main-->', '<script>window.__PH=' + JSON.stringify(PH) + '</script>');
const tmp = path.join(require('os').tmpdir(), 'olymp-stage.html');
fs.writeFileSync(tmp, stage);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/^https?:/, r => r.abort()); // no CDN needed for markup
  await p.addInitScript(() => { window.__BUILD = 1; });
  await p.goto('file://' + tmp);
  const ids = ['ring', 'h1', 'gods', 'pair', 'chips', 'panel', 'tbl', 'placeGrid'];
  const html = await p.evaluate(ids => Object.fromEntries(ids.map(i => [i, document.getElementById(i).innerHTML])), ids);
  await b.close();
  if (errs.length) { console.error('page errors:', errs); process.exit(1); }
  let out = src.replace('<html lang="ru">', '<html lang="ru" data-pre>');
  for (const id of ids) {
    const re = new RegExp('(<([a-z0-9]+)[^>]*\\sid="' + id + '"[^>]*>)([\\s\\S]*?)(</\\2>)');
    if (!re.test(out)) throw new Error('container not found: ' + id);
    out = out.replace(re, (m, open, tag, inner, close) => open + html[id] + close);
  }
  fs.writeFileSync(path.join(dir, 'index.html'), out);
  console.log('index.html', (out.length / 1024).toFixed(0) + ' KB');
})();
