// ═══════════════════════════════════════════════
//  RONALDINHO STORE DZ — Admin Logic
// ═══════════════════════════════════════════════
const ADMIN_PASSWORD = 'store2025';
const ALL_SIZES = ['36','37','38','39','40','41','42','43','44','45','46'];
let pendingEdits = {};
let addImages    = [];

document.addEventListener('DOMContentLoaded', () => {
  if(sessionStorage.getItem('rs_admin')===btoa(ADMIN_PASSWORD)) showDashboard();
  document.getElementById('pwd-input')?.addEventListener('keydown',e=>{if(e.key==='Enter')login();});
  buildSizesPicker();
  loadSettings();
});

// ── AUTH ──
function login(){
  const val=document.getElementById('pwd-input').value;
  const err=document.getElementById('login-error');
  if(val===ADMIN_PASSWORD){
    sessionStorage.setItem('rs_admin',btoa(ADMIN_PASSWORD)); showDashboard();
  } else {
    err.textContent='✗ Wrong password';
    document.getElementById('pwd-input').value='';
    document.getElementById('pwd-input').focus();
    setTimeout(()=>err.textContent='',3000);
  }
}
function togglePwd(){
  const i=document.getElementById('pwd-input'),b=document.querySelector('.toggle-pwd');
  i.type=i.type==='password'?'text':'password';
  b.textContent=i.type==='password'?'👁️':'🙈';
}
function logout(){
  sessionStorage.removeItem('rs_admin');
  document.getElementById('admin-dashboard').style.display='none';
  document.getElementById('login-screen').style.display='flex';
  document.getElementById('pwd-input').value='';
}
function showDashboard(){
  document.getElementById('login-screen').style.display='none';
  document.getElementById('admin-dashboard').style.display='block';
  refreshAll();
  setTimeout(function(){ navigateTo('dashboard'); }, 30);
}
function refreshAll(){ renderStats(); renderTable(); renderOrders(); renderPlaylistsAdmin(); loadSettings(); }

