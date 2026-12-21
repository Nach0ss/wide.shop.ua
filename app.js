const categories = [
  { id: 'power', name: 'Енергонезалежність', icon: 'battery-charging' },
  { id: 'computers', name: 'Ноутбуки та комп’ютери', icon: 'laptop' },
  { id: 'phones', name: 'Смартфони й аксесуари', icon: 'smartphone' },
  { id: 'gaming', name: 'Товари для геймерів', icon: 'gamepad-2' },
  { id: 'home-tech', name: 'Побутова техніка', icon: 'washing-machine' },
  { id: 'home', name: 'Товари для дому', icon: 'house' },
  { id: 'audio', name: 'Аудіо та навушники', icon: 'headphones' },
  { id: 'sport', name: 'Спорт і відпочинок', icon: 'dumbbell' },
  { id: 'style', name: 'Одяг та аксесуари', icon: 'shirt' },
  { id: 'beauty', name: 'Краса та здоров’я', icon: 'sparkles' },
  { id: 'kids', name: 'Для дітей', icon: 'baby' },
];

const products = [
  { id: 'buds', name: 'Бездротові навушники Soundcore Space One', category: 'audio', price: 3899, oldPrice: 4599, rating: 4.8, reviews: 128, image: 'photo-1505740420928-5e560c06d30e', badge: 'WIDE вибір', delivery: 'Безплатна доставка' },
  { id: 'sneakers', name: 'Кросівки New Balance 530 для щодня', category: 'style', price: 4299, oldPrice: 5199, rating: 4.9, reviews: 86, image: 'photo-1542291026-7eec264c27ff', badge: '−17%', delivery: 'Завтра у тебе' },
  { id: 'watch', name: 'Смартгодинник для активного дня', category: 'phones', price: 2799, oldPrice: 3399, rating: 4.7, reviews: 214, image: 'photo-1523275335684-37898b6baf30', badge: 'Хіт', delivery: 'Безплатна доставка' },
  { id: 'speaker', name: 'Портативна Bluetooth колонка JBL Flip', category: 'audio', price: 3199, oldPrice: 3799, rating: 4.8, reviews: 179, image: 'photo-1608043152269-423dbba4e7e1', badge: 'WIDE вибір', delivery: 'Завтра у тебе' },
  { id: 'camera', name: 'Миттєва камера для яскравих моментів', category: 'phones', price: 3499, oldPrice: null, rating: 4.6, reviews: 64, image: 'photo-1516035069371-29a1b244cc32', badge: 'Новинка', delivery: 'Безплатна доставка' },
  { id: 'laptop', name: 'Ноутбук Lenovo IdeaPad Slim 3 15', category: 'computers', price: 23999, oldPrice: 26999, rating: 4.9, reviews: 203, image: 'photo-1496181133206-80ce9b88a853', badge: '−11%', delivery: 'Завтра у тебе' },
  { id: 'bag', name: 'Міська сумка через плече Everyday', category: 'style', price: 1499, oldPrice: 1899, rating: 4.7, reviews: 91, image: 'photo-1548036328-c9fa89d128fa', badge: 'WIDE вибір', delivery: 'Безплатна доставка' },
  { id: 'lamp', name: 'Настільна лампа з м’яким світлом', category: 'home', price: 1199, oldPrice: 1499, rating: 4.5, reviews: 43, image: 'photo-1507473885765-e6ed057f782c', badge: '−20%', delivery: 'Завтра у тебе' },
  { id: 'phone', name: 'Смартфон із яскравим AMOLED екраном', category: 'phones', price: 18499, oldPrice: 19999, rating: 4.8, reviews: 112, image: 'photo-1511707171634-5f897ff02aa9', badge: 'Хіт', delivery: 'Безплатна доставка' },
  { id: 'chair', name: 'Крісло для затишного робочого місця', category: 'home', price: 5699, oldPrice: 6299, rating: 4.6, reviews: 58, image: 'photo-1503602642458-232111445657', badge: 'WIDE вибір', delivery: 'Завтра у тебе' },
  { id: 'powerbank', name: 'Павербанк компактний 20 000 mAh', category: 'power', price: 1399, oldPrice: 1699, rating: 4.8, reviews: 151, image: 'photo-1609091839311-d5365f9ff1c5', badge: '−18%', delivery: 'Безплатна доставка' },
  { id: 'gamepad', name: 'Бездротовий геймпад для консолі', category: 'gaming', price: 2299, oldPrice: null, rating: 4.7, reviews: 75, image: 'photo-1605901309584-818e25960a8f', badge: 'Новинка', delivery: 'Завтра у тебе' },
  { id: 'blender', name: 'Блендер для смачних сніданків Daily', category: 'home-tech', price: 1899, oldPrice: 2299, rating: 4.6, reviews: 99, image: 'photo-1570222094114-d054a817e56b', badge: '−17%', delivery: 'Безплатна доставка' },
  { id: 'yoga', name: 'Килимок для йоги та розтяжки', category: 'sport', price: 899, oldPrice: null, rating: 4.7, reviews: 38, image: 'photo-1592432678016-e910b452f9a2', badge: 'WIDE вибір', delivery: 'Завтра у тебе' },
  { id: 'skincare', name: 'Масажер для обличчя з охолодженням', category: 'beauty', price: 799, oldPrice: 999, rating: 4.5, reviews: 53, image: 'photo-1570172619644-dfd03ed5d881', badge: '−20%', delivery: 'Безплатна доставка' },
  { id: 'kids', name: 'Конструктор для цікавих пригод', category: 'kids', price: 1299, oldPrice: null, rating: 4.9, reviews: 47, image: 'photo-1587654780291-39c9404d746b', badge: 'Подарунок', delivery: 'Завтра у тебе' },
];

