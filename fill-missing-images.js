const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');

const OUT_DIR = path.join('website', 'images', 'products');
const PRODUCTS_JSON = path.join('website', 'data', 'products.json');
const TEXT_PATH = 'catalogue-text.txt';

function buildPageProductMap(text) {
  const pageMap = {};
  let currentPage = 1;
  for (const line of text.split('\n')) {
    const pm = line.match(/^-- (\d+) of \d+ --$/);
    if (pm) { currentPage = +pm[1]; continue; }
    const m = line.match(/^(.+?)\t+(\d{4,7}\*+|\d{5,7})\t+(8901180\d+|400540\d+|693325\d+|1890118\d+)/) ||
                line.match(/^(.+?)\s{2,}(\d{5,7})\s{2,}(8901180\d+|400540\d+|693325\d+)/);
    if (m) {
      const article = m[2].replace(/\*/g, '0');
      (pageMap[currentPage] ||= []).push(article);
    }
  }
  return pageMap;
}

function isGood(img) {
  const w = img.width || 0, h = img.height || 0;
  return w >= 80 && h >= 80 && !(w > 2000 && h > 2000);
}

function score(img) {
  const area = (img.width || 0) * (img.height || 0);
  if ((img.width || 0) > 1600) return area * 0.3;
  return area;
}

async function getImages(parser, pageNum) {
  for (const p of [pageNum, pageNum - 1, pageNum + 1]) {
    if (p < 1) continue;
    try {
      const r = await parser.getImage({ partial: [p], imageThreshold: 25 });
      const imgs = (r.pages[0]?.images || []).filter(i => i.data && i.data.length > 1000 && isGood(i));
      if (imgs.length) return imgs.sort((a, b) => score(b) - score(a));
    } catch { /* skip */ }
  }
  return [];
}

async function run() {
  const text = fs.readFileSync(TEXT_PATH, 'utf8');
  const pageMap = buildPageProductMap(text);
  const articleToPage = {};
  for (const [pg, arts] of Object.entries(pageMap)) {
    arts.forEach(a => { articleToPage[a] = +pg; });
  }

  const data = JSON.parse(fs.readFileSync(PRODUCTS_JSON, 'utf8'));
  const missing = data.products.filter(p => !p.image);
  console.log('Missing images:', missing.length);

  const parser = new PDFParse({ data: fs.readFileSync('Product Catalogue 2023-24_Local.pdf') });
  let filled = 0;

  for (const product of missing) {
    const id = product.articleNo.replace(/\*/g, '0');
    const page = articleToPage[id] || articleToPage[product.articleNo];
    if (!page) continue;

    const images = await getImages(parser, page);
    if (!images.length) continue;

    const img = images[0];
    const fname = `${id}.png`;
    const fpath = path.join(OUT_DIR, fname);
    if (!fs.existsSync(fpath)) fs.writeFileSync(fpath, img.data);
    product.image = `images/products/${fname}`;
    filled++;
  }

  await parser.destroy();
  fs.writeFileSync(PRODUCTS_JSON, JSON.stringify(data, null, 2));
  console.log('Filled', filled, 'more images. Total with images:', data.products.filter(p => p.image).length);
}

run().catch(console.error);
