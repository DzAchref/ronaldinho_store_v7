// ═══════════════════════════════════════════════
//  RONALDINHO STORE DZ — Store Logic
// ═══════════════════════════════════════════════

const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar',
  'Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger',
  'Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma',
  'Constantine','Médéa','Mostaganem',"M'Sila",'Mascara','Ouargla','Oran','El Bayadh',
  'Illizi','Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt','El Oued',
  'Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma','Aïn Témouchent',
  'Ghardaïa','Relizane'
];

// ── DELIVERY ZONES & PRICES ──
const SOUTH_WILAYAS = ['Adrar','Tamanrasset','Illizi','Béchar','Ouargla','El Oued',
  'Ghardaïa','Tindouf','El Bayadh','Naâma','In Salah','Bordj Badji Mokhtar'];

function getDeliveryOptions(wilaya) {
  if(!wilaya) return [];
  if(wilaya === 'Alger') return [
    { label:'Algiers delivery', price:500, key:'alger' }
  ];
  if(SOUTH_WILAYAS.includes(wilaya)) return [
    { label:'Yalidine (point relais)', price:900, key:'yalidine_sud' },
    { label:'À domicile',              price:1200, key:'domicile_sud' }
  ];
  return [
    { label:'Yalidine (point relais)', price:600, key:'yalidine' },
    { label:'À domicile',              price:850, key:'domicile' }
  ];
}

function onWilayaChange() {
  const city    = document.getElementById('modal-city')?.value;
  const wrap    = document.getElementById('delivery-method-wrap');
  const summary = document.getElementById('order-summary');
  if(!wrap || !city) { if(summary) summary.style.display='none'; return; }

  const opts = getDeliveryOptions(city);
  wrap.innerHTML = `
    <div class="modal-section-label">Delivery Method</div>
    <div class="delivery-opts">
      ${opts.map((o,i)=>`
        <label class="delivery-opt" onclick="updateSummary()">
          <input type="radio" name="delivery" value="${o.key}" data-price="${o.price}" ${i===0?'checked':''}>
          <span class="delivery-opt-label">${o.label}</span>
          <span class="delivery-opt-price">+${o.price.toLocaleString('fr-DZ')} DZD</span>
        </label>`).join('')}
    </div>`;
  updateSummary();
}

function updateSummary() {
  const summary = document.getElementById('order-summary');
  if(!summary || !currentModal) return;
  const radio = document.querySelector('input[name="delivery"]:checked');
  if(!radio) { summary.style.display='none'; return; }
  const deliveryPrice = parseInt(radio.dataset.price)||0;
  const productPrice  = currentModal.product.price;
  const total         = productPrice + deliveryPrice;
  const deliveryLabel = radio.closest('label')?.querySelector('.delivery-opt-label')?.textContent||'';
  summary.style.display = 'block';
  summary.innerHTML = `
    <div class="summary-row"><span>Product price</span><span>${Number(productPrice).toLocaleString('fr-DZ')} DZD</span></div>
    <div class="summary-row"><span>Delivery (${deliveryLabel})</span><span>+${Number(deliveryPrice).toLocaleString('fr-DZ')} DZD</span></div>
    <div class="summary-row summary-total"><span>Total</span><span>${Number(total).toLocaleString('fr-DZ')} DZD</span></div>`;
  currentModal.deliveryPrice = deliveryPrice;
  currentModal.deliveryLabel = deliveryLabel;
  currentModal.total = total;
}


// state
let activeFilter  = 'all';
let activeSection = 'all';   // 'all' | 'featured' | playlist id
let searchQuery   = '';
let currentModal  = null;

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  applySettings();
  renderFeatured();
  renderPlaylists();
  renderProducts();
  setupReveal();
  setupSearch();
  document.getElementById('product-modal-backdrop')
    .addEventListener('click', e => { if(e.target.id==='product-modal-backdrop') closeModal(); });
  document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });
});

// ── SETTINGS ──
function applySettings() {
  const s = DB.getSettings();
  const num = s.waNumber.replace(/\D/g,'');
  const url = `https://wa.me/${num}`;
  el('wa-float-btn', e=>e.href=url);
  el('footer-wa',    e=>e.href=url);
}
function el(id,fn){ const e=document.getElementById(id); if(e) fn(e); }

