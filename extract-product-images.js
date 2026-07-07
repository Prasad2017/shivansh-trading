const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');

const OUT_DIR = path.join('website', 'images', 'products');
const PDF_PATH = 'Product Catalogue 2023-24_Local.pdf';
const TEXT_PATH = 'catalogue-text.txt';
const PRODUCTS_JSON = path.join('website', 'data', 'products.json');

// Build page -> article numbers mapping from extracted text
function buildPageProductMap(text) {
  const pageMap = {};
  let currentPage = 1;
  const lines = text.split('\n');

  const productLineRe = /^(.+?)\t+(\d{4,7}\*+|\d{5,7})\t+(8901180\d+|400540\d+|693325\d+|1890118\d+)/;
  const altRe = /^(.+?)\s{2,}(\d{5,7})\s{2,}(8901180\d+|400540\d+|693325\d+)/;

  for (const line of lines) {
    const pageMatch = line.match(/^-- (\d+) of \d+ --$/);
    if (pageMatch) {
      currentPage = parseInt(pageMatch[1], 10);
      continue;
    }

    let m = line.match(productLineRe) || line.match(altRe);
    if (m) {
      const articleNo = m[2].replace(/\*/g, '0');
      if (!pageMap[currentPage]) pageMap[currentPage] = [];
      if (!pageMap[currentPage].includes(articleNo)) {
        pageMap[currentPage].push(articleNo);
      }
    }
  }
  return pageMap;
}

function isGoodProductImage(img) {
  const w = img.width || 0;
  const h = img.height || 0;
  if (w < 80 || h < 80) return false;
  if (w > 2000 && h > 2000) return false; // full page background
  return true;
}

function scoreImage(img) {
  const w = img.width || 0;
  const h = img.height || 0;
  const area = w * h;
  // Prefer medium-large product shots, not full page spreads
  if (w > 1600 && h > 1200) return area * 0.3;
  if (w > 1200 && h > 1200) return area * 0.5;
  return area;
}

async function extractPageImages(parser, pageNum) {
  try {
    const result = await parser.getImage({ partial: [pageNum], imageThreshold: 25 });
    const page = result.pages[0];
    return (page?.images || [])
      .filter(img => img.data && img.data.length > 1000 && isGoodProductImage(img))
      .sort((a, b) => scoreImage(b) - scoreImage(a));
  } catch {
    return [];
  }
}

async function run() {
  console.log('Building page-product map...');
  const text = fs.readFileSync(TEXT_PATH, 'utf8');
  const pageMap = buildPageProductMap(text);
  const productPages = Object.keys(pageMap).map(Number).filter(p => p >= 6);
  console.log('Product pages found:', productPages.length);

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const buffer = fs.readFileSync(PDF_PATH);
  const parser = new PDFParse({ data: buffer });

  const articleImages = {}; // articleNo -> filename
  let pagesProcessed = 0;

  for (const pageNum of productPages) {
    const articles = pageMap[pageNum];
    if (!articles?.length) continue;

    const images = await extractPageImages(parser, pageNum);
    if (!images.length) continue;

    pagesProcessed++;

    if (images.length === 1 || articles.length === 1) {
      const img = images[0];
      const fname = `${articles[0]}.png`;
      fs.writeFileSync(path.join(OUT_DIR, fname), img.data);
      articles.forEach(a => { articleImages[a] = fname; });
    } else {
      // Multiple images: assign top N images to N products in order
      const usable = images.slice(0, articles.length);
      articles.forEach((article, i) => {
        const img = usable[i] || usable[0];
        const fname = `${article}.png`;
        if (!fs.existsSync(path.join(OUT_DIR, fname))) {
          fs.writeFileSync(path.join(OUT_DIR, fname), img.data);
        }
        articleImages[article] = fname;
      });
    }

    if (pagesProcessed % 20 === 0) {
      console.log(`Processed ${pagesProcessed} pages, ${Object.keys(articleImages).length} images so far...`);
    }
  }

  await parser.destroy();

  // Update products.json
  const data = JSON.parse(fs.readFileSync(PRODUCTS_JSON, 'utf8'));
  let matched = 0;
  data.products = data.products.map(p => {
    const id = p.articleNo.replace(/\*/g, '0');
    const img = articleImages[id] || articleImages[p.articleNo];
    if (img) {
      matched++;
      return { ...p, image: `images/products/${img}` };
    }
    return p;
  });

  fs.writeFileSync(PRODUCTS_JSON, JSON.stringify(data, null, 2));

  console.log('\nDone!');
  console.log('Pages with images:', pagesProcessed);
  console.log('Products with images:', matched, '/', data.products.length);
  console.log('Images saved to:', OUT_DIR);
}

run().catch(console.error);
