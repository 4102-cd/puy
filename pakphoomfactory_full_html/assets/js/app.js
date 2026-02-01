/* PakphoomFactory Store (HTML Full Demo)
   - Products/Categories shared with Admin via localStorage keys:
     pf_categories, pf_products, pf_orders, pf_account
*/
const PF = (() => {
  const LS = {
    CATS: 'pf_categories',
    PRODS: 'pf_products',
    ORDERS: 'pf_orders',
    ACCOUNT: 'pf_account',
    CART: 'pf_cart'
  };

  const currency = (n) => (Number(n)||0).toLocaleString('th-TH') + ' บาท';

  const defaultCategories = [
    { id: 1, name: 'ปุ๋ยเคมี', slug: 'fertilizer-chem' },
    { id: 2, name: 'ปุ๋ยอินทรีย์ / ปุ๋ยชีวภาพ / ปุ๋ยน้ำ', slug: 'fertilizer-organic' },
    { id: 3, name: 'ปุ๋ยเฉพาะพืช', slug: 'fertilizer-special' },
    { id: 4, name: 'เมล็ดพันธุ์ / ต้นกล้า', slug: 'seed' },
    { id: 5, name: 'สารเคมีเกษตร / ยา', slug: 'chemical' },
    { id: 6, name: 'อุปกรณ์การเกษตร', slug: 'tool' },
    { id: 7, name: 'ระบบน้ำ / ชลประทาน', slug: 'water' },
    { id: 8, name: 'ฮอร์โมน / อาหารเสริม / จุลินทรีย์', slug: 'hormone' }
  ];

  const demoImgs = (seed) => ([
    `https://picsum.photos/800/520?random=${seed}`,
    `https://picsum.photos/800/520?random=${seed+1}`,
    `https://picsum.photos/800/520?random=${seed+2}`
  ]);

  const defaultProducts = [
    { id: 1, name:'ปุ๋ยเคมี 16-16-16', category:'fertilizer-chem', sku:'F-161616', price:650, stock:38, featured:true,
      desc:'ปุ๋ยเคมีสูตรเสมอ เหมาะสำหรับพืชไร่ พืชสวน ใช้ได้หลายชนิด ช่วยเร่งการเจริญเติบโตแบบสมดุล',
      images: demoImgs(11)
    },
    { id: 2, name:'ปุ๋ยเคมี 46-0-0 ยูเรีย', category:'fertilizer-chem', sku:'F-4600', price:720, stock:20, featured:true,
      desc:'ยูเรียเกรดคุณภาพสูง เหมาะสำหรับเร่งใบ เพิ่มไนโตรเจน ทำให้พืชเขียวแข็งแรง',
      images: demoImgs(21)
    },
    { id: 3, name:'ปุ๋ยอินทรีย์เม็ด สูตรปรับปรุงดิน', category:'fertilizer-organic', sku:'OF-01', price:320, stock:55, featured:true,
      desc:'เพิ่มอินทรียวัตถุ ทำให้ดินร่วนซุย รากเดินดี เหมาะสำหรับเกษตรอินทรีย์และปรับสภาพดิน',
      images: demoImgs(31)
    },
    { id: 4, name:'เมล็ดพันธุ์ข้าวหอมมะลิ', category:'seed', sku:'S-RICE01', price:190, stock:120, featured:false,
      desc:'เมล็ดพันธุ์คัดเกรด อัตรางอกดี เหมาะสำหรับปลูกเชิงการค้า ให้ผลผลิตสม่ำเสมอ',
      images: demoImgs(41)
    },
    { id: 5, name:'ยากำจัดวัชพืชชนิดดูดซึม', category:'chemical', sku:'CH-GLY', price:450, stock:16, featured:false,
      desc:'ออกฤทธิ์ดูดซึม กำจัดวัชพืชใบแคบและใบกว้าง ใช้งานสะดวก ควรใช้อย่างระมัดระวังตามฉลาก',
      images: demoImgs(51)
    },
    { id: 6, name:'ถังพ่นยาแบตเตอรี่ 16 ลิตร', category:'tool', sku:'TL-SPR16', price:1490, stock:9, featured:true,
      desc:'ถังพ่นยาไฟฟ้า ความจุ 16 ลิตร ชาร์จหนึ่งครั้งใช้งานได้ยาว มีหัวฉีดหลายแบบในชุด',
      images: demoImgs(61)
    }
  ];

  let categories = [];
  let products = [];
  let cart = [];
  let currentUser = null;
  let activeCategory = 'all';

  function loadSeedIfEmpty() {
    if (!localStorage.getItem(LS.CATS)) localStorage.setItem(LS.CATS, JSON.stringify(defaultCategories));
    if (!localStorage.getItem(LS.PRODS)) localStorage.setItem(LS.PRODS, JSON.stringify(defaultProducts));
  }

  function loadState() {
    loadSeedIfEmpty();
    categories = JSON.parse(localStorage.getItem(LS.CATS) || '[]');
    products = JSON.parse(localStorage.getItem(LS.PRODS) || '[]');
    cart = JSON.parse(localStorage.getItem(LS.CART) || '[]');
    currentUser = JSON.parse(localStorage.getItem(LS.ACCOUNT) || 'null');
  }

  function saveCart() {
    localStorage.setItem(LS.CART, JSON.stringify(cart));
  }

  function setAccountUI() {
    const btn = document.getElementById('btnAccount');
    if (!btn) return;

    if (currentUser?.name) {
      btn.textContent = 'สวัสดี, ' + currentUser.name;
      // fill account fields
      document.getElementById('accName').value = currentUser.name || '';
      document.getElementById('accEmail').value = currentUser.email || '';
      document.getElementById('accPhone').value = currentUser.phone || '';
      document.getElementById('accAddress').value = currentUser.address || '';
      // fill checkout fields
      document.getElementById('custName').value = currentUser.name || '';
      document.getElementById('custPhone').value = currentUser.phone || '';
      document.getElementById('custAddress').value = currentUser.address || '';
      document.getElementById('custEmail').value = currentUser.email || '';
    } else {
      btn.textContent = 'สมัครสมาชิก / เข้าสู่ระบบ';
    }
  }

  function renderCategories() {
    const list = document.getElementById('categoryList');
    if (!list) return;

    const btnTpl = (slug, name, active=false) => `
      <button class="list-group-item list-group-item-action ${active?'active':''}"
        data-category="${slug}" onclick="PF.selectCategory('${slug}', this)">
        ${name}
      </button>`;

    let html = btnTpl('all', 'ทั้งหมด', activeCategory==='all');
    categories.forEach(c => html += btnTpl(c.slug, c.name, activeCategory===c.slug));
    list.innerHTML = html;
  }

  function getCategoryName(slug) {
    if (slug === 'all') return 'ทั้งหมด';
    return categories.find(c => c.slug === slug)?.name || slug;
  }

  function sortProducts(list) {
    const sort = document.getElementById('sortSelect')?.value || 'featured';
    const cp = list.slice();

    if (sort === 'featured') {
      cp.sort((a,b) => (b.featured?1:0) - (a.featured?1:0) || (a.id-b.id));
    } else if (sort === 'price_asc') {
      cp.sort((a,b) => (a.price||0) - (b.price||0));
    } else if (sort === 'price_desc') {
      cp.sort((a,b) => (b.price||0) - (a.price||0));
    } else if (sort === 'name_asc') {
      cp.sort((a,b) => (a.name||'').localeCompare(b.name||''));
    }
    return cp;
  }

  function renderProducts() {
    const container = document.getElementById('productContainer');
    if (!container) return;

    // filter base
    let list = products.slice();
    list = sortProducts(list);

    // apply current filter (category + search/advanced)
    const activeBtn = document.querySelector('#categoryList button.active');
    activeCategory = activeBtn ? activeBtn.dataset.category : activeCategory;

    const q = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    const advName = (document.getElementById('advName')?.value || '').toLowerCase().trim();
    const priceMax = parseFloat(document.getElementById('advPriceMax')?.value || '0');
    const inStock = document.getElementById('advInStock')?.value || 'all';
    const fromAdvanced = window.__pf_from_advanced === true;
    const textQ = fromAdvanced ? advName : q;

    list = list.filter(p => {
      const matchCat = (activeCategory === 'all') || (p.category === activeCategory);
      const name = (p.name||'').toLowerCase();
      const desc = (p.desc||'').toLowerCase();
      const matchText = textQ ? (name.includes(textQ) || desc.includes(textQ)) : true;
      const matchPrice = priceMax > 0 ? (Number(p.price||0) <= priceMax) : true;
      const matchStock = (inStock === 'in') ? (Number(p.stock||0) > 0) : true;
      return matchCat && matchText && matchPrice && matchStock;
    });

    // render
    const makeCard = (p) => {
      const catName = getCategoryName(p.category);
      const badgeClass =
        p.category === 'chemical' ? 'bg-danger' :
        p.category === 'seed' ? 'bg-primary' :
        p.category === 'tool' ? 'bg-dark' :
        'bg-success';

      const img = (p.images && p.images[0]) ? p.images[0] : 'https://picsum.photos/800/520?random=99';
      const stockText = Number(p.stock||0) > 0 ? `คงเหลือ ${p.stock}` : 'สินค้าหมด';

      return `
        <div class="col-md-4 mb-4">
          <div class="card product-card h-100 shadow-sm">
            <img src="${img}" class="card-img-top" alt="${escapeHtml(p.name)}">
            <div class="card-body d-flex flex-column">
              <div class="d-flex align-items-center justify-content-between">
                <span class="badge ${badgeClass} badge-category">${escapeHtml(catName)}</span>
                <span class="badge bg-light text-dark">${escapeHtml(stockText)}</span>
              </div>
              <h5 class="card-title mt-2">${escapeHtml(p.name)}</h5>
              <p class="card-text small text-muted">${escapeHtml(shorten(p.desc, 92))}</p>
              <div class="fw-bold text-success mt-auto">${currency(p.price)}</div>
              <div class="d-flex gap-2 mt-2">
                <button class="btn btn-outline-success btn-sm flex-fill" onclick="PF.openDetail(${p.id})">รายละเอียด</button>
                <button class="btn btn-warning btn-sm flex-fill" onclick="PF.addToCart(${p.id})" ${Number(p.stock||0)<=0?'disabled':''}>
                  หยิบใส่ตะกร้า
                </button>
              </div>
            </div>
          </div>
        </div>`;
    };

    container.innerHTML = list.map(makeCard).join('');

    const alertBox = document.getElementById('noProductsAlert');
    if (alertBox) alertBox.classList.toggle('d-none', list.length !== 0);

    // reset advanced flag after render
    window.__pf_from_advanced = false;
  }

  function shorten(s, n) {
    const t = (s||'').trim();
    return t.length <= n ? t : (t.slice(0, n-1) + '…');
  }

  function escapeHtml(str) {
    return (str||'').replace(/[&<>"']/g, m => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
    }[m]));
  }

  function selectCategory(slug, btnEl) {
    activeCategory = slug;
    document.querySelectorAll('#categoryList button').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    renderProducts();
  }

  function filterProducts(fromAdvanced=false) {
    window.__pf_from_advanced = !!fromAdvanced;
    renderProducts();
  }

  function addToCart(productId) {
    const p = products.find(x => x.id === Number(productId));
    if (!p) return;

    const found = cart.find(i => i.productId === p.id);
    if (found) {
      if (found.qty + 1 > Number(p.stock||999999)) {
        alert('จำนวนเกินสต็อก');
        return;
      }
      found.qty += 1;
    } else {
      cart.push({ productId: p.id, name: p.name, price: Number(p.price||0), qty: 1 });
    }
    saveCart();
    renderCart();
    updateOrderSummary();
  }

  function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
    updateOrderSummary();
  }

  function updateQty(index, value) {
    const qty = parseInt(value || '1', 10);
    if (qty <= 0) return removeItem(index);

    const item = cart[index];
    const p = products.find(x => x.id === item.productId);
    const max = Number(p?.stock ?? 999999);
    if (qty > max) {
      alert('จำนวนเกินสต็อก');
      return;
    }
    cart[index].qty = qty;
    saveCart();
    renderCart();
    updateOrderSummary();
  }

  function cartTotals() {
    const items = cart.reduce((s,i)=>s+(i.qty||0),0);
    const total = cart.reduce((s,i)=>s+(i.price||0)*(i.qty||0),0);
    return {items, total};
  }

  function renderCart() {
    const cartBody = document.getElementById('cartBody');
    const cartCount = document.getElementById('cartCount');
    const kpiTotal = document.getElementById('kpiCartTotal');
    const kpiItems = document.getElementById('kpiCartItems');

    const {items, total} = cartTotals();

    if (cartCount) cartCount.textContent = String(items);
    if (kpiTotal) kpiTotal.textContent = currency(total);
    if (kpiItems) kpiItems.textContent = String(items);

    if (!cartBody) return;

    if (cart.length === 0) {
      cartBody.innerHTML = '<p>ยังไม่มีสินค้าในตะกร้า</p>';
      return;
    }

    let html = '<table class="table table-sm">';
    html += '<thead><tr><th>สินค้า</th><th style="width:90px">จำนวน</th><th style="width:110px">รวม</th><th></th></tr></thead><tbody>';

    cart.forEach((item, index) => {
      const sum = (item.price||0)*(item.qty||0);
      html += `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td><input type="number" min="1" value="${item.qty}" class="form-control form-control-sm" onchange="PF.updateQty(${index}, this.value)"></td>
          <td>${currency(sum)}</td>
          <td><button class="btn btn-sm btn-outline-danger" onclick="PF.removeItem(${index})">ลบ</button></td>
        </tr>`;
    });

    html += `<tr><th colspan="2" class="text-end">ยอดรวม</th><th colspan="2">${currency(total)}</th></tr>`;
    html += '</tbody></table>';

    cartBody.innerHTML = html;
  }

  function goToPayment() {
    const offcanvasEl = document.getElementById('cartCanvas');
    const offcanvas = bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (offcanvas) offcanvas.hide();
    document.getElementById('payment')?.scrollIntoView({ behavior:'smooth' });
    updateOrderSummary();
  }

  function updateOrderSummary() {
    const summary = document.getElementById('orderSummary');
    if (!summary) return;

    const {total} = cartTotals();
    if (cart.length === 0) {
      summary.innerHTML = 'ยังไม่มีสินค้าในตะกร้า';
      return;
    }
    let lines = '<ul class="mb-2">';
    cart.forEach(item => {
      const sum = (item.price||0)*(item.qty||0);
      lines += `<li>${escapeHtml(item.name)} x ${item.qty} = ${currency(sum)}</li>`;
    });
    lines += '</ul>';
    lines += `<strong>ยอดรวม: ${currency(total)}</strong>`;
    summary.innerHTML = lines;
  }

  function saveAccount() {
    const name = document.getElementById('accName').value.trim();
    const email = document.getElementById('accEmail').value.trim();
    const phone = document.getElementById('accPhone').value.trim();
    const password = document.getElementById('accPassword').value.trim();
    const address = document.getElementById('accAddress').value.trim();

    if (!name || !email || !password) {
      alert('กรุณากรอกชื่อ อีเมล และรหัสผ่าน');
      return;
    }

    currentUser = { name, email, phone, address };
    localStorage.setItem(LS.ACCOUNT, JSON.stringify(currentUser));
    setAccountUI();

    // close modal
    const modalEl = document.getElementById('accountModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal?.hide();
    alert('เข้าสู่ระบบเรียบร้อย (เดโม)');
  }

  function logoutAccount() {
    localStorage.removeItem(LS.ACCOUNT);
    currentUser = null;
    setAccountUI();
    alert('ออกจากระบบแล้ว (เดโม)');
  }

  function checkout() {
    if (cart.length === 0) {
      alert('กรุณาเลือกสินค้าใส่ตะกร้าก่อน');
      return;
    }

    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const address = document.getElementById('custAddress').value.trim();
    const email = document.getElementById('custEmail').value.trim();

    if (!name || !phone || !address) {
      alert('กรุณากรอกข้อมูลลูกค้าให้ครบ');
      return;
    }

    // decrement stock
    const newProducts = products.map(p => ({...p}));
    for (const item of cart) {
      const p = newProducts.find(x => x.id === item.productId);
      if (!p) continue;
      const newStock = Number(p.stock||0) - Number(item.qty||0);
      if (newStock < 0) {
        alert('สต็อกไม่พอ: ' + p.name);
        return;
      }
      p.stock = newStock;
    }
    products = newProducts;
    localStorage.setItem(LS.PRODS, JSON.stringify(products));

    const {total} = cartTotals();
    const order = {
      id: Date.now(),
      createdAt: new Date().toLocaleString('th-TH'),
      customer: { name, phone, address, email },
      items: cart.map(i => ({ productId:i.productId, name:i.name, qty:i.qty, price:i.price })),
      total,
      paymentStatus: 'รอตรวจสอบสลิป',
      shippingStatus: 'ยังไม่จัดส่ง'
    };
    const orders = JSON.parse(localStorage.getItem(LS.ORDERS) || '[]');
    orders.push(order);
    localStorage.setItem(LS.ORDERS, JSON.stringify(orders));

    // clear cart
    cart = [];
    saveCart();
    renderCart();
    updateOrderSummary();
    renderOrderHistory();
    renderProducts();

    document.getElementById('submitResult')?.classList.remove('d-none');
    setTimeout(()=>document.getElementById('submitResult')?.classList.add('d-none'), 6500);
  }

  function renderOrderHistory() {
    const box = document.getElementById('orderHistoryBody');
    if (!box) return;

    const orders = JSON.parse(localStorage.getItem(LS.ORDERS) || '[]');
    if (orders.length === 0) {
      box.innerHTML = 'ยังไม่มีประวัติการสั่งซื้อ';
      return;
    }

    let html = '<div class="table-responsive"><table class="table table-sm table-striped align-middle">';
    html += '<thead><tr><th>เลขที่คำสั่งซื้อ</th><th>วันที่</th><th>ชื่อลูกค้า</th><th>ยอดรวม</th><th>สถานะชำระเงิน</th><th>สถานะจัดส่ง</th><th>ที่อยู่จัดส่ง</th><th>รายละเอียดสินค้า</th></tr></thead><tbody>';

    orders.slice().reverse().forEach(o => {
      let itemsHtml = '<ul class="mb-0 small">';
      o.items.forEach(it => itemsHtml += `<li>${escapeHtml(it.name)} x ${it.qty}</li>`);
      itemsHtml += '</ul>';

      html += `<tr>
        <td>#${o.id}</td>
        <td>${escapeHtml(o.createdAt)}</td>
        <td>${escapeHtml(o.customer?.name || '')}</td>
        <td>${currency(o.total)}</td>
        <td>${escapeHtml(o.paymentStatus || '')}</td>
        <td>${escapeHtml(o.shippingStatus || '')}</td>
        <td><small>${escapeHtml(o.customer?.address || '')}</small></td>
        <td>${itemsHtml}</td>
      </tr>`;
    });

    html += '</tbody></table></div>';
    box.innerHTML = html;
  }

  function openDetail(productId) {
    const p = products.find(x => x.id === Number(productId));
    if (!p) return;

    const modalEl = document.getElementById('detailModal');
    const title = document.getElementById('detailTitle');
    const badge = document.getElementById('detailBadge');
    const sku = document.getElementById('detailSku');
    const stock = document.getElementById('detailStock');
    const desc = document.getElementById('detailDesc');
    const price = document.getElementById('detailPrice');
    const mainImg = document.getElementById('detailMainImg');
    const thumbs = document.getElementById('detailThumbs');
    const addBtn = document.getElementById('detailAddBtn');

    title.textContent = p.name;
    badge.textContent = getCategoryName(p.category);
    sku.textContent = p.sku ? ('SKU: '+p.sku) : 'SKU: -';
    stock.textContent = Number(p.stock||0) > 0 ? ('คงเหลือ: '+p.stock) : 'สินค้าหมด';
    desc.textContent = p.desc || '';
    price.textContent = currency(p.price);

    const imgs = (p.images && p.images.length) ? p.images : demoImgs(99);
    mainImg.src = imgs[0];
    mainImg.alt = p.name;

    thumbs.innerHTML = imgs.map((u, idx) => `
      <img src="${u}" class="pf-imgthumb ${idx===0?'active':''}" alt="" onclick="PF.swapDetailImg('${u}', this)">
    `).join('');

    addBtn.onclick = () => addToCart(p.id);
    addBtn.disabled = Number(p.stock||0) <= 0;

    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  function swapDetailImg(url, el) {
    const mainImg = document.getElementById('detailMainImg');
    mainImg.src = url;
    document.querySelectorAll('#detailThumbs .pf-imgthumb').forEach(x => x.classList.remove('active'));
    el.classList.add('active');
  }

  function resetDemo() {
    if (!confirm('รีเซ็ตข้อมูลเดโม (สินค้า/หมวด/ออเดอร์/ตะกร้า) ?')) return;
    localStorage.removeItem(LS.CATS);
    localStorage.removeItem(LS.PRODS);
    localStorage.removeItem(LS.ORDERS);
    localStorage.removeItem(LS.CART);
    loadState();
    renderCategories();
    renderProducts();
    renderCart();
    renderOrderHistory();
    updateOrderSummary();
    alert('รีเซ็ตเรียบร้อย');
  }

  function init() {
    loadState();
    renderCategories();
    // ensure one is active
    const firstBtn = document.querySelector('#categoryList button[data-category="all"]');
    if (firstBtn) firstBtn.classList.add('active');

    renderProducts();
    renderCart();
    setAccountUI();
    renderOrderHistory();
    updateOrderSummary();
  }

  return {
    init,
    selectCategory,
    filterProducts,
    renderProducts,
    addToCart,
    removeItem,
    updateQty,
    goToPayment,
    updateOrderSummary,
    saveAccount,
    logoutAccount,
    checkout,
    openDetail,
    swapDetailImg,
    resetDemo
  };
})();

document.addEventListener('DOMContentLoaded', PF.init);