// ── LIVE SEARCH BAR ──
function setupSearch() {
  const inp = document.getElementById('hero-search');
  if(!inp) return;
  inp.addEventListener('input', () => {
    searchQuery = inp.value.trim();
    if(searchQuery) {
      // scroll to collection
      document.getElementById('collection')?.scrollIntoView({behavior:'smooth'});
      // sync search filter input
      const fi = document.getElementById('filter-search-input');
      if(fi) fi.value = searchQuery;
    }
    renderProducts();
  });
}

// ── FEATURED ──
function renderFeatured() {
  const products = DB.getProducts().filter(p=>p.featured && (p.stock||0)>0);
  const wrap = document.getElementById('featured-wrap');
  if(!wrap) return;
  if(!products.length) { wrap.innerHTML='<p style="text-align:center;color:var(--muted);padding:40px;">No featured products yet.</p>'; return; }

  const feat = products[0];
  const price = Number(feat.price).toLocaleString('fr-DZ');
  const imgHtml = feat.img
    ? `<img src="${feat.img}" alt="${feat.name}" style="width:100%;height:100%;object-fit:cover;">`
    : `<div class="featured-img-placeholder">👟</div>`;
  const badgeHtml = feat.badge==='new'?`<div class="featured-badge">NEW</div>`:feat.badge==='hot'?`<div class="featured-badge" style="background:var(--red);">HOT 🔥</div>`:'';

  // if multiple featured, show thumbnails strip
  const thumbsHtml = products.length > 1
    ? `<div class="featured-thumbs">
        ${products.slice(0,4).map((p,i)=>`
          <div class="feat-thumb ${i===0?'active':''}" onclick="switchFeatured(${p.id},event)" style="background-image:url('${p.img||''}')">
            ${!p.img?'👟':''}
          </div>`).join('')}
       </div>` : '';

  wrap.innerHTML = `
    <div class="featured-card" id="featured-main-card">
      <div class="featured-img-wrap">
        ${imgHtml}${badgeHtml}
      </div>
      <div class="featured-info">
        <div class="featured-brand">${feat.brand}</div>
        <h3 class="featured-name">${feat.name}</h3>
        <p class="featured-desc">${feat.description||''}</p>
        <div class="featured-price">${price} <span class="cur">DZD</span></div>
        ${buildStockBadge(feat.stock,'featured')}
        <button class="btn-primary" onclick="openModal(${feat.id})" style="margin-top:16px;">VIEW DETAILS</button>
        <div class="cod-badge" style="margin-top:14px;"><span class="cod-dot"></span> Cash on Delivery</div>
      </div>
    </div>
    ${thumbsHtml}`;
}

function switchFeatured(id, evt) {
  const p = DB.getProducts().find(x=>x.id===id);
  if(!p) return;
  const price = Number(p.price).toLocaleString('fr-DZ');
  const card  = document.getElementById('featured-main-card');
  if(!card) return;
  const imgW  = card.querySelector('.featured-img-wrap');
  const info  = card.querySelector('.featured-info');
  if(imgW) imgW.innerHTML = (p.img?`<img src="${p.img}" style="width:100%;height:100%;object-fit:cover;">`:`<div class="featured-img-placeholder">👟</div>`)
    + (p.badge==='new'?`<div class="featured-badge">NEW</div>`:p.badge==='hot'?`<div class="featured-badge" style="background:var(--red);">HOT 🔥</div>`:'');
  if(info) info.innerHTML = `
    <div class="featured-brand">${p.brand}</div>
    <h3 class="featured-name">${p.name}</h3>
    <p class="featured-desc">${p.description||''}</p>
    <div class="featured-price">${price} <span class="cur">DZD</span></div>
    ${buildStockBadge(p.stock,'featured')}
    <button class="btn-primary" onclick="openModal(${p.id})" style="margin-top:16px;">VIEW DETAILS</button>
    <div class="cod-badge" style="margin-top:14px;"><span class="cod-dot"></span> Cash on Delivery</div>`;
  document.querySelectorAll('.feat-thumb').forEach(t=>t.classList.remove('active'));
  (evt?.currentTarget || evt?.target)?.classList.add('active');
}

