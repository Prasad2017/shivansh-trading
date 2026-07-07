const fs = require('fs');

const text = fs.readFileSync('catalogue-text.txt', 'utf8');
const lines = text.split('\n');

const products = [];
let currentCategory = 'General';
let currentSubCategory = '';

const categoryMap = {
  'PLAYING & LEARNING': 'Art Supplies',
  'Writing Pencils': 'Pencils',
  'Writing Pens': 'Pens',
  'Markers': 'Markers',
  'Notebooks': 'Notebooks',
  'Geometry': 'Geometry',
  'Glue Stick': 'Glue & Adhesives',
  'Colour Pencils': 'Colours',
  'Wax Crayons': 'Colours',
  'Oil Pastels': 'Colours',
  'Connector Pens': 'Pens',
  'Connector Brush Pens': 'Markers',
  'Gift Sets': 'Art Supplies',
  'Drawing Books': 'Notebooks',
  'School Stationery': 'Art Supplies',
  'Modelling Dough': 'Art Supplies',
  'Modelling Clay': 'Art Supplies',
  'Tempera Paint': 'Art Supplies',
  'Watercolour Pencils': 'Colours',
  'Bi-Colour Pencils': 'Colours',
  'Black Edition Colour Pencils': 'Colours',
  'Connector Pens & Fibre-tip Colour Markers': 'Markers',
  'Paint Brush': 'Art Supplies',
  'Erasers': 'Erasers',
  'Sharpeners': 'Art Supplies',
  'Rulers': 'Geometry',
  'Geometry Box': 'Geometry',
  'Ball Pens': 'Pens',
  'Gel Pens': 'Pens',
  'Mechanical Pencils': 'Pencils',
  'Highlighters': 'Markers',
  'Whiteboard Markers': 'Markers',
  'Permanent Markers': 'Markers',
  'Fineliner': 'Pens',
  'Technical Pens': 'Pens',
};

const sectionHeaders = [
  'Early Age Crayons', 'Modelling Dough', 'Tempera Paint', 'Modelling Clay',
  'Regular Wax Crayons', 'Oil Pastels', 'Connector Pens', 'Connector Brush Pen',
  'Colour Pencils', 'Bi-Colour Pencils', 'Watercolour Pencils', 'Black Edition Colour Pencils',
  'Gift Sets', 'Drawing Books', 'Glue Stick', 'Tack-It', 'Writing Pencils', 'Notebooks',
  'Geometry Box', 'Geometry Compass', 'Writing Clip Boards', 'Erasers', 'Sharpeners',
  'Ball Pens', 'Gel Pens', 'Fineliner', 'Markers', 'Highlighters', 'Whiteboard Markers',
  'Permanent Markers', 'Mechanical Pencils', 'Rulers', 'School Stationery',
  'Paint Brush Singles', 'Flat Tri-Grip Paintbrushes', 'Round Tri-Grip Paintbrushes',
];

// Regex for product rows with barcode
const productRegex = /^(.+?)\t+(\d{4,7}\*+|\d{5,7})\t+(8901180\d+|400540\d+|693325\d+|1890118\d+)\t+(.+?)(?:\t+([\d\-]+))?(?:\t+([\d\-]+))?$/;

for (const line of lines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('--')) continue;

  if (trimmed === 'PLAYING & LEARNING') {
    currentCategory = 'Art Supplies';
    continue;
  }

  for (const header of sectionHeaders) {
    if (trimmed === header || trimmed.startsWith(header + ' ') && trimmed.length < 60) {
      currentSubCategory = header;
      if (categoryMap[header]) currentCategory = categoryMap[header];
      break;
    }
  }

  if (categoryMap[trimmed]) {
    currentCategory = categoryMap[trimmed];
    currentSubCategory = trimmed;
    continue;
  }

  const match = trimmed.match(productRegex);
  if (match) {
    const [, name, articleNo, barcode, description, inner, shipper] = match;
    if (name.includes('Product') && name.includes('Article')) continue;
    
    products.push({
      id: articleNo.replace(/\*/g, '0'),
      name: name.trim(),
      articleNo: articleNo.trim(),
      barcode: barcode.trim(),
      description: description.trim(),
      inner: inner?.trim() || '-',
      shipper: shipper?.trim() || '-',
      category: currentCategory,
      subCategory: currentSubCategory || currentCategory,
    });
    continue;
  }

  // Alternate pattern without tabs - space separated with barcode
  const altMatch = trimmed.match(/^(.+?)\s{2,}(\d{5,7})\s{2,}(8901180\d+|400540\d+|693325\d+)\s{2,}(.+?)(?:\s{2,}([\d\-]+))?(?:\s{2,}([\d\-]+))?$/);
  if (altMatch) {
    const [, name, articleNo, barcode, description, inner, shipper] = altMatch;
    if (!name.includes('Product') && !products.find(p => p.articleNo === articleNo)) {
      products.push({
        id: articleNo,
        name: name.trim(),
        articleNo: articleNo.trim(),
        barcode: barcode.trim(),
        description: description.trim(),
        inner: inner?.trim() || '-',
        shipper: shipper?.trim() || '-',
        category: currentCategory,
        subCategory: currentSubCategory || currentCategory,
      });
    }
  }
}

// Deduplicate by article number
const seen = new Set();
const unique = products.filter(p => {
  if (seen.has(p.articleNo)) return false;
  seen.add(p.articleNo);
  return true;
});

// Build categories
const categories = {};
unique.forEach(p => {
  if (!categories[p.category]) categories[p.category] = [];
  categories[p.category].push(p);
});

const output = {
  company: 'Shivansh Trading Company',
  catalogue: 'Faber-Castell Product Catalogue 2023-24',
  totalProducts: unique.length,
  categories: Object.keys(categories).sort(),
  products: unique,
};

fs.writeFileSync('website/data/products.json', JSON.stringify(output, null, 2));
console.log('Extracted', unique.length, 'products');
console.log('Categories:', Object.keys(categories).sort().join(', '));

// Featured products - pick well-known items matching mockup
const featuredNames = [
  'Glitz', 'Ignito', 'Notebook', 'Geometry Box', 'Colour Pencil', 'Oil Pastel',
  'Permanent Marker', 'Glue Stick', 'Connector Pen', 'Watercolour', 'Ball Pen',
  'Gel Pen', 'Highlighter', 'Mechanical Pencil', 'Wax Crayon', 'Modelling Dough'
];
const featured = unique.filter(p => 
  featuredNames.some(n => p.name.toLowerCase().includes(n.toLowerCase()))
).slice(0, 16);

console.log('Featured:', featured.map(p => p.name).join(', '));
