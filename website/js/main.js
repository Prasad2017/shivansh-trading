const WHATSAPP_NUMBER = '918605351801';
const PRODUCTS_PER_PAGE = 12;

let allProducts = [];
let categories = [];
let currentFilter = 'all';
let currentSearch = '';
let displayedCount = PRODUCTS_PER_PAGE;

const categoryImageClass = {
  'Pencils': 'pencils',
  'Pens': 'pens',
  'Notebooks': 'notebooks',
  'Geometry': 'geometry',
  'Colours': 'colours',
  'Markers': 'markers',
  'Erasers': 'erasers',
  'Glue & Adhesives': 'glue',
  'Art Supplies': 'art',
};

const featuredProductNames = [
  'Glitz Pencil',
  'Ignito Gel Pen 0.6 Box of 10',
  'Notebook student A4 Size single line 172p',
  'Geometry Box - GR8',
  '12 Colour Pencils',
  'Oil Pastel Set of 12',
  'Permanent Marker - Assorted Wallet of 4',
  'Glue Stick 15 g',
];

const heroSlides = [
  {
    title: 'PREMIUM STATIONERY',
    highlight: 'FOR EVERY NEED',
    text: 'Wide Range of School, Office & Art Supplies. Best Quality. Best Prices. Always.',
  },
  {
    title: 'WHOLESALE SUPPLY',
    highlight: 'FOR SCHOOLS & OFFICES',
    text: 'Bulk orders welcome. 384+ Faber-Castell products with competitive pricing across Maharashtra.',
  },
  {
    title: '100% GENUINE',
    highlight: 'FABER-CASTELL PRODUCTS',
    text: 'Authorised catalogue 2023-24. Proper GST invoicing and fast delivery across Pune.',
  },
];

let heroIndex = 0;

function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function enquireProduct(product) {
  const msg = `Hello Shivansh Trading Company,\n\nI would like to enquire about:\n\n*${product.name}*\nArticle No: ${product.articleNo}\nCategory: ${product.category}\n\nPlease share price and availability.`;
  window.open(whatsappLink(msg), '_blank');
}

function getImageClass(category) {
  return categoryImageClass[category] || 'default';
}

function getProductVisual(product) {
  if (product.image) {
    return `<img src="${product.image}" alt="${product.name}" loading="lazy" class="product-photo">`;
  }
  const cls = getImageClass(product.category);
  return productVisuals[cls] || productVisuals.default;
}

function createFeaturedCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card featured-card';
  const hasPhoto = !!product.image;
  card.innerHTML = `
    <div class="product-image featured-img${hasPhoto ? ' has-photo' : ''}">
      ${getProductVisual(product)}
    </div>
    <div class="product-info">
      <h3>${product.name}</h3>
      <span class="category-label">${product.category}</span>
      <button class="btn btn-outline-teal enquire-btn">
        ${WA_ICON}
        Enquire Now
      </button>
    </div>
  `;
  card.querySelector('.enquire-btn').addEventListener('click', () => enquireProduct(product));
  return card;
}

function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  const hasPhoto = !!product.image;
  card.innerHTML = `
    <div class="product-image ${getImageClass(product.category)}${hasPhoto ? ' has-photo' : ''}">
      ${getProductVisual(product)}
    </div>
    <div class="product-info">
      <h3>${product.name}</h3>
      <span class="category-label">${product.category}</span>
      <span class="article-no">Art. ${product.articleNo}</span>
      <button class="btn btn-outline-teal enquire-btn">
        ${WA_ICON}
        Enquire Now
      </button>
    </div>
  `;
  card.querySelector('.enquire-btn').addEventListener('click', () => enquireProduct(product));
  return card;
}

function getFilteredProducts() {
  return allProducts.filter(p => {
    const matchCategory = currentFilter === 'all' || p.category === currentFilter;
    const searchLower = currentSearch.toLowerCase();
    const matchSearch = !currentSearch ||
      p.name.toLowerCase().includes(searchLower) ||
      p.articleNo.includes(searchLower) ||
      p.category.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower);
    return matchCategory && matchSearch;
  });
}

function getFeaturedProducts() {
  const found = [];
  for (const name of featuredProductNames) {
    const p = allProducts.find(x => x.name === name) ||
      allProducts.find(x => x.name.toLowerCase().includes(name.toLowerCase().split(' ')[0]));
    if (p && !found.find(f => f.id === p.id)) found.push(p);
  }
  if (found.length < 8) {
    const extras = allProducts.filter(p => !found.find(f => f.id === p.id));
    found.push(...extras.slice(0, 8 - found.length));
  }
  return found.slice(0, 8);
}

function renderFeatured() {
  const container = document.getElementById('featured-products');
  if (!container) return;
  container.innerHTML = '';
  getFeaturedProducts().forEach(p => container.appendChild(createFeaturedCard(p)));
}

function renderProducts(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';
  const products = getFilteredProducts();
  const toShow = products.slice(0, displayedCount);

  if (toShow.length === 0) {
    container.innerHTML = '<p class="empty-msg">No products found. Try a different search or category.</p>';
    return;
  }

  toShow.forEach(p => container.appendChild(createProductCard(p)));

  const countEl = document.getElementById('product-count');
  if (countEl) {
    countEl.textContent = `Showing ${Math.min(displayedCount, products.length)} of ${products.length} products`;
  }

  const loadMoreBtn = document.getElementById('load-more');
  if (loadMoreBtn) {
    loadMoreBtn.style.display = displayedCount < products.length ? 'inline-flex' : 'none';
  }
}