// ── NAV ──
function navigateTo(sec){
  document.querySelectorAll('.admin-section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById(`sec-${sec}`)?.classList.add('active');
  document.querySelector(`[data-nav="${sec}"]`)?.classList.add('active');
}

// ── STATS ──
function renderStats(){
  const p=DB.getProducts(),o=DB.getOrders();
  const totalStock=p.reduce((s,x)=>s+(x.stock||0),0);
  sd('ds-total',p.length); sd('ds-featured',p.filter(x=>x.featured).length);
  sd('ds-stock',p.filter(x=>(x.stock||0)>0).length);
  sd('ds-sold',p.filter(x=>(x.stock||0)===0).length);
  sd('ds-units',totalStock); sd('ds-orders',o.length);
  function sd(id,v){const e=document.getElementById(id);if(e)e.textContent=v;}
}

// ── STOCK ──
function stockBadge(stock){
  const s=Math.max(0,parseInt(stock)||0);
  if(s===0) return`<span class="stock-badge zero">Sold out</span>`;
  if(s<=3)  return`<span class="stock-badge low">Low: ${s}</span>`;
  return`<span class="stock-badge high">${s} units</span>`;
}
function changeStock(id,delta){
  const p=DB.getProducts().find(x=>x.id===id); if(!p)return;
  const ns=Math.max(0,(p.stock||0)+delta);
  DB.updateProduct(id,{stock:ns});
  const inp=document.getElementById(`stock-${id}`);
  const bdg=document.getElementById(`stockbadge-${id}`);
  if(inp) inp.value=ns;
  if(bdg) bdg.outerHTML=`<span id="stockbadge-${id}">${stockBadge(ns)}</span>`;
  renderStats(); showToast(`Stock: ${ns} units`);
}
function setStockDirect(id,val){
  const n=Math.max(0,parseInt(val)||0);
  if(!pendingEdits[id]) pendingEdits[id]={};
  pendingEdits[id].stock=n;
  const bdg=document.getElementById(`stockbadge-${id}`);
  if(bdg) bdg.outerHTML=`<span id="stockbadge-${id}">${stockBadge(n)}</span>`;
}

// ── PRODUCTS RENDER ──
function renderTable(){
  const products=DB.getProducts();
  const playlists=DB.getPlaylists();
  const wrap=document.getElementById('products-tbody-wrap');
  if(!wrap) return;
  if(!products.length){
    wrap.innerHTML=`<div style="text-align:center;padding:60px;color:var(--muted);font-size:15px;">No products yet.<br><button class="btn-outl" onclick="navigateTo('add')" style="margin-top:16px;">+ Add first product</button></div>`;
    return;
  }
  wrap.innerHTML=`<div class="products-cards">${products.map(p=>buildProductCard(p,playlists)).join('')}</div>`;
}

function buildProductCard(p,playlists){
  const stock=p.stock??(p.inStock?10:0);
  const imgs=DB.getProductImages(p);

  const sizesHtml=ALL_SIZES.map(s=>{
    const on=p.sizes?.[s];
    return`<span class="psize-chip ${on?'on':''}" onclick="toggleSize(${p.id},'${s}',this)">${s}</span>`;
  }).join('');

  const collectionsHtml=playlists.length
    ? playlists.map(pl=>`
      <label class="pcoll-item">
        <input type="checkbox" ${(p.collectionIds||[]).includes(pl.id)?'checked':''}
          onchange="toggleProductCollection(${p.id},${pl.id},this.checked)">
        <span class="pcoll-dot" style="background:${pl.color||'#C9A84C'}"></span>
        <span class="pcoll-name">${pl.name}</span>
      </label>`).join('')
    : `<span style="font-size:12px;color:var(--muted);">No collections yet</span>`;

  const mainImg = imgs[0] || '';

  // product card preview (how buyer sees it)
  const cardPreview = `
    <div class="admin-card-preview">
      <div class="acp-label">Customer view</div>
      <div class="acp-card">
        <div class="acp-img-wrap" id="acp-img-${p.id}">
          ${mainImg
            ? `<img src="${mainImg}" alt="${p.name}">`
            : `<div class="acp-placeholder">👟</div>`}
          ${p.badge==='new'?'<div class="acp-badge acp-badge-new">New</div>':p.badge==='hot'?'<div class="acp-badge acp-badge-hot">Hot</div>':''}
        </div>
        <div class="acp-info">
          <div class="acp-brand">${p.brand}</div>
          <div class="acp-name">${p.name}</div>
          <div class="acp-price">${Number(p.price).toLocaleString('fr-DZ')} DZD</div>
        </div>
      </div>
    </div>`;

  // photo grid — click to set as main, hover to delete
  const photoGrid = imgs.length
    ? `<div class="admin-photo-grid" id="photogrid-${p.id}">
        ${imgs.map((src,i)=>`
          <div class="admin-photo-item ${i===0?'is-main':''}" id="photo-${p.id}-${i}">
            <div class="api-img-wrap" onclick="setMainPhoto(${p.id},${i})">
              <img src="${src}" alt="Photo ${i+1}">
              ${i===0?'<div class="api-main-badge">★ Main</div>':'<div class="api-set-main">Set as main</div>'}
            </div>
            <button class="api-del" onclick="removeProductImage(${p.id},${i})" title="Remove">✕</button>
          </div>`).join('')}
      </div>`
    : `<div class="admin-no-photos">No photos yet — add some below</div>`;

  const mainThumb=imgs[0]
    ?`<img src="${imgs[0]}" style="width:80px;height:100%;object-fit:cover;display:block;">`
    :`<span style="font-size:32px;">👟</span>`;

  return`
  <div class="pcard" id="pcard-${p.id}">
    <div class="pcard-inner" style="grid-template-columns:1fr;">
      <div class="pcard-body">

        <div class="pcard-top">
          <div class="pcard-name-block">
            <input class="pcard-name" value="${p.name.replace(/"/g,'&quot;')}" placeholder="Product name"
              onchange="markEdit(${p.id},'name',this.value)">
            <div class="pcard-meta">
              <input class="pcard-field pcard-field-brand" value="${p.brand}" placeholder="Brand"
                onchange="markEdit(${p.id},'brand',this.value)">
              <span class="pcard-sep">·</span>
              <input class="pcard-field pcard-field-year" type="number" value="${p.year||2024}" placeholder="Year"
                onchange="markEdit(${p.id},'year',+this.value)">
              <span class="pcard-sep">·</span>
              <input class="pcard-field pcard-field-price" type="number" value="${p.price}" placeholder="Price"
                onchange="markEdit(${p.id},'price',+this.value)">
              <span style="font-size:12px;color:var(--muted);">DZD</span>
            </div>
          </div>
          <span class="pcard-saved" id="psaved-${p.id}">✓ Saved</span>
        </div>

        <div class="pcard-sections">
          <div>
            <div class="psec-label">Stock</div>
            <div class="stock-ctl">
              <button class="stock-ctl-btn" onclick="changeStock(${p.id},-1)">−</button>
              <input type="number" class="stock-ctl-num" id="stock-${p.id}"
                value="${stock}" min="0" oninput="setStockDirect(${p.id},this.value)">
              <button class="stock-ctl-btn" onclick="changeStock(${p.id},+1)">+</button>
            </div>
            <span id="stockbadge-${p.id}">${stockBadge(stock)}</span>
          </div>
          <div>
            <div class="psec-label">Listing</div>
            <div class="listing-row">
              <label class="toggle-sw">
                <input type="checkbox" ${p.featured?'checked':''} onchange="toggleFeatured(${p.id},this.checked)">
                <span class="toggle-sl"></span>
              </label>
              <span class="listing-label">⭐ Featured</span>
            </div>
            <div class="listing-row">
              <label class="toggle-sw">
                <input type="checkbox" ${p.showInAll!==false?'checked':''} onchange="toggleShowInAll(${p.id},this.checked)">
                <span class="toggle-sl"></span>
              </label>
              <span class="listing-label">📋 All products</span>
            </div>
            <select class="psec-select" onchange="markEdit(${p.id},'badge',this.value)">
              <option value="" ${!p.badge?'selected':''}>No badge</option>
              <option value="new" ${p.badge==='new'?'selected':''}>🆕 New</option>
              <option value="hot" ${p.badge==='hot'?'selected':''}>🔥 Hot</option>
            </select>
          </div>
          <div>
            <div class="psec-label">Sizes — click to toggle</div>
            <div class="psizes-grid">${sizesHtml}</div>
          </div>
          <div>
            <div class="psec-label">Collections</div>
            <div class="pcoll-list">${collectionsHtml}</div>
          </div>
        </div>

        <!-- ── PHOTOS SECTION ── -->
        <div class="photos-section">
          <div class="photos-section-inner">
            ${cardPreview}
            <div class="photos-right">
              <div class="psec-label" style="margin-bottom:12px;">
                Photos (${imgs.length})
                <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--muted);font-size:11px;">
                  — click a photo to set it as main
                </span>
              </div>
              ${photoGrid}
              <label class="upload-multi-btn" style="margin-top:12px;">
                + Add photos
                <span style="opacity:0.55;font-size:11px;font-weight:400;">(select multiple)</span>
                <input type="file" accept="image/*" multiple style="display:none;"
                  onchange="handleRowImgs(${p.id},this)">
              </label>
            </div>
          </div>
        </div>

        <div class="pcard-footer">
          <button class="btn-del" onclick="deleteProduct(${p.id})">🗑 Delete</button>
          <button class="btn-save" onclick="saveRow(${p.id})">Save</button>
        </div>

      </div>
    </div>
  </div>`;
}

function setMainPhoto(productId, imgIndex) {
  const p = DB.getProducts().find(x=>x.id===productId); if(!p) return;
  const imgs = DB.getProductImages(p);
  if(imgIndex === 0) return; // already main
  // move clicked photo to front
  const selected = imgs.splice(imgIndex, 1)[0];
  imgs.unshift(selected);
  DB.updateProduct(productId, { img: imgs[0], images: imgs.slice(1) });
  renderTable();
  showToast('★ Main photo updated! Refresh store to see.');
}

function removeProductImage(productId, index){
  const p=DB.getProducts().find(x=>x.id===productId); if(!p)return;
  const imgs=DB.getProductImages(p);
  imgs.splice(index,1);
  DB.updateProduct(productId,{img:imgs[0]||'', images:imgs.slice(1)});
  renderTable(); showToast('Photo removed');
}

function toggleProductCollection(productId, playlistId, checked){
  const p=DB.getProducts().find(x=>x.id===productId); if(!p)return;
  let ids=Array.isArray(p.collectionIds)?[...p.collectionIds]:[];
  if(checked && !ids.includes(playlistId)) ids.push(playlistId);
  if(!checked) ids=ids.filter(x=>x!==playlistId);
  DB.updateProduct(productId,{collectionIds:ids});
  showToast(checked?'Added to collection':'Removed from collection');
}

// ── EDIT HELPERS ──
function markEdit(id,field,value){
  if(!pendingEdits[id]) pendingEdits[id]={}; pendingEdits[id][field]=value;
}
function toggleSize(id,size,el){
  if(!pendingEdits[id]) pendingEdits[id]={};
  const p=DB.getProducts().find(x=>x.id===id);
  const sizes={...(pendingEdits[id].sizes||p.sizes||{})};
  sizes[size]=!sizes[size];
  pendingEdits[id].sizes=sizes;
  el.classList.toggle('on');
}
function toggleFeatured(id,val){ DB.updateProduct(id,{featured:val}); renderStats(); showToast(val?'⭐ Added to Featured':'Removed from Featured'); }
function toggleShowInAll(id,val){ DB.updateProduct(id,{showInAll:val}); showToast(val?'Visible in All Products':'Hidden'); }
function saveRow(id){
  if(pendingEdits[id]){ DB.updateProduct(id,pendingEdits[id]); delete pendingEdits[id]; }
  const t1=document.getElementById(`psaved-${id}`);
  if(t1){ t1.classList.add('show'); setTimeout(()=>t1.classList.remove('show'),2500); }
  renderStats(); showToast('✅ Saved! Refresh the store to see changes.');
}
function saveAll(){
  Object.keys(pendingEdits).forEach(id=>{DB.updateProduct(+id,pendingEdits[id]);});
  pendingEdits={}; renderStats(); renderTable(); showToast('💾 All saved!');
}
function deleteProduct(id){
  if(!confirm('Delete this product?')) return;
  DB.deleteProduct(id); renderStats(); renderTable(); showToast('🗑 Deleted');
}

// ── IMAGE COMPRESSION ──
function compressImage(file, callback){
  const img=new Image(), url=URL.createObjectURL(file);
  img.onload=()=>{
    const MAX=700, scale=Math.min(1,MAX/img.width);
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(img.width*scale);
    canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    const b64=canvas.toDataURL('image/jpeg',0.8);
    URL.revokeObjectURL(url); callback(b64);
  };
  img.onerror=()=>{ URL.revokeObjectURL(url); showToast('⚠ Could not read image.'); };
  img.src=url;
}

// ── MULTI-IMAGE UPLOAD (existing product) ──
function handleRowImgs(productId, input){
  const files=Array.from(input.files); if(!files.length)return;
  const p=DB.getProducts().find(x=>x.id===productId); if(!p)return;
  const existing=DB.getProductImages(p);
  let done=0;
  const newImgs=[...existing];
  showToast(`Processing ${files.length} photo(s)...`);
  files.forEach(file=>{
    compressImage(file, b64=>{
      newImgs.push(b64); done++;
      if(done===files.length){
        try{ DB.updateProduct(productId,{img:newImgs[0]||'', images:newImgs.slice(1)}); }
        catch(e){ showToast('⚠ Storage full — try fewer or smaller photos.'); return; }
        renderTable();
        showToast(`✅ ${files.length} photo(s) saved! Refresh store to see.`);
      }
    });
  });
}

// ── LIGHTBOX PREVIEW ──
function openLightbox(src){
  const existing=document.querySelector('.admin-img-lightbox');
  if(existing) existing.remove();
  const lb=document.createElement('div');
  lb.className='admin-img-lightbox';
  lb.innerHTML=`
    <div class="lightbox-inner">
      <button class="lightbox-close" onclick="closeLightbox()">✕</button>
      <img src="${src}" alt="Preview">
    </div>`;
  lb.addEventListener('click',e=>{ if(e.target===lb) closeLightbox(); });
  document.body.appendChild(lb);
  document.body.style.overflow='hidden';
  // close with Escape
  lb._esc=e=>{ if(e.key==='Escape') closeLightbox(); };
  document.addEventListener('keydown',lb._esc);
}
function closeLightbox(){
  const lb=document.querySelector('.admin-img-lightbox');
  if(lb){ document.removeEventListener('keydown',lb._esc); lb.remove(); }
  document.body.style.overflow='';
}

// ── MULTI-IMAGE UPLOAD (Add Product form) ──
function handleAddImgs(input){
  const files=Array.from(input.files); if(!files.length)return;
  let done=0;
  showToast(`Processing ${files.length} photo(s)...`);
  files.forEach(file=>{
    compressImage(file, b64=>{
      addImages.push(b64); done++;
      renderAddImgPreviews();
      if(done===files.length) showToast(`✅ ${files.length} photo(s) ready!`);
    });
  });
}
function renderAddImgPreviews(){
  const wrap=document.getElementById('add-img-previews'); if(!wrap)return;
  if(!addImages.length){ wrap.innerHTML=''; return; }
  wrap.innerHTML=addImages.map((src,i)=>`
    <div class="admin-img-thumb" onclick="openLightbox('${src}')" title="Click to preview">
      <img src="${src}" alt="Photo ${i+1}">
      ${i===0?'<span class="thumb-main-badge">Main</span>':''}
      <button class="thumb-del-btn" onclick="event.stopPropagation();removeAddImageAt(${i})" title="Remove">✕</button>
    </div>`).join('');
}
function removeAddImageAt(i){ addImages.splice(i,1); renderAddImgPreviews(); }
function clearAddImages(){ addImages=[]; renderAddImgPreviews(); }

setTimeout(()=>{
  const zone=document.getElementById('add-upload-zone'); if(!zone)return;
  zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('drag-over');});
  zone.addEventListener('dragleave',()=>zone.classList.remove('drag-over'));
  zone.addEventListener('drop',e=>{
    e.preventDefault(); zone.classList.remove('drag-over');
    const files=Array.from(e.dataTransfer.files).filter(f=>f.type.startsWith('image/'));
    if(files.length) handleAddImgs({files});
  });
},600);