const quickCategoryIds = ['phones', 'computers', 'audio', 'home-tech', 'home', 'style'];
const heroSlides = [
  { kicker: 'Твій час сяяти', title: 'Більше можливостей.<br><em>Менше обмежень.</em>', description: 'Технології, що надихають щодня. Обирай нове з вигодою до 30%.', image: 'photo-1511707171634-5f897ff02aa9' },
  { kicker: 'Новий ритм дня', title: 'Знайди свій звук.<br><em>Відчуй момент.</em>', description: 'Навушники й аудіо для музики, яка завжди з тобою.', image: 'photo-1505740420928-5e560c06d30e' },
  { kicker: 'Затишок починається тут', title: 'Речі, що роблять<br><em>дім ближчим.</em>', description: 'Добірка для дому, у який хочеться повертатися.', image: 'photo-1507473885765-e6ed057f782c' },
];

const iconCart = '<i data-lucide="shopping-cart" aria-hidden="true"></i>';
const iconHeart = '<i data-lucide="heart" aria-hidden="true"></i>';
const money = (value) => `${new Intl.NumberFormat('uk-UA').format(value)} ₴`;
const imageUrl = (photo, width = 520) => `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${width}&q=82`;
const renderIcons = (root = document) => window.lucide?.createIcons({ attrs: { 'stroke-width': 1.8 }, root });

const state = {
  category: 'all',
  query: '',
  favoritesOnly: false,
  showAll: false,
  slide: 0,
  favorites: readStorage('wide-favorites', []),
  cart: readStorage('wide-cart', {}),
};

const $ = (selector) => document.querySelector(selector);
const categoryNav = $('#category-nav');
const productGrid = $('#product-grid');
let toastTimer;

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem('wide-favorites', JSON.stringify(state.favorites));
  localStorage.setItem('wide-cart', JSON.stringify(state.cart));
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2400);
}