// ── PLAYLISTS ──
function renderPlaylists() {
  const playlists = DB.getPlaylists();
  const wrap = document.getElementById('playlists-wrap');
  if(!wrap) return;
  if(!playlists.length) { wrap.parentElement?.style && (wrap.parentElement.style.display='none'); return; }

  wrap.innerHTML = playlists.map(pl => {
    const count = DB.getPlaylistProducts(pl).length;
    return `
      <div class="playlist-card" onclick="showPlaylist(${pl.id})" style="--pl-color:${pl.color}">
        <div class="playlist-emoji">${pl.emoji}</div>
        <div class="playlist-name">${pl.name}</div>
        <div class="playlist-count">${count} pairs</div>
        <div class="playlist-arrow">→</div>
      </div>`;
  }).join('');
}

function showPlaylist(id) {
  const pl = DB.getPlaylists().find(x=>x.id===id);
  if(!pl) return;
  activeSection = id;
  activeFilter  = 'all';
  searchQuery   = '';

  // update section nav highlight
  document.querySelectorAll('.section-tab').forEach(t=>t.classList.remove('active'));
  document.querySelector(`[data-section="${id}"]`)?.classList.add('active');

  const titleEl = document.getElementById('collection-title');
  const subEl   = document.getElementById('collection-sub');
  if(titleEl) titleEl.textContent = `${pl.emoji} ${pl.name}`;
  if(subEl)   subEl.textContent   = pl.filter==='brand' ? `All ${pl.value} shoes`
    : pl.filter==='year' ? `Drops from ${pl.value}` : '';

  // scroll to collection
  document.getElementById('collection')?.scrollIntoView({behavior:'smooth'});
  renderProducts();
}

function showSection(sec, btn) {
  activeSection = sec;
  activeFilter  = 'all';
  searchQuery   = '';
  const fi = document.getElementById('filter-search-input');
  if(fi) fi.value='';
  document.querySelectorAll('.section-tab').forEach(t=>t.classList.remove('active'));
  btn?.classList.add('active');
  const titleEl = document.getElementById('collection-title');
  const subEl   = document.getElementById('collection-sub');
  if(sec==='all')      { if(titleEl) titleEl.textContent='All Products';      if(subEl) subEl.textContent='Browse the full collection'; }
  if(sec==='featured') { if(titleEl) titleEl.textContent='⭐ Featured';        if(subEl) subEl.textContent='Handpicked by the store'; }
  document.getElementById('collection')?.scrollIntoView({behavior:'smooth'});
  renderProducts();
}

// ── PRODUCTS GRID ──
function getActiveProducts() {
  const all = DB.getProducts();
  let list;
  if(activeSection === 'all')      list = all.filter(p=>p.showInAll !== false);
  else if(activeSection === 'featured') list = all.filter(p=>p.featured);
  else {
    const pl = DB.getPlaylists().find(x=>x.id===activeSection);
    list = pl ? DB.getPlaylistProducts(pl) : all;
  }

  // text search
  if(searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(p=>
      p.name.toLowerCase().includes(q)   ||
      p.brand.toLowerCase().includes(q)  ||
      (p.description||'').toLowerCase().includes(q) ||
      String(p.year).includes(q)
    );
  }

  // stock filter
  if(activeFilter==='available') list = list.filter(p=>(p.stock||0)>0);
  if(activeFilter==='sold')      list = list.filter(p=>(p.stock||0)===0);

  return list;
}

