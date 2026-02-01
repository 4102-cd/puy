/* PakphoomFactory Admin (HTML Full Demo)
   - Admin manages pf_categories & pf_products used by Store
   - Orders from Store in pf_orders
*/
const ADM = (() => {
  const LS = {
    CATS: 'pf_categories',
    PRODS: 'pf_products',
    ORDERS: 'pf_orders',
    ACCOUNT: 'pf_account',
    ADMIN: 'pf_admin_logged'
  };

  const demoCredentials = { user:'admin', pass:'admin123' };

  const currency = (n) => (Number(n)||0).toLocaleString('th-TH') + ' บาท';

  let prodTable, catTable, custTable, ordTable;

  const slugify = (s) => (s||'')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g,'')
    .replace(/\s+/g,'-')
    .replace(/-+/g,'-');

  function ensureSeed() {
    if (!localStorage.getItem(LS.CATS) || !localStorage.getItem(LS.PRODS)) {
      // reuse store seed by simply visiting store first or do a tiny seed here
      const cats = [
        { id: 1, name: 'ปุ๋ยเคมี', slug: 'fertilizer-chem' },
        { id: 2, name: 'ปุ๋ยอินทรีย์ / ปุ๋ยชีวภาพ / ปุ๋ยน้ำ', slug: 'fertilizer-organic' },
        { id: 3, name: 'ปุ๋ยเฉพาะพืช', slug: 'fertilizer-special' },
        { id: 4, name: 'เมล็ดพันธุ์ / ต้นกล้า', slug: 'seed' },
        { id: 5, name: 'สารเคมีเกษตร / ยา', slug: 'chemical' },
        { id: 6, name: 'อุปกรณ์การเกษตร', slug: 'tool' },
        { id: 7, name: 'ระบบน้ำ / ชลประทาน', slug: 'water' },
        { id: 8, name: 'ฮอร์โมน / อาหารเสริม / จุลินทรีย์', slug: 'hormone' }
      ];
      if (!localStorage.getItem(LS.CATS)) localStorage.setItem(LS.CATS, JSON.stringify(cats));
      if (!localStorage.getItem(LS.PRODS)) localStorage.setItem(LS.PRODS, JSON.stringify([]));
    }
  }

  function loadCats() { return JSON.parse(localStorage.getItem(LS.CATS) || '[]'); }
  function loadProds(){ return JSON.parse(localStorage.getItem(LS.PRODS)|| '[]'); }
  function loadOrders(){ return JSON.parse(localStorage.getItem(LS.ORDERS)|| '[]'); }

  function saveCats(c){ localStorage.setItem(LS.CATS, JSON.stringify(c)); }
  function saveProds(p){ localStorage.setItem(LS.PRODS, JSON.stringify(p)); }
  function saveOrders(o){ localStorage.setItem(LS.ORDERS, JSON.stringify(o)); }

  function login() {
    const u = document.getElementById('adminUser').value.trim();
    const p = document.getElementById('adminPass').value.trim();
    if (u === demoCredentials.user && p === demoCredentials.pass) {
      localStorage.setItem(LS.ADMIN, '1');
      showApp();
    } else {
      alert('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เดโม: admin / admin123)');
    }
  }

  function logout() {
    localStorage.removeItem(LS.ADMIN);
    location.reload();
  }

  function showApp() {
    document.getElementById('adminLogin').classList.add('d-none');
    document.getElementById('adminApp').classList.remove('d-none');

    initTables();
    refreshAll();
  }

  function initTables() {
    if (prodTable) return;

    prodTable = $('#productTable').DataTable({ pageLength: 10 });
    catTable  = $('#catTable').DataTable({ pageLength: 10 });
    custTable = $('#custTable').DataTable({ pageLength: 10 });
    ordTable  = $('#orderTable').DataTable({ pageLength: 10 });
  }

  function refreshAll() {
    refreshCategoryTable();
    refreshProductTable();
    refreshOrderTable();
    refreshCustomerTable();
  }

  function refreshCategoryTable() {
    const cats = loadCats();
    catTable.clear();
    cats.forEach(c => {
      catTable.row.add([
        c.id,
        escapeHtml(c.name),
        `<code>${escapeHtml(c.slug)}</code>`,
        `
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-success" onclick="ADM.editCategory(${c.id})">แก้ไข</button>
            <button class="btn btn-sm btn-outline-danger" onclick="ADM.deleteCategory(${c.id})">ลบ</button>
          </div>
        `
      ]);
    });
    catTable.draw(false);

    // update product modal category select
    const sel = document.getElementById('pf_category');
    if (sel) {
      sel.innerHTML = cats.map(c => `<option value="${c.slug}">${escapeHtml(c.name)}</option>`).join('');
    }
  }

  function refreshProductTable() {
    const cats = loadCats();
    const catName = (slug) => cats.find(c=>c.slug===slug)?.name || slug;

    const prods = loadProds();
    prodTable.clear();
    prods.forEach(p => {
      prodTable.row.add([
        p.id,
        escapeHtml(p.name),
        escapeHtml(catName(p.category)),
        `<code>${escapeHtml(p.sku||'-')}</code>`,
        currency(p.price),
        escapeHtml(String(p.stock ?? 0)),
        p.featured ? '<span class="badge bg-success">แนะนำ</span>' : '<span class="badge bg-light text-dark">-</span>',
        `
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-success" onclick="ADM.editProduct(${p.id})">แก้ไข</button>
            <button class="btn btn-sm btn-outline-danger" onclick="ADM.deleteProduct(${p.id})">ลบ</button>
          </div>
        `
      ]);
    });
    prodTable.draw(false);
  }

  function refreshOrderTable() {
    const orders = loadOrders();
    ordTable.clear();
    orders.slice().reverse().forEach(o => {
      ordTable.row.add([
        `#${o.id}`,
        escapeHtml(o.createdAt || ''),
        escapeHtml(o.customer?.name || ''),
        currency(o.total),
        `<span class="badge bg-light text-dark">${escapeHtml(o.paymentStatus || '')}</span>`,
        `<span class="badge bg-light text-dark">${escapeHtml(o.shippingStatus || '')}</span>`,
        `<small>${escapeHtml(o.customer?.address || '')}</small>`,
        `
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-success" onclick="ADM.viewOrder(${o.id})">ดู</button>
            <button class="btn btn-sm btn-outline-danger" onclick="ADM.deleteOrder(${o.id})">ลบ</button>
          </div>
        `
      ]);
    });
    ordTable.draw(false);
  }

  function refreshCustomerTable() {
    // Customers: from pf_account + unique from orders
    const acc = JSON.parse(localStorage.getItem(LS.ACCOUNT) || 'null');
    const orders = loadOrders();

    const map = new Map();
    let id = 1;

    if (acc?.email) {
      map.set(acc.email, { id:id++, name:acc.name||'', email:acc.email||'', phone:acc.phone||'', address:acc.address||'' });
    }

    orders.forEach(o => {
      const c = o.customer || {};
      const key = c.email || (c.phone ? ('phone:'+c.phone) : ('name:'+c.name));
      if (!map.has(key)) {
        map.set(key, { id:id++, name:c.name||'', email:c.email||'', phone:c.phone||'', address:c.address||'' });
      }
    });

    const customers = Array.from(map.values());

    custTable.clear();
    customers.forEach(c => {
      custTable.row.add([
        c.id,
        escapeHtml(c.name),
        escapeHtml(c.email || '-'),
        escapeHtml(c.phone || '-'),
        `<small>${escapeHtml(c.address || '-')}</small>`,
        `<button class="btn btn-sm btn-outline-danger" onclick="ADM.deleteCustomer('${escapeJs(c.email || c.phone || c.name)}')">ลบ (เดโม)</button>`
      ]);
    });
    custTable.draw(false);
  }

  function openProductModal() {
    document.getElementById('productModalTitle').textContent = 'เพิ่มสินค้า';
    setProductForm(null);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('productModal')).show();
  }

  function editProduct(id) {
    const p = loadProds().find(x => x.id === Number(id));
    if (!p) return;
    document.getElementById('productModalTitle').textContent = 'แก้ไขสินค้า';
    setProductForm(p);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('productModal')).show();
  }

  function setProductForm(p) {
    document.getElementById('pf_id').value = p?.id || '';
    document.getElementById('pf_name').value = p?.name || '';
    document.getElementById('pf_sku').value = p?.sku || '';
    document.getElementById('pf_price').value = p?.price ?? '';
    document.getElementById('pf_stock').value = p?.stock ?? 0;
    document.getElementById('pf_desc').value = p?.desc || '';
    document.getElementById('pf_images').value = (p?.images || []).join('\n');
    document.getElementById('pf_featured').checked = !!p?.featured;

    // ensure category select is filled
    refreshCategoryTable();
    document.getElementById('pf_category').value = p?.category || (loadCats()[0]?.slug || '');
  }

  function saveProduct() {
    const id = document.getElementById('pf_id').value.trim();
    const name = document.getElementById('pf_name').value.trim();
    const sku = document.getElementById('pf_sku').value.trim();
    const category = document.getElementById('pf_category').value;
    const price = Number(document.getElementById('pf_price').value || 0);
    const stock = Number(document.getElementById('pf_stock').value || 0);
    const desc = document.getElementById('pf_desc').value.trim();
    const imagesText = document.getElementById('pf_images').value.trim();
    const featured = document.getElementById('pf_featured').checked;

    if (!name || !category || !desc) {
      alert('กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    let images = imagesText
      ? imagesText.split('\n').map(s=>s.trim()).filter(Boolean)
      : [
          `https://picsum.photos/800/520?random=${Math.floor(Math.random()*200)+1}`,
          `https://picsum.photos/800/520?random=${Math.floor(Math.random()*200)+1}`,
          `https://picsum.photos/800/520?random=${Math.floor(Math.random()*200)+1}`
        ];

    const prods = loadProds();
    if (id) {
      const idx = prods.findIndex(x => x.id === Number(id));
      if (idx >= 0) {
        prods[idx] = { ...prods[idx], name, sku, category, price, stock, desc, images, featured };
      }
    } else {
      const nextId = prods.length ? Math.max(...prods.map(p=>p.id)) + 1 : 1;
      prods.push({ id: nextId, name, sku, category, price, stock, desc, images, featured });
    }

    saveProds(prods);
    refreshProductTable();
    bootstrap.Modal.getInstance(document.getElementById('productModal'))?.hide();
    alert('บันทึกสินค้าเรียบร้อย');
  }

  function deleteProduct(id) {
    if (!confirm('ลบสินค้านี้?')) return;
    const prods = loadProds().filter(p => p.id !== Number(id));
    saveProds(prods);
    refreshProductTable();
  }

  function openCategoryModal() {
    document.getElementById('categoryModalTitle').textContent = 'เพิ่มประเภทสินค้า';
    document.getElementById('cf_id').value = '';
    document.getElementById('cf_name').value = '';
    document.getElementById('cf_slug').value = '';
    bootstrap.Modal.getOrCreateInstance(document.getElementById('categoryModal')).show();
  }

  function editCategory(id) {
    const c = loadCats().find(x => x.id === Number(id));
    if (!c) return;
    document.getElementById('categoryModalTitle').textContent = 'แก้ไขประเภทสินค้า';
    document.getElementById('cf_id').value = c.id;
    document.getElementById('cf_name').value = c.name;
    document.getElementById('cf_slug').value = c.slug;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('categoryModal')).show();
  }

  function saveCategory() {
    const id = document.getElementById('cf_id').value.trim();
    const name = document.getElementById('cf_name').value.trim();
    let slug = document.getElementById('cf_slug').value.trim();

    if (!name) return;
    if (!slug) slug = slugify(name);

    const cats = loadCats();
    if (id) {
      const idx = cats.findIndex(x => x.id === Number(id));
      if (idx >= 0) cats[idx] = { ...cats[idx], name, slug };
    } else {
      const nextId = cats.length ? Math.max(...cats.map(c=>c.id)) + 1 : 1;
      cats.push({ id: nextId, name, slug });
    }

    saveCats(cats);
    refreshCategoryTable();
    bootstrap.Modal.getInstance(document.getElementById('categoryModal'))?.hide();
    alert('บันทึกประเภทสินค้าเรียบร้อย');
  }

  function deleteCategory(id) {
    const cats = loadCats();
    const c = cats.find(x=>x.id===Number(id));
    if (!c) return;
    if (!confirm(`ลบประเภท "${c.name}" ? (สินค้าในหมวดนี้ยังอยู่ แต่จะโชว์ slug เดิม)`)) return;
    saveCats(cats.filter(x => x.id !== Number(id)));
    refreshCategoryTable();
  }

  function viewOrder(orderId) {
    const o = loadOrders().find(x => x.id === Number(orderId));
    if (!o) return;

    const items = (o.items || []).map(it =>
      `<li>${escapeHtml(it.name)} x ${it.qty} = ${currency((it.price||0)*(it.qty||0))}</li>`
    ).join('');

    const body = `
      <div class="row g-3">
        <div class="col-md-6">
          <div class="pf-kpi">
            <div class="label">เลขที่ออเดอร์</div>
            <div class="value">#${o.id}</div>
            <div class="label mt-2">วันที่</div>
            <div>${escapeHtml(o.createdAt || '')}</div>
            <div class="label mt-2">ยอดรวม</div>
            <div class="value">${currency(o.total)}</div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="pf-kpi">
            <div class="label">ลูกค้า</div>
            <div class="value" style="font-size:1.05rem">${escapeHtml(o.customer?.name || '')}</div>
            <div class="label mt-2">เบอร์</div>
            <div>${escapeHtml(o.customer?.phone || '')}</div>
            <div class="label mt-2">อีเมล</div>
            <div>${escapeHtml(o.customer?.email || '-')}</div>
          </div>
        </div>
        <div class="col-12">
          <div class="pf-kpi">
            <div class="label">ที่อยู่จัดส่ง</div>
            <div>${escapeHtml(o.customer?.address || '')}</div>
          </div>
        </div>

        <div class="col-md-6">
          <label class="form-label">สถานะชำระเงิน</label>
          <select class="form-select" id="payStatus">
            ${['รอตรวจสอบสลิป','ชำระแล้ว','ชำระไม่สำเร็จ','ยกเลิก'].map(s=>`<option ${o.paymentStatus===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="col-md-6">
          <label class="form-label">สถานะจัดส่ง</label>
          <select class="form-select" id="shipStatus">
            ${['ยังไม่จัดส่ง','เตรียมจัดส่ง','จัดส่งแล้ว','ตีกลับ/ยกเลิก'].map(s=>`<option ${o.shippingStatus===s?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>

        <div class="col-12">
          <div class="pf-kpi">
            <div class="label">รายการสินค้า</div>
            <ul class="mb-0">${items}</ul>
          </div>
        </div>

        <div class="col-12 text-end">
          <button class="btn btn-success" onclick="ADM.updateOrderStatus(${o.id})">บันทึกสถานะ</button>
        </div>
      </div>
    `;

    document.getElementById('orderModalTitle').textContent = `รายละเอียดออเดอร์ #${o.id}`;
    document.getElementById('orderModalBody').innerHTML = body;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('orderModal')).show();
  }

  function updateOrderStatus(orderId) {
    const pay = document.getElementById('payStatus').value;
    const ship = document.getElementById('shipStatus').value;
    const orders = loadOrders();
    const idx = orders.findIndex(x => x.id === Number(orderId));
    if (idx >= 0) {
      orders[idx].paymentStatus = pay;
      orders[idx].shippingStatus = ship;
      saveOrders(orders);
      refreshOrderTable();
      bootstrap.Modal.getInstance(document.getElementById('orderModal'))?.hide();
      alert('อัปเดตสถานะเรียบร้อย');
    }
  }

  function deleteOrder(orderId) {
    if (!confirm('ลบออเดอร์นี้?')) return;
    const orders = loadOrders().filter(o => o.id !== Number(orderId));
    saveOrders(orders);
    refreshOrderTable();
    refreshCustomerTable();
  }

  function deleteCustomer(_key) {
    alert('เดโม: ลูกค้าถูกสร้างจากออเดอร์/บัญชีในหน้าร้าน จึงลบจริงไม่ได้ในระบบ HTML นี้\nถ้าต้องการแบบลบได้จริง ให้ทำฐานข้อมูล PHP/MySQL');
  }

  function seedDemo() {
    if (!confirm('รีเซ็ตหมวด + สินค้าเดโม?')) return;
    localStorage.removeItem(LS.CATS);
    localStorage.removeItem(LS.PRODS);
    ensureSeed();
    refreshAll();
    alert('รีเซ็ตเดโมเรียบร้อย (เปิดหน้าร้านจะเห็นสินค้าใหม่)');
  }

  function clearOrders() {
    if (!confirm('ล้างออเดอร์ทั้งหมด?')) return;
    localStorage.removeItem(LS.ORDERS);
    refreshOrderTable();
    refreshCustomerTable();
    alert('ล้างออเดอร์แล้ว');
  }

  function clearCustomers() {
    if (!confirm('ล้างบัญชีลูกค้าเดโม (pf_account) ?')) return;
    localStorage.removeItem(LS.ACCOUNT);
    refreshCustomerTable();
    alert('ล้างบัญชีลูกค้าแล้ว');
  }

  function escapeHtml(str) {
    return (str||'').replace(/[&<>"']/g, m => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
    }[m]));
  }
  function escapeJs(str) { return (str||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'"); }

  function init() {
    ensureSeed();
    if (localStorage.getItem(LS.ADMIN) === '1') showApp();
  }

  return {
    init,
    login,
    logout,
    openProductModal,
    editProduct,
    saveProduct,
    deleteProduct,
    openCategoryModal,
    editCategory,
    saveCategory,
    deleteCategory,
    viewOrder,
    updateOrderStatus,
    deleteOrder,
    deleteCustomer,
    seedDemo,
    clearOrders,
    clearCustomers
  };
})();

document.addEventListener('DOMContentLoaded', ADM.init);