function renderCategories() {
  categoryNav.innerHTML = `<a class="category-link ${state.category === 'all' && !state.favoritesOnly ? 'active' : ''}" href="#products" data-category="all"><i class="category-icon" data-lucide="layout-grid" aria-hidden="true"></i><span>Усі товари</span><i class="category-arrow" data-lucide="chevron-right" aria-hidden="true"></i></a>` + categories.map((category) => `
    <a class="category-link ${state.category === category.id && !state.favoritesOnly ? 'active' : ''}" href="#products" data-category="${category.id}">
      <i class="category-icon" data-lucide="${category.icon}" aria-hidden="true"></i><span>${category.name}</span><i class="category-arrow" data-lucide="chevron-right" aria-hidden="true"></i>
    </a>`).join('');

  const catalogPopover = $('#catalog-popover');
  catalogPopover.innerHTML = `<a href="#products" data-category="all"><i class="category-emoji" data-lucide="layout-grid" aria-hidden="true"></i>Усі товари</a>` + categories.map((category) => `<a href="#products" data-category="${category.id}"><i class="category-emoji" data-lucide="${category.icon}" aria-hidden="true"></i>${category.name}</a>`).join('');
  $('#quick-categories').innerHTML = quickCategoryIds.map((id) => {
    const category = categories.find((item) => item.id === id);
    return `<button class="quick-card" data-category="${category.id}"><span>${category.name}</span><i class="quick-card-icon" data-lucide="${category.icon}" aria-hidden="true"></i></button>`;
  }).join('');
  $('#filter-chips').innerHTML = `<button class="filter-chip ${state.category === 'all' && !state.favoritesOnly ? 'active' : ''}" data-category="all">Усе</button>` + categories.slice(0, 7).map((category) => `<button class="filter-chip ${state.category === category.id && !state.favoritesOnly ? 'active' : ''}" data-category="${category.id}"><i data-lucide="${category.icon}" aria-hidden="true"></i>${category.name}</button>`).join('');
  renderIcons(categoryNav);
  renderIcons(catalogPopover);
  renderIcons($('#quick-categories'));
  renderIcons($('#filter-chips'));
}