// ── ADD PRODUCT ──
function buildSizesPicker(){
  const w=document.getElementById('add-sizes-picker'); if(!w)return;
  w.innerHTML=ALL_SIZES.map(s=>`<div class="sz-pick" data-size="${s}" onclick="this.classList.toggle('sel')">${s}</div>`).join('');
}
function addProduct(){
  const g=id=>document.getElementById(id)?.value.trim();
  const name=g('add-name'),brand=g('add-brand'),price=+g('add-price');
  const stock=Math.max(0,parseInt(g('add-stock'))||0);
  const year=parseInt(g('add-year'))||new Date().getFullYear();
  const badge=g('add-badge'),desc=g('add-desc');
  const featured=document.getElementById('add-featured')?.checked||false;
  const showInAll=document.getElementById('add-showinall')?.checked??true;
  if(!name||!brand||!price){showToast('⚠ Fill name, brand and price');return;}
  const sizes={};
  document.querySelectorAll('#add-sizes-picker .sz-pick.sel').forEach(el=>{sizes[el.dataset.size]=true;});
  const p=DB.addProduct({name,brand,price,year,badge,description:desc,
    img:addImages[0]||'', images:addImages.slice(1),
    inStock:stock>0, stock, featured, showInAll, collectionIds:[], sizes});
  renderStats(); renderTable();
  showToast(`✅ "${p.name}" added!`);
  ['add-name','add-brand','add-price','add-stock','add-desc','add-year'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});
  const bs=document.getElementById('add-badge');if(bs)bs.value='';
  const fc=document.getElementById('add-featured');if(fc)fc.checked=false;
  const sa=document.getElementById('add-showinall');if(sa)sa.checked=true;
  document.querySelectorAll('#add-sizes-picker .sz-pick').forEach(el=>el.classList.remove('sel'));
  clearAddImages(); navigateTo('products');
}

