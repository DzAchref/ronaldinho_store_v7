// ═══════════════════════════════════════════════
//  RONALDINHO STORE — Database
//  Supports: featured flag, year, playlists
// ═══════════════════════════════════════════════
const DB = (() => {
  const KEYS = {
    PRODUCTS:  'rs_products',
    SETTINGS:  'rs_settings',
    ORDERS:    'rs_orders',
    PLAYLISTS: 'rs_playlists'
  };

  const DEFAULT_SETTINGS = {
    waNumber:'+213552340394', storeName:'Ronaldinho Store DZ',
    instagram:'ronaldinho_store10', currency:'DZD',
    deliveryMsg:'Livraison disponible partout en Algérie 🇩🇿'
  };

  const DEFAULT_PRODUCTS = [
    { id:1, name:'Air Jordan 1 High OG', brand:'Nike', year:2024, price:18500,
      badge:'new', inStock:true, stock:8, featured:true, showInAll:true, img:'',
      description:'Iconic silhouette crafted from premium leather. A timeless piece of sneaker culture with exceptional ankle support.',
      sizes:{'39':true,'40':true,'41':true,'42':true,'43':false,'44':true,'45':false} },
    { id:2, name:'Yeezy Boost 350 V2', brand:'Adidas', year:2024, price:22000,
      badge:'hot', inStock:true, stock:3, featured:true, showInAll:true, img:'',
      description:'Primeknit upper meets full-length Boost midsole for unmatched comfort and streetwear style.',
      sizes:{'40':true,'41':true,'42':false,'43':true,'44':false,'45':true} },
    { id:3, name:'Nike Air Max 90', brand:'Nike', year:2023, price:15000,
      badge:'', inStock:true, stock:12, featured:false, showInAll:true, img:'',
      description:'Classic Air cushioning with an iconic waffle outsole. A timeless design built for everyday wear.',
      sizes:{'38':true,'39':true,'40':true,'41':false,'42':true,'43':true} },
    { id:4, name:'Dunk Low Retro', brand:'Nike', year:2024, price:16500,
      badge:'new', inStock:true, stock:5, featured:false, showInAll:true, img:'',
      description:'Retro basketball DNA meets street culture. Padded collar and iconic color-blocking for maximum style.',
      sizes:{'40':false,'41':true,'42':true,'43':true,'44':false,'45':true} },
    { id:5, name:'NMD R1 Primeblue', brand:'Adidas', year:2022, price:14000,
      badge:'', inStock:false, stock:0, featured:false, showInAll:true, img:'',
      description:'Boost technology meets modern street aesthetic. Lightweight and ultra-responsive for all-day wear.',
      sizes:{'40':false,'41':false,'42':false,'43':false,'44':false} },
    { id:6, name:'New Balance 550', brand:'New Balance', year:2023, price:13500,
      badge:'', inStock:true, stock:6, featured:false, showInAll:true, img:'',
      description:'Court-inspired retro runner with premium leather upper. Clean silhouette with refined comfort.',
      sizes:{'39':true,'40':true,'41':true,'42':true,'43':true,'44':false} }
  ];

  const DEFAULT_PLAYLISTS = [
    { id:1, name:'Nike Essentials',  emoji:'✔️',  filter:'brand', value:'Nike',        color:'#e05252' },
    { id:2, name:'Adidas Originals', emoji:'🌿',  filter:'brand', value:'Adidas',      color:'#4c8caf' },
    { id:3, name:'2024 Drops',       emoji:'🔥',  filter:'year',  value:'2024',        color:'#f5b430' },
    { id:4, name:'Classic Era',      emoji:'⏳',  filter:'year',  value:'2022-2023',   color:'#9b7cdb' }
  ];

  // ── Products ──
  function getProducts() {
    const r = localStorage.getItem(KEYS.PRODUCTS);
    if(!r) return JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
    return JSON.parse(r).map(p => ({
      featured: false, showInAll: true,
      year: new Date().getFullYear(),
      stock: p.inStock ? 10 : 0,
      images: [],
      ...p
    }));
  }
  function saveProducts(p) { localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(p)); }
  function addProduct(p) {
    const list = getProducts();
    p.id = list.length ? Math.max(...list.map(x=>x.id))+1 : 1;
    if(p.stock === undefined) p.stock = 0;
    p.inStock   = p.stock > 0;
    p.featured  = p.featured  ?? false;
    p.showInAll = p.showInAll ?? true;
    p.year      = p.year      ?? new Date().getFullYear();
    list.push(p); saveProducts(list); return p;
  }
  function updateProduct(id, fields) {
    const list = getProducts();
    const i = list.findIndex(p=>p.id===id);
    if(i===-1) return false;
    Object.assign(list[i], fields);
    if(fields.stock !== undefined) list[i].inStock = list[i].stock > 0;
    saveProducts(list); return true;
  }
  function deleteProduct(id) { saveProducts(getProducts().filter(p=>p.id!==id)); }

  // ── Playlists ──
  function getPlaylists() {
    const r = localStorage.getItem(KEYS.PLAYLISTS);
    return r ? JSON.parse(r) : JSON.parse(JSON.stringify(DEFAULT_PLAYLISTS));
  }
  function savePlaylists(list) { localStorage.setItem(KEYS.PLAYLISTS, JSON.stringify(list)); }
  function addPlaylist(pl) {
    const list = getPlaylists();
    pl.id = list.length ? Math.max(...list.map(x=>x.id))+1 : 1;
    list.push(pl); savePlaylists(list); return pl;
  }
  function deletePlaylist(id) { savePlaylists(getPlaylists().filter(p=>p.id!==id)); }

  // Get products that belong to a playlist
  function getPlaylistProducts(pl) {
    const products = getProducts();
    if(pl.filter === 'brand') return products.filter(p=>p.brand===pl.value);
    if(pl.filter === 'year') {
      if(pl.value.includes('-')) {
        const [from,to] = pl.value.split('-').map(Number);
        return products.filter(p=>p.year>=from && p.year<=to);
      }
      return products.filter(p=>String(p.year)===String(pl.value));
    }
    if(pl.filter === 'badge') return products.filter(p=>p.badge===pl.value);
    if(pl.filter === 'ids')   return products.filter(p=>pl.value.split(',').map(Number).includes(p.id));
    return [];
  }

  // ── Settings ──
  function getSettings() {
    const r = localStorage.getItem(KEYS.SETTINGS);
    return r ? {...DEFAULT_SETTINGS,...JSON.parse(r)} : {...DEFAULT_SETTINGS};
  }
  function saveSettings(s) { localStorage.setItem(KEYS.SETTINGS, JSON.stringify(s)); }

  // ── Orders ──
  function getOrders() {
    const r = localStorage.getItem(KEYS.ORDERS);
    return r ? JSON.parse(r) : [];
  }
  function logOrder(o) {
    const list = getOrders();
    o.id = Date.now(); o.date = new Date().toLocaleString('fr-DZ');
    list.unshift(o); localStorage.setItem(KEYS.ORDERS, JSON.stringify(list.slice(0,200)));
    return o;
  }

  function exportAll() {
    return JSON.stringify({
      products:getProducts(), settings:getSettings(),
      orders:getOrders(), playlists:getPlaylists()
    }, null, 2);
  }
  function importData(json) {
    const d = JSON.parse(json);
    if(d.products)  saveProducts(d.products);
    if(d.settings)  saveSettings(d.settings);
    if(d.playlists) savePlaylists(d.playlists);
  }

  // helper: get all images for a product (main + gallery array)
  function getProductImages(p) {
    const imgs = [];
    if(p.img) imgs.push(p.img);
    if(Array.isArray(p.images)) p.images.forEach(i=>{ if(i && !imgs.includes(i)) imgs.push(i); });
    return imgs;
  }

  return {
    getProducts, saveProducts, addProduct, updateProduct, deleteProduct, getProductImages,
    getPlaylists, savePlaylists, addPlaylist, deletePlaylist, getPlaylistProducts,
    getSettings, saveSettings, getOrders, logOrder, exportAll, importData
  };
})();