function getVisibleProducts() {
  let list = products.filter((product) => {
    const matchesCategory = state.category === 'all' || product.category === state.category;
    const matchesQuery = `${product.name} ${categories.find((category) => category.id === product.category)?.name ?? ''}`.toLocaleLowerCase('uk').includes(state.query.toLocaleLowerCase('uk'));
    const matchesFavorite = !state.favoritesOnly || state.favorites.includes(product.id);
    return matchesCategory && matchesQuery && matchesFavorite;
  });

  const sorting = $('#sort-select').value;
  if (sorting === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sorting === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (sorting === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  return list;
}

function productCard(product) {
  const favorite = state.favorites.includes(product.id);
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  return `<article class="product-card">
    <div class="product-image-wrap">
      <img class="product-image" src="${imageUrl(product.image)}" alt="${product.name}" loading="lazy" />
      <span class="product-badge ${discount ? 'sale' : ''}">${product.badge}</span>
      <button class="favorite-button ${favorite ? 'active' : ''}" data-favorite="${product.id}" aria-label="${favorite ? 'Прибрати з обраного' : 'Додати в обране'}" aria-pressed="${favorite}">${iconHeart}</button>
    </div>
    <a class="product-title" href="#products" data-product="${product.id}">${product.name}</a>
    <div class="product-rating" aria-label="Рейтинг ${product.rating} з 5"><span class="rating-stars">${'<i data-lucide="star" aria-hidden="true"></i>'.repeat(5)}</span><span>${product.rating} · ${product.reviews} відгуків</span></div>
    <div class="product-prices"><strong class="product-price">${money(product.price)}</strong>${product.oldPrice ? `<span class="product-old-price">${money(product.oldPrice)}</span><span class="product-discount">−${discount}%</span>` : ''}</div>
    <div class="product-delivery"><i data-lucide="badge-check" aria-hidden="true"></i>${product.delivery}</div>
    <button class="product-buy" data-add="${product.id}" aria-label="Додати ${product.name} у кошик">${iconCart}</button>
  </article>`;
}

function renderProducts() {
  const list = getVisibleProducts();
  const visible = state.showAll ? list : list.slice(0, 10);
  productGrid.innerHTML = visible.map(productCard).join('');
  renderIcons(productGrid);
  $('#empty-state').hidden = list.length > 0;
  $('#load-more').hidden = list.length <= 10;
  $('#load-more').innerHTML = state.showAll ? 'Згорнути <span>↑</span>' : 'Показати ще <span>↓</span>';
  const heading = $('#products-heading');
  const eyebrow = $('#products-eyebrow');
  if (state.favoritesOnly) {
    heading.textContent = 'Твоє обране';
    eyebrow.textContent = 'Збережені знахідки';
  } else if (state.category !== 'all') {
    heading.textContent = categories.find((category) => category.id === state.category)?.name ?? 'Товари';
    eyebrow.textContent = 'Добірка WIDE';
  } else if (state.query) {
    heading.textContent = 'Результати пошуку';
    eyebrow.textContent = `За запитом «${state.query}»`;
  } else {
    heading.textContent = 'Популярне на WIDE';
    eyebrow.textContent = 'Те, що обирають зараз';
  }
  renderCounts();
}

function renderCounts() {
  const quantity = Object.values(state.cart).reduce((sum, count) => sum + count, 0);
  $('#cart-count').textContent = quantity;
  $('#cart-count').hidden = quantity === 0;
  $('#drawer-count').textContent = `(${quantity})`;
  $('#favorite-count').textContent = state.favorites.length;
  $('#favorite-count').hidden = state.favorites.length === 0;
}

function setCategory(categoryId) {
  state.category = categoryId;
  state.query = '';
  state.favoritesOnly = false;
  state.showAll = false;
  $('#search-input').value = '';
  $('#mobile-search-input').value = '';
  renderCategories();
  renderProducts();
  $('#products').scrollIntoView({ behavior: 'smooth', block: 'start' });
  closeMobileMenu();
  $('#catalog-popover').hidden = true;
  $('#catalog-trigger').setAttribute('aria-expanded', 'false');
}

function runSearch(query) {
  state.query = query.trim();
  state.category = 'all';
  state.favoritesOnly = false;
  state.showAll = false;
  $('#search-input').value = state.query;
  $('#mobile-search-input').value = state.query;
  renderCategories();
  renderProducts();
  $('#products').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  saveState();
  renderCart();
  const product = products.find((item) => item.id === id);
  showToast(`«${product.name}» додано в кошик`);
}

function renderCart() {
  const cartItems = $('#cart-items');
  const entries = Object.entries(state.cart).filter(([, quantity]) => quantity > 0);
  const isEmpty = entries.length === 0;
  $('#cart-empty').hidden = !isEmpty;
  $('#cart-summary').hidden = isEmpty;
  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    if (!product) return '';
    return `<div class="cart-row"><img src="${imageUrl(product.image, 180)}" alt="" /><div><div class="cart-row-title">${product.name}</div><div class="cart-row-price">${money(product.price * quantity)}</div><div class="cart-row-controls"><button class="qty-button" data-qty="${id}" data-delta="-1" aria-label="Зменшити кількість">−</button><span class="qty-value">${quantity}</span><button class="qty-button" data-qty="${id}" data-delta="1" aria-label="Збільшити кількість">+</button></div></div><button class="remove-item" data-remove="${id}" aria-label="Видалити товар">×</button></div>`;
  }).join('');
  const total = entries.reduce((sum, [id, quantity]) => sum + (products.find((product) => product.id === id)?.price || 0) * quantity, 0);
  $('#cart-total').textContent = money(total);
  renderCounts();
}

function openOverlay() {
  const overlay = $('#overlay');
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add('visible'));
  document.body.style.overflow = 'hidden';
}

function closeOverlay() {
  const overlay = $('#overlay');
  overlay.classList.remove('visible');
  window.setTimeout(() => { overlay.hidden = true; }, 240);
  document.body.style.overflow = '';
}

function openCart() {
  renderCart();
  $('#cart-drawer').classList.add('open');
  $('#cart-drawer').setAttribute('aria-hidden', 'false');
  openOverlay();
}

function closeCart() {
  $('#cart-drawer').classList.remove('open');
  $('#cart-drawer').setAttribute('aria-hidden', 'true');
  closeOverlay();
}

function closeMobileMenu() {
  $('#sidebar').classList.remove('open');
  $('#mobile-menu-button').setAttribute('aria-expanded', 'false');
  if (!$('#cart-drawer').classList.contains('open')) closeOverlay();
}

function renderHero() {
  const slide = heroSlides[state.slide];
  $('#hero-title').innerHTML = slide.title;
  $('#hero-description').textContent = slide.description;
  $('#hero-image').src = imageUrl(slide.image, 850);
  $('.hero-kicker').innerHTML = `<span class="kicker-dot"></span>${slide.kicker}`;
  $('#hero-pagination').innerHTML = heroSlides.map((_, index) => `<button class="hero-dot ${index === state.slide ? 'active' : ''}" data-slide="${index}" aria-label="Слайд ${index + 1}" aria-current="${index === state.slide ? 'true' : 'false'}"></button>`).join('');
}

