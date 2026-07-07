const fs = require('fs');
const { PDFParse } = require('pdf-parse');

async function run() {
  const buffer = fs.readFileSync('Product Catalogue 2023-24_Local.pdf');
  const parser = new PDFParse({ data: buffer });
  
  const info = await parser.getInfo({ parsePageInfo: true });
  console.log('Total pages:', info.total);
  
  const result = await parser.getText();
  fs.writeFileSync('catalogue-text.txt', result.text);
  console.log('Text length:', result.text.length);
  console.log('--- First 8000 chars ---');
  console.log(result.text.substring(0, 8000));
  
  await parser.destroy();
}

run().catch(err => console.error(err));