// ── PLAYLISTS ──
function renderPlaylistsAdmin(){
  const pls=DB.getPlaylists();
  const wrap=document.getElementById('playlists-admin-list'); if(!wrap)return;
  if(!pls.length){ wrap.innerHTML=`<div style="text-align:center;padding:40px;color:var(--muted);">No collections yet.</div>`; return; }
  wrap.innerHTML=pls.map(pl=>{
    const count=DB.getPlaylistProducts(pl).length;
    return`<div class="playlist-admin-row" style="border-left:3px solid ${pl.color};">
      <div class="pl-emoji">${pl.emoji}</div>
      <div class="pl-info">
        <div class="pl-name">${pl.name}</div>
        <div class="pl-meta">${pl.filter==='brand'?'Brand: '+pl.value:pl.filter==='year'?'Year: '+pl.value:'Filter: '+pl.value} · ${count} products</div>
      </div>
      <div class="pl-actions"><button class="btn-del" onclick="deletePlaylist(${pl.id})">🗑</button></div>
    </div>`;
  }).join('');
}
function addPlaylist(){
  const name=document.getElementById('pl-name')?.value.trim();
  const emoji=document.getElementById('pl-emoji')?.value.trim()||'📁';
  const filter=document.getElementById('pl-filter')?.value;
  const value=document.getElementById('pl-value')?.value.trim();
  const color=document.getElementById('pl-color')?.value||'#C9A84C';
  if(!name||!filter||!value){showToast('⚠ Fill all collection fields');return;}
  DB.addPlaylist({name,emoji,filter,value,color});
  renderPlaylistsAdmin(); renderTable(); showToast(`✅ "${name}" created!`);
  ['pl-name','pl-emoji','pl-value'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});
}
function deletePlaylist(id){
  if(!confirm('Delete this collection?'))return;
  DB.deletePlaylist(id); renderPlaylistsAdmin(); renderTable(); showToast('🗑 Deleted');
}
function onFilterChange(){
  const f=document.getElementById('pl-filter')?.value;
  const hint=document.getElementById('pl-value-hint');
  const inp=document.getElementById('pl-value');
  if(!hint||!inp)return;
  if(f==='brand'){hint.textContent='e.g. Nike, Adidas';inp.placeholder='Nike';}
  if(f==='year') {hint.textContent='e.g. 2024 or 2022-2024';inp.placeholder='2024';}
  if(f==='badge'){hint.textContent='new or hot';inp.placeholder='new';}
}

