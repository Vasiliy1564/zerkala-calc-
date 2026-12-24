const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const domain = 'https://zerkalo-pro-stavropol.ru/';
const homepage = read('index.html');
const sitemap = read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

test('Every sitemap landing page is linked directly from the homepage', () => {
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.includes(domain));
  const links = new Set([...homepage.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map(m => new URL(m[1], domain).href));
  for (const url of urls) {
    if (url === domain) continue;
    assert.ok(url.startsWith(domain), url);
    assert.ok(links.has(url), 'Missing homepage link: ' + url);
    assert.ok(fs.existsSync(path.join(root, new URL(url).pathname.slice(1))), url);
  }
  assert.ok(read('robots.txt').includes('Sitemap: ' + domain + 'sitemap.xml'));
});

test('All explicitly sized homepage project WebP images use their actual dimensions', () => {
  const checkedSources = new Set(["assets/projects/black-frame-led-20261015.webp","assets/projects/gold-frame-led-20261015.webp","assets/projects/hallway-full-height-led-20261106.webp","assets/projects/white-frame-led-20261015.webp","assets/projects/round-composition.webp","assets/projects/hallway-light.webp","assets/projects/bathroom-dark.webp","assets/projects/bathroom-compact.webp","assets/projects/hallway-cloud-led-20261112.webp","assets/projects/hallway-warm.webp","assets/projects/hallway-loft.webp","assets/projects/living-room-full-height.webp"]);
  let checked = 0;
  for (const [tag] of homepage.matchAll(/<img\b[^>]*>/gi)) {
    const src = tag.match(/\bsrc="(assets\/projects\/[^"]+\.webp)"/i)?.[1];
    const w = Number(tag.match(/\bwidth="(\d+)"/)?.[1]);
    const h = Number(tag.match(/\bheight="(\d+)"/)?.[1]);
    if (!src || !checkedSources.has(src) || tag.includes('alt="Зеркало с LED-подсветкой в полный рост"')) continue;
    assert.ok(w > 0 && h > 0, "Missing dimensions: " + src);
    const b = fs.readFileSync(path.join(root, src));
    assert.equal(b.toString('ascii', 0, 4), 'RIFF', src);
    assert.equal(b.toString('ascii', 8, 12), 'WEBP', src);
    const kind = b.toString('ascii', 12, 16);
    let dimensions;
    if (kind === 'VP8X') dimensions = [1+b.readUIntLE(24,3), 1+b.readUIntLE(27,3)];
    else if (kind === 'VP8L') dimensions = [1+(b[21]|((b[22]&63)<<8)), 1+((b[22]>>6)|(b[23]<<2)|((b[24]&15)<<10))];
    else if (kind === 'VP8 ') dimensions = [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
    else assert.fail('Unknown WebP format: ' + src);
    assert.deepEqual([w,h], dimensions, src);
    checked++;
  }
  assert.ok(checked >= 14);
});