function renderCategories() {
  const container = document.getElementById('categories-grid');
  if (!container) return;

  const displayOrder = ['Pencils', 'Pens', 'Notebooks', 'Geometry', 'Colours', 'Markers', 'Erasers', 'Glue & Adhesives', 'Art Supplies'];
  const displayCats = displayOrder.filter(c => categories.includes(c) || c === 'Erasers');

  container.innerHTML = '';
  displayCats.forEach(cat => {
    const card = document.createElement('div');
    card.className = `category-card${currentFilter === cat ? ' active' : ''}`;
    card.dataset.cat = cat;
    card.innerHTML = `
      <div class="category-icon">${categorySvgs[cat] || categorySvgs['Art Supplies']}</div>
      <h3>${cat}</h3>
    `;
    card.addEventListener('click', () => {
      if (cat === 'Erasers') {
        currentSearch = 'eraser';
        currentFilter = 'all';
        document.getElementById('search-input').value = 'eraser';
      } else {
        currentFilter = cat;
        currentSearch = '';
        document.getElementById('search-input').value = '';
      }
      displayedCount = PRODUCTS_PER_PAGE;
      document.querySelectorAll('.category-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const select = document.getElementById('category-filter');
      if (select) select.value = cat === 'Erasers' ? 'all' : cat;
      renderProducts('products-grid');
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
    });
    container.appendChild(card);
  });
}

function setupCategoryScroll() {
  const track = document.getElementById('categories-grid');
  const prev = document.getElementById('cat-prev');
  const next = document.getElementById('cat-next');
  if (!track) return;

  const scroll = (dir) => track.scrollBy({ left: dir * 200, behavior: 'smooth' });
  prev?.addEventListener('click', () => scroll(-1));
  next?.addEventListener('click', () => scroll(1));
}

function setupHeroCarousel() {
  const titleEl = document.getElementById('hero-title');
  const highlightEl = document.getElementById('hero-highlight');
  const textEl = document.getElementById('hero-text');
  const prev = document.getElementById('hero-prev');
  const next = document.getElementById('hero-next');
  const dots = document.getElementById('hero-dots');

  if (!titleEl) return;

  function showSlide(i) {
    heroIndex = (i + heroSlides.length) % heroSlides.length;
    const s = heroSlides[heroIndex];
    titleEl.textContent = s.title;
    highlightEl.textContent = s.highlight;
    textEl.textContent = s.text;
    dots?.querySelectorAll('button').forEach((d, idx) => d.classList.toggle('active', idx === heroIndex));
  }

  heroSlides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = i === 0 ? 'active' : '';
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => showSlide(i));
    dots?.appendChild(dot);
  });

  prev?.addEventListener('click', () => showSlide(heroIndex - 1));
  next?.addEventListener('click', () => showSlide(heroIndex + 1));

  setInterval(() => showSlide(heroIndex + 1), 7000);
}

function setupFilters() {
  const searchInput = document.getElementById('search-input');
  const categorySelect = document.getElementById('category-filter');

  if (searchInput) {
    let debounce;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        currentSearch = e.target.value;
        displayedCount = PRODUCTS_PER_PAGE;
        renderProducts('products-grid');
      }, 300);
    });
  }

  if (categorySelect) {
    categorySelect.innerHTML = '<option value="all">All Categories</option>';
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categorySelect.appendChild(opt);
    });
    categorySelect.addEventListener('change', (e) => {
      currentFilter = e.target.value;
      displayedCount = PRODUCTS_PER_PAGE;
      document.querySelectorAll('.category-card').forEach(c => c.classList.remove('active'));
      renderProducts('products-grid');
    });
  }

  document.getElementById('load-more')?.addEventListener('click', () => {
    displayedCount += PRODUCTS_PER_PAGE;
    renderProducts('products-grid');
  });
}

function setupNavigation() {
  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav');

  menuToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    nav.classList.toggle('open');
  });

  nav?.addEventListener('click', (e) => {
    if (e.target === nav) nav.classList.remove('open');
  });
  document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav a');
  const hero = document.getElementById('home');
  const header = document.getElementById('header');

  function updateHeaderOnScroll() {
    if (!header || !hero) return;

    const headerHeight = header.offsetHeight;
    const pastHero = window.scrollY >= hero.offsetHeight - headerHeight;

    header.classList.toggle('is-scrolled', window.scrollY > 10);
    header.classList.toggle('is-fixed', pastHero);
    document.body.style.paddingTop = pastHero ? `${headerHeight}px` : '';
  }

  window.addEventListener('scroll', () => {
    updateHeaderOnScroll();

    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 120) current = section.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  });

  updateHeaderOnScroll();
  window.addEventListener('resize', updateHeaderOnScroll);

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const msg = `Hello Shivansh Trading Company,\n\nName: ${form.name.value}\nPhone: ${form.phone.value}\nProduct Interest: ${form.product.value}\n\nMessage: ${form.message.value}`;
    window.open(whatsappLink(msg), '_blank');
    form.reset();
  });
}

async function init() {
  try {
    const res = await fetch('data/products.json');
    const data = await res.json();
    allProducts = data.products;
    categories = data.categories;

    const total = data.totalProducts + '+';
    document.getElementById('total-products') && (document.getElementById('total-products').textContent = total);
    document.getElementById('stat-products') && (document.getElementById('stat-products').textContent = total);

    renderCategories();
    renderFeatured();
    renderProducts('products-grid');
    setupCategoryScroll();
    setupHeroCarousel();
    setupFilters();
    setupNavigation();
  } catch (err) {
    console.error('Failed to load products:', err);
  }
}

document.addEventListener('DOMContentLoaded', init);