// ── ORDERS ──
function renderOrders(){
  const orders=DB.getOrders();
  const tbody=document.getElementById('orders-tbody'); if(!tbody)return;
  if(!orders.length){ tbody.innerHTML=`<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted);font-style:italic;">No orders yet.</td></tr>`; return; }
  tbody.innerHTML=orders.map(o=>`
    <tr>
      <td style="font-size:12px;color:var(--muted)">${o.date}</td>
      <td>${o.name}</td><td>${o.phone}</td>
      <td>${o.product} <span style="font-size:11px;color:var(--gold-dark);">${o.brand}</span></td>
      <td style="color:var(--gold)">EU ${o.size}</td>
      <td style="font-weight:600">${Number(o.price).toLocaleString('fr-DZ')} DZD</td>
      <td>${o.city||'—'}</td>
    </tr>`).join('');
}
function clearOrders(){
  if(!confirm('Clear all order history?'))return;
  localStorage.removeItem('rs_orders');
  renderOrders(); renderStats(); showToast('🗑 Orders cleared');
}

// ── SETTINGS ──
function loadSettings(){
  const s=DB.getSettings();
  const f=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v||'';};
  f('set-wa',s.waNumber); f('set-store',s.storeName);
  f('set-ig',s.instagram); f('set-delivery',s.deliveryMsg);
}
function saveSettings(){
  const g=id=>{const e=document.getElementById(id);return e?e.value.trim():'';};
  const cur=DB.getSettings();
  DB.saveSettings({
    waNumber:g('set-wa')||cur.waNumber, storeName:g('set-store')||cur.storeName,
    instagram:g('set-ig')||cur.instagram, currency:'DZD',
    deliveryMsg:g('set-delivery')||cur.deliveryMsg
  });
  showToast('✅ Settings saved!');
}
function exportData(){
  const blob=new Blob([DB.exportAll()],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=`ronaldinho_backup_${new Date().toISOString().slice(0,10)}.json`;
  a.click(); showToast('📤 Backup exported!');
}
function importData(){
  const f=document.getElementById('import-file')?.files[0]; if(!f){showToast('⚠ Select a file');return;}
  const r=new FileReader();
  r.onload=e=>{try{DB.importData(e.target.result);refreshAll();showToast('✅ Imported!');}catch{showToast('✗ Invalid file');}};
  r.readAsText(f);
}

// ── TOAST ──
let _tt;
function showToast(msg){
  const t=document.getElementById('toast'),m=document.getElementById('toast-msg');
  if(!t||!m)return; m.textContent=msg; t.classList.add('show');
  clearTimeout(_tt); _tt=setTimeout(()=>t.classList.remove('show'),3500);
}