function openProduct(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  const categoryName = categories.find((category) => category.id === product.category)?.name ?? 'WIDE вибір';
  $('#product-detail').innerHTML = `<div class="product-detail-layout"><div class="product-detail-image"><img src="${imageUrl(product.image, 900)}" alt="${product.name}" /></div><div class="product-detail-copy"><span class="section-eyebrow">${categoryName}</span><h2>${product.name}</h2><div class="detail-rating"><span class="rating-stars">${'<i data-lucide="star" aria-hidden="true"></i>'.repeat(5)}</span><span>${product.rating} · ${product.reviews} відгуків</span></div><strong class="detail-price">${money(product.price)}</strong>${product.oldPrice ? `<span class="detail-old-price">${money(product.oldPrice)}</span>` : ''}<p class="detail-note">Зручна знахідка для щоденного користування. Переглянь усі характеристики та обери те, що пасує саме тобі.</p><ul class="detail-points"><li>${product.delivery}</li><li>Оплата карткою або під час отримання</li><li>14 днів на обмін і повернення</li></ul><button class="checkout-button" data-detail-add="${product.id}">Додати в кошик <span>→</span></button></div></div>`;
  renderIcons($('#product-detail'));
  $('#product-dialog').showModal();
}

categoryNav.addEventListener('click', (event) => {
  const link = event.target.closest('[data-category]');
  if (link) {
    event.preventDefault();
    setCategory(link.dataset.category);
  }
});

$('#catalog-popover').addEventListener('click', (event) => {
  const link = event.target.closest('[data-category]');
  if (link) { event.preventDefault(); setCategory(link.dataset.category); }
});

$('#quick-categories').addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (button) setCategory(button.dataset.category);
});

$('#filter-chips').addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (button) setCategory(button.dataset.category);
});

productGrid.addEventListener('click', (event) => {
  const favoriteButton = event.target.closest('[data-favorite]');
  if (favoriteButton) {
    const id = favoriteButton.dataset.favorite;
    state.favorites = state.favorites.includes(id) ? state.favorites.filter((item) => item !== id) : [...state.favorites, id];
    saveState();
    renderProducts();
    showToast(state.favorites.includes(id) ? 'Додано до обраного' : 'Прибрано з обраного');
    return;
  }
  const addButton = event.target.closest('[data-add]');
  if (addButton) addToCart(addButton.dataset.add);
  const productLink = event.target.closest('[data-product]');
  if (productLink) { event.preventDefault(); openProduct(productLink.dataset.product); }
});

$('#product-detail').addEventListener('click', (event) => {
  const button = event.target.closest('[data-detail-add]');
  if (button) {
    const { detailAdd: id } = button.dataset;
    $('#product-dialog').close();
    addToCart(id);
  }
});
$('#product-close').addEventListener('click', () => $('#product-dialog').close());
$('#product-dialog').addEventListener('click', (event) => { if (event.target === $('#product-dialog')) $('#product-dialog').close(); });

$('#cart-items').addEventListener('click', (event) => {
  const quantityButton = event.target.closest('[data-qty]');
  if (quantityButton) {
    const id = quantityButton.dataset.qty;
    state.cart[id] += Number(quantityButton.dataset.delta);
    if (state.cart[id] <= 0) delete state.cart[id];
    saveState();
    renderCart();
  }
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) {
    delete state.cart[removeButton.dataset.remove];
    saveState();
    renderCart();
  }
});