function renderProducts() {
  const filtered = getActiveProducts();
  const statEl   = document.getElementById('stat-products');
  if(statEl) statEl.textContent = DB.getProducts().length + '+';

  const grid = document.getElementById('product-grid');
  if(!grid) return;

  if(!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
      <div style="font-size:48px;margin-bottom:16px;">🔍</div>
      <div style="color:var(--muted);font-size:16px;">No products found</div>
      ${searchQuery ? `<div style="font-size:13px;color:var(--muted);margin-top:8px;">Try a different search or <span onclick="clearSearch()" style="color:var(--gold);cursor:pointer;text-decoration:underline;">clear search</span></div>` : ''}
    </div>`;
    return;
  }
  grid.innerHTML = filtered.map(p => buildCard(p)).join('');
}

function clearSearch() {
  searchQuery = '';
  const inp = document.getElementById('hero-search');
  const fi  = document.getElementById('filter-search-input');
  if(inp) inp.value='';
  if(fi)  fi.value='';
  renderProducts();
}

function buildCard(p) {
  const sizeKeys = Object.keys(p.sizes||{});
  const hasAvail = sizeKeys.some(s=>p.sizes[s]);
  const stock    = p.stock ?? (p.inStock ? 10 : 0);
  const isAvail  = stock > 0 && hasAvail;
  const price    = Number(p.price).toLocaleString('fr-DZ');

  let badge = '';
  if(!isAvail)             badge=`<div class="product-badge badge-soldout">Sold Out</div>`;
  else if(p.badge==='new') badge=`<div class="product-badge badge-new">New</div>`;
  else if(p.badge==='hot') badge=`<div class="product-badge badge-hot">🔥 Hot</div>`;

  const img = p.img
    ? `<img class="product-img" src="${p.img}" alt="${p.name}" loading="lazy">`
    : `<div class="product-img-placeholder">👟<span>${p.brand}</span></div>`;

  const dots = sizeKeys.slice(0,5).map(s=>`<div class="size-dot ${p.sizes[s]?'avail':''}"></div>`).join('');

  return `
    <div class="product-card" onclick="openModal(${p.id})">
      <div class="product-img-wrap">
        ${img}${badge}
        ${p.year?`<div class="card-year">${p.year}</div>`:''}
        <div class="quick-view-btn">Quick View →</div>
      </div>
      <div class="product-info">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name">${p.name}</div>
        ${p.description?`<div class="product-desc-preview">${p.description}</div>`:''}
        <div class="product-footer">
          <div class="product-price"><span class="cur">DZD</span>${price}</div>
          <div class="size-dots">${dots}</div>
        </div>
        <div class="product-stock-row">${buildStockBadge(stock,'card')}</div>
      </div>
    </div>`;
}

function buildStockBadge(stock, ctx) {
  const s = stock ?? 0;
  if(ctx==='card') {
    if(s===0)  return `<span class="stock-zero">Out of stock</span>`;
    if(s<=3)   return `<span class="stock-low">🔥 Only ${s} left!</span>`;
    return             `<span class="stock-ok">✓ ${s} in stock</span>`;
  }
  // featured / modal
  if(s===0)  return `<div class="modal-stock-zero">❌ Out of Stock</div>`;
  if(s<=3)   return `<div class="modal-stock-low">🔥 Only ${s} pairs left — order fast!</div>`;
  return             `<div class="modal-stock-ok">✓ ${s} pairs available</div>`;
}

function filterProducts(type, btn) {
  activeFilter = type;
  document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
  btn?.classList.add('active');
  renderProducts();
}

function searchProducts(q) {
  searchQuery = q;
  const inp = document.getElementById('hero-search');
  if(inp && inp.value!==q) inp.value=q;
  renderProducts();
}

// ── MODAL ──
// gallery state
let _galleryIdx = 0;
let _galleryImgs = [];

function openModal(productId) {
  const p = DB.getProducts().find(x=>x.id===productId);
  if(!p) return;
  currentModal = { product:p, selectedSize:null };
  _galleryIdx  = 0;
  _galleryImgs = DB.getProductImages ? DB.getProductImages(p) : (p.img ? [p.img,...(p.images||[])] : []);

  const sizeKeys = Object.keys(p.sizes||{});
  const stock    = p.stock ?? (p.inStock ? 10 : 0);
  const isAvail  = stock > 0 && sizeKeys.some(s=>p.sizes[s]);
  const price    = Number(p.price).toLocaleString('fr-DZ');
  const badgeHtml = p.badge==='new'
    ? `<div class="modal-img-badge">NEW</div>`
    : p.badge==='hot' ? `<div class="modal-img-badge" style="background:var(--red);">HOT 🔥</div>` : '';
  const sizesHtml = sizeKeys.map(s=>`
    <div class="modal-size ${!p.sizes[s]?'unavail':''}" onclick="${p.sizes[s]?`selectModalSize('${s}',this)`:''}">
      ${s}
    </div>`).join('');
  const wilayas = WILAYAS.map(w=>`<option value="${w}">${w}</option>`).join('');

  // build gallery HTML
  const hasImgs = _galleryImgs.length > 0;
  const slideImgs = hasImgs ? _galleryImgs : [''];
  const slidesHtml = slideImgs.map((src,i) => `
    <div class="mg-slide ${i===0?'active':''}" data-idx="${i}">
      ${src ? `<img src="${src}" alt="${p.name}">` : `<div class="modal-img-placeholder">👟</div>`}
    </div>`).join('');

  const arrowsHtml = _galleryImgs.length > 1 ? `
    <button class="mg-arrow mg-prev" onclick="mgPrev()">&#8249;</button>
    <button class="mg-arrow mg-next" onclick="mgNext()">&#8250;</button>` : '';

  const dotsHtml = _galleryImgs.length > 1 ? `
    <div class="mg-dots">
      ${_galleryImgs.map((_,i)=>`<span class="mg-dot ${i===0?'active':''}" onclick="mgGoTo(${i})"></span>`).join('')}
    </div>` : '';

  const thumbsHtml = _galleryImgs.length > 1 ? `
    <div class="mg-thumbs">
      ${_galleryImgs.map((src,i)=>`
        <div class="mg-thumb ${i===0?'active':''}" onclick="mgGoTo(${i})">
          <img src="${src}" alt="">
        </div>`).join('')}
    </div>` : '';

  document.getElementById('modal-content').innerHTML = `
    <button class="modal-close" onclick="closeModal()">✕</button>
    <div class="modal-img-side">
      <div class="mg-wrap" id="mg-wrap">
        <div class="mg-track">${slidesHtml}</div>
        ${arrowsHtml}
        ${dotsHtml}
        ${badgeHtml}
      </div>
      ${thumbsHtml}
    </div>
    <div class="modal-info-side">
      <div class="modal-brand-row">
        <div class="modal-brand">${p.brand}</div>
        ${p.year?`<div class="modal-year">${p.year}</div>`:''}
      </div>
      <h2 class="modal-name">${p.name}</h2>
      <p class="modal-desc">${p.description||'Premium footwear. Authentic quality.'}</p>
      <div class="modal-price">${price} <span class="cur">DZD</span></div>
      ${buildStockBadge(stock,'modal')}
      ${isAvail ? `
      <div class="modal-section-label" style="margin-top:16px;">Select Your Size</div>
      <div class="modal-sizes" id="modal-sizes-grid">${sizesHtml}</div>
      <div class="modal-section-label" style="margin-top:4px;">Delivery Wilaya</div>
      <select class="modal-select" id="modal-city" onchange="onWilayaChange()">
        <option value="">Select your wilaya...</option>${wilayas}
      </select>
      <div id="delivery-method-wrap"></div>
      <div class="order-summary" id="order-summary" style="display:none;"></div>
      <input class="modal-input" id="modal-name" type="text" placeholder="Full name">
      <input class="modal-input" id="modal-phone" type="text" placeholder="Phone / WhatsApp (+213...)">
      <button class="btn-order-wa" onclick="submitModalOrder()">💬 Send Order via WhatsApp</button>
      <div class="modal-cod"><span class="dot"></span> Cash on Delivery — pay when you receive</div>
      ` : ''}
    </div>`;

  // setup touch swipe
  const wrap = document.getElementById('mg-wrap');
  if(wrap && _galleryImgs.length > 1) {
    let sx = 0;
    wrap.addEventListener('touchstart', e=>{ sx = e.touches[0].clientX; }, {passive:true});
    wrap.addEventListener('touchend',   e=>{
      const dx = e.changedTouches[0].clientX - sx;
      if(Math.abs(dx) > 40) dx < 0 ? mgNext() : mgPrev();
    }, {passive:true});
    // mouse drag
    let mx = 0, drag = false;
    wrap.addEventListener('mousedown', e=>{ mx=e.clientX; drag=true; });
    wrap.addEventListener('mouseup',   e=>{
      if(!drag) return; drag=false;
      const dx = e.clientX - mx;
      if(Math.abs(dx) > 40) dx < 0 ? mgNext() : mgPrev();
    });
    wrap.addEventListener('mouseleave', ()=>{ drag=false; });
  }

  document.getElementById('product-modal-backdrop').classList.add('open');
  document.body.style.overflow='hidden';
}

function mgGoTo(idx) {
  if(!_galleryImgs.length) return;
  _galleryIdx = ((idx % _galleryImgs.length) + _galleryImgs.length) % _galleryImgs.length;
  document.querySelectorAll('.mg-slide').forEach((s,i) => s.classList.toggle('active', i===_galleryIdx));
  document.querySelectorAll('.mg-dot').forEach((d,i)   => d.classList.toggle('active', i===_galleryIdx));
  document.querySelectorAll('.mg-thumb').forEach((t,i)  => t.classList.toggle('active', i===_galleryIdx));
}
function mgNext() { mgGoTo(_galleryIdx + 1); }
function mgPrev() { mgGoTo(_galleryIdx - 1); }

function closeModal() {
  document.getElementById('product-modal-backdrop').classList.remove('open');
  document.body.style.overflow='';
  currentModal=null;
}

function selectModalSize(size, el) {
  if(!currentModal) return;
  currentModal.selectedSize=size;
  document.querySelectorAll('#modal-sizes-grid .modal-size').forEach(c=>c.classList.remove('selected'));
  el.classList.add('selected');
}

function submitModalOrder() {
  if(!currentModal) return;
  const p     = currentModal.product;
  const size  = currentModal.selectedSize;
  const city  = document.getElementById('modal-city')?.value;
  const name  = document.getElementById('modal-name')?.value.trim();
  const phone = document.getElementById('modal-phone')?.value.trim();
  if(!size)  { showToast('⚠ Please select a size');     return; }
  if(!city)  { showToast('⚠ Please select your wilaya'); return; }
  if(!name)  { showToast('⚠ Please enter your name');           return; }
  if(!phone) { showToast('⚠ Please enter your phone number');   return; }
  const _ph = phone.replace(/\s/g,'');
  if(!/^(0[5-7]\d{8}|\+213[5-7]\d{8}|00213[5-7]\d{8})$/.test(_ph)){
    showToast('⚠ Invalid number — use 05x / 06x / 07x or +213...'); return;
  }
  const s            = DB.getSettings();
  const deliveryPrice = currentModal.deliveryPrice || 0;
  const deliveryLabel = currentModal.deliveryLabel || 'Standard';
  const total         = p.price + deliveryPrice;
  const radio = document.querySelector('input[name="delivery"]:checked');
  if(!radio && city !== '') { showToast('⚠ Please choose a delivery method'); return; }
  DB.logOrder({product:p.name,brand:p.brand,size,price:p.price,delivery:deliveryPrice,total,name,phone,city,note:''});
  const rawMsg = [
    '*NEW ORDER — ' + s.storeName + '*',
    '',
    '*Product:* ' + p.name,
    '*Brand:* ' + p.brand + (p.year ? ' · ' + p.year : ''),
    '*Size:* EU ' + size,
    '',
    '*Price:* ' + Number(p.price).toLocaleString('fr-DZ') + ' DZD',
    '*Delivery (' + deliveryLabel + '):* +' + Number(deliveryPrice).toLocaleString('fr-DZ') + ' DZD',
    '*TOTAL: ' + Number(total).toLocaleString('fr-DZ') + ' DZD*',
    '',
    '*Customer:* ' + name,
    '*Phone:* ' + phone,
    '*Wilaya:* ' + city,
    '',
    '_@' + s.instagram + '_'
  ].join('\n');

  const msg = encodeURIComponent(rawMsg);
  const waNum = s.waNumber.replace(/\D/g, '');
  window.open('https://wa.me/' + waNum + '?text=' + msg, '_blank');
  closeModal();
  showToast('✅ Order sent! Open WhatsApp and tap Send.');
}

// ── SCROLL REVEAL ──
function setupReveal() {
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}});
  },{threshold:0.08});
  document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
}

// ── TOAST ──
let _tt;
function showToast(msg){
  const t=document.getElementById('toast'),m=document.getElementById('toast-msg');
  if(!t||!m)return; m.textContent=msg; t.classList.add('show');
  clearTimeout(_tt); _tt=setTimeout(()=>t.classList.remove('show'),3500);
}
