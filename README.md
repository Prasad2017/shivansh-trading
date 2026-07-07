# Shivansh Trading Company Website

Premium stationery supplier website for Shivansh Trading Company, Pune.

## Features

- **382+ Faber-Castell products** extracted from Product Catalogue 2023-24 PDF
- Shop by category (Pencils, Pens, Notebooks, Geometry, Colours, Markers, Glue, Art Supplies)
- Product search and filtering
- WhatsApp enquiry integration
- Responsive design matching company branding

## Website Content

- `website/index.html`: main website with hero banner, navigation, featured products, category browsing, product search, bulk order and contact sections.
- `website/privacy-policy.html`: privacy policy page.
- `website/terms-and-conditions.html`: terms and conditions page.
- `website/css/styles.css`: site styling and responsive layout.
- `website/js/main.js`: product rendering, search, filters, and interactive behavior.
- `website/js/icons.js`: icon mapping for categories and UI elements.
- `website/data/products.json`: extracted Faber-Castell product data powering the catalogue.
- `website/images/products/`: extracted product images from the catalogue PDF.

## Run the Website Locally

Option 1: Open directly in a browser

- Open `website/index.html` in your browser.

Option 2: Run a simple local server

```bash
cd website
npx serve
```

Then visit http://localhost:3000

Alternative: use Python's built-in server

```bash
cd website
python -m http.server 3000
```

Then visit http://localhost:3000

## Company Details

- **Phone:** +91 8605351801
- **Email:** sawantp500@gmail.com
- **GSTIN:** 27EIHPS0716J1ZZ
- **Location:** Pune, Maharashtra

## Re-extract Products from PDF

```bash
node extract-pdf.js
node parse-products.js
node extract-product-images.js
node fill-missing-images.js
```

Product images are extracted from the catalogue PDF into `website/images/products/`.