function handleSearchForm(form, input) {
  form.addEventListener('submit', (event) => { event.preventDefault(); runSearch(input.value); });
}
handleSearchForm($('#search-form'), $('#search-input'));
handleSearchForm($('#mobile-search-form'), $('#mobile-search-input'));
$('#search-input').addEventListener('input', (event) => {
  $('#search-clear').hidden = !event.target.value;
  $('#mobile-search-input').value = event.target.value;
});
$('#mobile-search-input').addEventListener('input', (event) => { $('#search-input').value = event.target.value; });
$('#search-clear').addEventListener('click', () => { runSearch(''); $('#search-clear').hidden = true; });
$('#sort-select').addEventListener('change', renderProducts);
$('#load-more').addEventListener('click', () => { state.showAll = !state.showAll; renderProducts(); });
$('#reset-filters').addEventListener('click', () => { state.category = 'all'; state.query = ''; state.favoritesOnly = false; state.showAll = false; renderCategories(); renderProducts(); $('#search-input').value = ''; $('#mobile-search-input').value = ''; });
$('#all-categories').addEventListener('click', () => { state.category = 'all'; state.query = ''; state.favoritesOnly = false; state.showAll = false; $('#search-input').value = ''; $('#mobile-search-input').value = ''; renderCategories(); renderProducts(); $('#products').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

$('#favorites-button').addEventListener('click', () => {
  state.favoritesOnly = !state.favoritesOnly;
  state.category = 'all';
  state.query = '';
  state.showAll = true;
  renderCategories();
  renderProducts();
  $('#products').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

$('#cart-button').addEventListener('click', openCart);
$('#overlay').addEventListener('click', () => {
  if ($('#cart-drawer').classList.contains('open')) closeCart();
  if ($('#sidebar').classList.contains('open')) closeMobileMenu();
});
$('#cart-drawer').addEventListener('click', (event) => { if (event.target.closest('[data-close-drawer]')) closeCart(); });
$('#mobile-menu-button').addEventListener('click', () => {
  const isOpen = $('#sidebar').classList.toggle('open');
  $('#mobile-menu-button').setAttribute('aria-expanded', String(isOpen));
  if (isOpen) openOverlay(); else closeOverlay();
});

$('#catalog-trigger').addEventListener('click', () => {
  const popover = $('#catalog-popover');
  const isOpen = popover.hidden;
  popover.hidden = !isOpen;
  $('#catalog-trigger').setAttribute('aria-expanded', String(isOpen));
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.catalog-wrap')) {
    $('#catalog-popover').hidden = true;
    $('#catalog-trigger').setAttribute('aria-expanded', 'false');
  }
});

$('#hero-prev').addEventListener('click', () => { state.slide = (state.slide + heroSlides.length - 1) % heroSlides.length; renderHero(); });
$('#hero-next').addEventListener('click', () => { state.slide = (state.slide + 1) % heroSlides.length; renderHero(); });
$('#hero-pagination').addEventListener('click', (event) => {
  const button = event.target.closest('[data-slide]');
  if (button) { state.slide = Number(button.dataset.slide); renderHero(); }
});
window.setInterval(() => { state.slide = (state.slide + 1) % heroSlides.length; renderHero(); }, 7000);

$('#account-button').addEventListener('click', () => $('#account-dialog').showModal());
$('#account-close').addEventListener('click', () => $('#account-dialog').close());
$('#account-dialog').addEventListener('click', (event) => { if (event.target === $('#account-dialog')) $('#account-dialog').close(); });
$('#account-form').addEventListener('submit', (event) => { event.preventDefault(); $('#account-dialog').close(); showToast('Вхід у профіль підключимо після налаштування акаунтів.'); });

$('#checkout-button').addEventListener('click', () => { closeCart(); $('#checkout-dialog').showModal(); });
$('#checkout-close').addEventListener('click', () => $('#checkout-dialog').close());
$('#checkout-dialog').addEventListener('click', (event) => { if (event.target === $('#checkout-dialog')) $('#checkout-dialog').close(); });
$('#checkout-form').addEventListener('submit', (event) => {
  event.preventDefault();
  $('#checkout-dialog').close();
  state.cart = {};
  saveState();
  renderCart();
  event.target.reset();
  showToast('Дякуємо! Демозамовлення оформлено.');
});

$('#newsletter-form').addEventListener('submit', (event) => { event.preventDefault(); event.target.reset(); showToast('Дякуємо за підписку на новини WIDE!'); });
$('.announcement-close').addEventListener('click', () => { $('.announcement').remove(); });

renderCategories();
renderProducts();
renderCart();
renderHero();
renderIcons();
