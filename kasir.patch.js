/* ================================================================
   KASIR — DonatJS Component & Controller
   Route  : ?kasir  → pages.kasir  → section: 'kasir'
   Prinsip: Scalable · Reuse · Modular · DRY

   Reuse dari script.js:
     - components.genericForm  → form input (cash, ref)
     - components.renderTable  → cart list, struk items

   CARA PAKAI DI pages/kasir.js :
   ──────────────────────────────
   {
       section: 'kasir',
       title: 'Kasir',
       api: { base: '', methods: { read:'GET' }, headers: {} },
       products: [ { id, name, price, category, stock, emoji } ],
       payment: {
           methods: ['Tunai','QRIS','Debit'],
           denominations: [5000,10000,50000,100000],
           taxPct: 0, discountPct: 0,
           orderApi: ''
       },
       ui: { searchable:true, showCategory:true, showStock:false,
             confirmClear:true, toastDuration:2500 }
   }
   ================================================================ */

// ── Helper Format Rupiah ─────────────────────────────────────────────────────
const _rp = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');

// ── Komponen renderer (HTML string, tanpa side-effect) ───────────────────────
components.kasir = (d) => {
    const uid     = 'kasir_' + (d.title || 'pos').replace(/\W/g, '_').toLowerCase();
    const methods = (d.payment?.methods || ['Tunai']).map(m =>
        `<button class="pay-method-btn" onclick="kasir.selectMethod('${uid}','${m}')" data-method="${m}">${m}</button>`
    ).join('');

    // ── Form Tunai — reuse genericForm ──
    const cashForm = components.genericForm({
        wrapClass:   'kasir-cash-form',
        noSubmitBtn: true,
        fields: [
            {
                type:        'number',
                id:          uid + '_cash_input',
                label:       'Uang Diterima',
                placeholder: '0',
                // oninput via wrapper div (diset setelah render)
            }
        ]
    });

    // ── Form Referensi — reuse genericForm ──
    const refForm = components.genericForm({
        wrapClass:   'kasir-ref-form',
        noSubmitBtn: true,
        fields: [
            {
                type:        'text',
                id:          uid + '_ref_input',
                label:       'No. Referensi / Bukti',
                placeholder: 'Opsional'
            }
        ]
    });

    const denoms = (d.payment?.denominations || []).map(n =>
        `<button class="denom-btn" onclick="kasir.addCash('${uid}',${n})">${_rp(n)}</button>`
    ).join('');

    return `
    <div class="row page4">
      <div class="main kasir-wrap" id="${uid}_wrap">

        <!-- ── Header ── -->
        <div class="admin-heading">🧾 ${d.title || 'Kasir'}</div>
        ${d.description ? `<p class="a-muted">${d.description}</p>` : ''}
        <div id="${uid}_toast" class="a-log" style="display:none"></div>

        <div class="kasir-layout">

          <!-- ══ PANEL KIRI: Katalog ══ -->
          <div class="kasir-catalog" id="${uid}_catalog">

            <!-- Toolbar: Search + Filter Kategori -->
            <div class="kasir-toolbar">
              ${d.ui?.searchable !== false ? `
              <input type="search" id="${uid}_search"
                     placeholder="🔍 Cari produk…"
                     oninput="kasir.search('${uid}')"
                     class="kasir-search">
              ` : ''}
              ${d.ui?.showCategory !== false ? `
              <div class="kasir-cats" id="${uid}_cats">
                <button class="cat-btn active" onclick="kasir.filterCat('${uid}','')">Semua</button>
              </div>
              ` : ''}
            </div>

            <!-- Grid produk -->
            <div class="kasir-grid" id="${uid}_grid">
              <div class="a-log info">Memuat produk…</div>
            </div>
          </div>

          <!-- ══ PANEL KANAN: Cart + Payment ══ -->
          <div class="kasir-right">

            <!-- Cart -->
            <div class="kasir-cart-panel a-card">
              <div class="a-sec">🛒 Keranjang
                <button class="btn-sm btn-danger" style="float:right;font-size:.75em"
                  onclick="kasir.clearCart('${uid}')">✕ Kosongkan</button>
              </div>

              <!-- [REUSE] renderTable dipakai di _renderCart() -->
              <div id="${uid}_cart_items" class="kasir-cart-list">
                <div class="a-muted" style="text-align:center;padding:24px">Keranjang kosong</div>
              </div>

              <!-- Summary -->
              <div class="kasir-summary">
                ${d.payment?.discountPct ? `<div class="kasir-sum-row"><span>Diskon (${d.payment.discountPct}%)</span><span id="${uid}_discount">-</span></div>` : ''}
                ${d.payment?.taxPct     ? `<div class="kasir-sum-row"><span>Pajak (${d.payment.taxPct}%)</span><span id="${uid}_tax">-</span></div>` : ''}
                <div class="kasir-sum-row kasir-total">
                  <span>Total</span>
                  <span id="${uid}_total">Rp 0</span>
                </div>
              </div>
            </div>

            <!-- Payment -->
            <div class="kasir-pay-panel a-card" id="${uid}_pay_panel">
              <div class="a-sec">💳 Pembayaran</div>

              <!-- Metode -->
              <div class="kasir-methods" id="${uid}_methods">${methods}</div>

              <!-- [REUSE] genericForm → input Tunai -->
              <div id="${uid}_cash_area" style="display:none">
                ${cashForm}
                <div class="kasir-denoms">${denoms}</div>
                <div class="kasir-sum-row" id="${uid}_cash_input_wrapper"
                     style="display:none"><!-- oninput dipatch oleh controller --></div>
                <div class="kasir-sum-row">
                  <span>Kembalian</span>
                  <strong id="${uid}_change" class="kasir-change">Rp 0</strong>
                </div>
              </div>

              <!-- [REUSE] genericForm → input Referensi -->
              <div id="${uid}_ref_area" style="display:none">
                ${refForm}
              </div>

              <!-- Tombol proses -->
              <button class="btn-primary kasir-pay-btn" onclick="kasir.process('${uid}')">
                ✓ Proses Pembayaran
              </button>
            </div>

          </div>
        </div>

        <!-- ── Modal Struk ── -->
        <div class="kasir-modal-bg" id="${uid}_modal" style="display:none" onclick="kasir.closeModal('${uid}')">
          <div class="kasir-modal" onclick="event.stopPropagation()">
            <div class="kasir-struk" id="${uid}_struk"></div>
            <div class="btn-bar" style="margin-top:12px;justify-content:center;gap:8px">
              <button class="btn-primary" onclick="kasir.printStruk('${uid}')">🖨 Cetak</button>
              <button class=""           onclick="kasir.closeModal('${uid}')">✕ Tutup</button>
            </div>
          </div>
        </div>

      </div><!-- /#wrap -->
    </div>`;
};

// ── Controller ───────────────────────────────────────────────────────────────
const kasir = (() => {

    // State per-instance
    const _state = {};

    function _st(uid) {
        if (!_state[uid]) _state[uid] = {
            d:        null,
            products: [],
            filtered: [],
            activeCat:'',
            cart:     [],
            method:   'Tunai'
        };
        return _state[uid];
    }

    // ── Cari config dari pages ──
    function _cfg(uid) {
        if (_st(uid).d) return _st(uid).d;
        const found = Object.values(pages).flat()
            .find(s => s.section === 'kasir' &&
                ('kasir_' + (s.title || 'pos').replace(/\W/g, '_').toLowerCase()) === uid);
        _st(uid).d = found || null;
        return _st(uid).d;
    }

    const rp = _rp;

    // ── Toast ──
    function _toast(uid, msg, type = 'ok') {
        const el = document.getElementById(uid + '_toast');
        if (!el) return;
        el.textContent = msg;
        el.className   = 'a-log ' + type;
        el.style.display = '';
        setTimeout(() => { el.style.display = 'none'; }, _st(uid).d?.ui?.toastDuration ?? 2500);
    }

    // ── Hitung total (dengan tax & diskon) ──
    function _calcTotal(uid) {
        const { d, cart } = _st(uid);
        const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
        const disc     = subtotal * ((d?.payment?.discountPct || 0) / 100);
        const taxBase  = subtotal - disc;
        const tax      = taxBase  * ((d?.payment?.taxPct     || 0) / 100);
        return { subtotal, disc, tax, total: Math.round(taxBase + tax) };
    }

    // ── Filter tunggal (DRY: dipakai filterCat & search) ──
    function _applyFilter(uid) {
        const st = _st(uid);
        const q  = (document.getElementById(uid + '_search')?.value || '').toLowerCase();
        st.filtered = st.products.filter(p =>
            (!st.activeCat || p.category === st.activeCat) &&
            (!q || p.name.toLowerCase().includes(q) || String(p.id) === q)
        );
        _renderGrid(uid);
    }

    // ── Render katalog produk ──
    function _renderGrid(uid) {
        const { d, filtered } = _st(uid);
        const el = document.getElementById(uid + '_grid');
        if (!el) return;

        if (!filtered.length) {
            el.innerHTML = '<div class="a-muted" style="padding:24px;text-align:center">Produk tidak ditemukan.</div>';
            return;
        }

        el.innerHTML = filtered.map(p => `
            <div class="kasir-card ${p.stock <= 0 ? 'kasir-card-empty' : ''}"
                 onclick="${p.stock > 0 ? `kasir.addToCart('${uid}',${p.id})` : ''}">
              <div class="kasir-card-emoji">${p.emoji || '📦'}</div>
              <div class="kasir-card-name">${p.name}</div>
              <div class="kasir-card-price">${rp(p.price)}</div>
              ${d?.ui?.showStock ? `<div class="kasir-card-stock ${p.stock<=5?'low':''}">${p.stock > 0 ? 'Stok: '+p.stock : 'Habis'}</div>` : ''}
              ${p.stock <= 0 ? '<div class="kasir-sold-out">Habis</div>' : ''}
            </div>
        `).join('');
    }

    // ── Render kategori chips ──
    function _renderCats(uid) {
        const { products, activeCat } = _st(uid);
        const el   = document.getElementById(uid + '_cats');
        if (!el) return;
        const cats = [...new Set(products.map(p => p.category).filter(Boolean))];
        el.innerHTML = [`<button class="cat-btn ${activeCat===''?'active':''}"
                           onclick="kasir.filterCat('${uid}','')">Semua</button>`]
            .concat(cats.map(c =>
                `<button class="cat-btn ${activeCat===c?'active':''}"
                   onclick="kasir.filterCat('${uid}','${c}')">${c}</button>`
            )).join('');
    }

    // ── Render cart — [REUSE] components.renderTable ──────────────────────────
    // Tabel cart menggunakan renderTable bawaan DonatJS.
    // Kolom qty-ctrl (± tombol) dirender sebagai HTML via visibleKeys + labels.
    // Kolom aksi (hapus) diinjeksi manual sebagai kolom terakhir.
    function _renderCart(uid) {
        const { cart } = _st(uid);
        const el = document.getElementById(uid + '_cart_items');
        if (!el) return;

        if (!cart.length) {
            el.innerHTML = '<div class="a-muted" style="text-align:center;padding:24px">Keranjang kosong</div>';
        } else {
            // Bentuk flat array untuk renderTable
            const rows = cart.map((item, idx) => ({
                produk: `${item.product.emoji || '📦'} ${item.product.name}`,
                qty:    `<button class="qty-btn" onclick="kasir.changeQty('${uid}',${idx},-1)">−</button>
                         <span class="qty-val">${item.qty}</span>
                         <button class="qty-btn" onclick="kasir.changeQty('${uid}',${idx},+1)">+</button>`,
                subtotal: rp(item.product.price * item.qty),
                hapus:  `<button class="qty-btn btn-danger" onclick="kasir.removeItem('${uid}',${idx})">✕</button>`
            }));

            el.innerHTML = components.renderTable(rows, {
                visibleKeys: ['produk', 'qty', 'subtotal', 'hapus'],
                labels:      { produk: 'Produk', qty: 'Qty', subtotal: 'Subtotal', hapus: '' }
            });
        }

        // Update summary
        const { disc, tax, total } = _calcTotal(uid);
        const _upd = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
        _upd(uid + '_total',    rp(total));
        _upd(uid + '_discount', disc ? '-' + rp(disc) : '-');
        _upd(uid + '_tax',      tax  ? rp(tax)         : '-');

        kasir.calcChange(uid);
    }

    // ── API atau static load ──
    async function _loadProducts(uid) {
        const d  = _cfg(uid);
        const st = _st(uid);
        const el = document.getElementById(uid + '_grid');

        if (d?.api?.base) {
            if (el) el.innerHTML = '<div class="a-log info">Memuat produk…</div>';
            try {
                const resp = await fetch(d.api.base, {
                    method: d.api.methods?.read || 'GET',
                    headers: d.api.headers || {}
                });
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                const data   = await resp.json();
                st.products  = Array.isArray(data) ? data : (data.data || data.results || [data]);
            } catch (err) {
                if (el) el.innerHTML = `<div class="a-log err">✗ Gagal memuat produk: ${err.message}</div>`;
                return;
            }
        } else {
            st.products = d?.products || [];
        }

        st.filtered  = [...st.products];
        st.activeCat = '';
        _renderCats(uid);
        _renderGrid(uid);
    }

    // ── Patch oninput untuk genericForm cash (tidak bisa inline di template) ──
    function _patchCashInput(uid) {
        const el = document.getElementById(uid + '_cash_input');
        if (el) el.addEventListener('input', () => kasir.calcChange(uid));
    }

    // ── Public API ────────────────────────────────────────────────────────────
    return {

        load(uid) {
            _cfg(uid);
            _loadProducts(uid);
            _patchCashInput(uid);
            const defMethod = _st(uid).d?.payment?.methods?.[0] || 'Tunai';
            kasir.selectMethod(uid, defMethod);
        },

        // [DRY] filterCat & search → _applyFilter
        filterCat(uid, cat) {
            _st(uid).activeCat = cat;
            _renderCats(uid);
            _applyFilter(uid);
        },

        search(uid) { _applyFilter(uid); },

        addToCart(uid, productId) {
            const st = _st(uid);
            const p  = st.products.find(x => x.id === productId);
            if (!p || p.stock <= 0) return;

            const existing = st.cart.find(i => i.product.id === productId);
            if (existing) {
                if (existing.qty >= p.stock) { _toast(uid, '⚠ Stok tidak mencukupi.', 'err'); return; }
                existing.qty++;
            } else {
                st.cart.push({ product: p, qty: 1 });
            }
            _toast(uid, `✓ ${p.name} ditambahkan`, 'ok');
            _renderCart(uid);
        },

        changeQty(uid, idx, delta) {
            const { cart } = _st(uid);
            const item     = cart[idx];
            if (!item) return;
            item.qty += delta;
            if (item.qty <= 0)                  cart.splice(idx, 1);
            else if (item.qty > item.product.stock) {
                item.qty = item.product.stock;
                _toast(uid, '⚠ Melebihi stok.', 'err');
            }
            _renderCart(uid);
        },

        removeItem(uid, idx) { _st(uid).cart.splice(idx, 1); _renderCart(uid); },

        clearCart(uid) {
            if (_st(uid).d?.ui?.confirmClear !== false && !confirm('Kosongkan keranjang?')) return;
            _st(uid).cart = [];
            _renderCart(uid);
        },

        selectMethod(uid, method) {
            _st(uid).method = method;
            document.querySelectorAll(`#${uid}_methods .pay-method-btn`).forEach(btn =>
                btn.classList.toggle('active', btn.dataset.method === method)
            );
            const isCash = method === 'Tunai';
            const _disp  = (id, show) => { const e = document.getElementById(id); if (e) e.style.display = show ? '' : 'none'; };
            _disp(uid + '_cash_area', isCash);
            _disp(uid + '_ref_area',  !isCash);
            kasir.calcChange(uid);
        },

        calcChange(uid) {
            const st = _st(uid);
            if (st.method !== 'Tunai') return;
            const { total }   = _calcTotal(uid);
            const bayar       = Number(document.getElementById(uid + '_cash_input')?.value || 0);
            const kembalian   = bayar - total;
            const el          = document.getElementById(uid + '_change');
            if (el) {
                el.textContent = rp(Math.max(0, kembalian));
                el.style.color = kembalian < 0 ? 'var(--aColor)' : 'var(--pLightColor)';
            }
        },

        addCash(uid, nominal) {
            const el = document.getElementById(uid + '_cash_input');
            if (!el) return;
            el.value = Number(el.value || 0) + nominal;
            kasir.calcChange(uid);
        },

        async process(uid) {
            const st = _st(uid);
            if (!st.cart.length) { _toast(uid, '⚠ Keranjang kosong.', 'err'); return; }

            const { total } = _calcTotal(uid);

            if (st.method === 'Tunai') {
                const bayar = Number(document.getElementById(uid + '_cash_input')?.value || 0);
                if (bayar < total) { _toast(uid, '⚠ Uang kurang dari total.', 'err'); return; }
            }

            const cashPaid = st.method === 'Tunai'
                ? Number(document.getElementById(uid + '_cash_input')?.value || 0)
                : total;

            const order = {
                id:        'ORD-' + Date.now(),
                timestamp: new Date().toLocaleString('id-ID'),
                items:     st.cart.map(i => ({
                    id: i.product.id, name: i.product.name,
                    price: i.product.price, qty: i.qty,
                    subtotal: i.product.price * i.qty
                })),
                method:   st.method,
                total,
                cashPaid,
                change:   st.method === 'Tunai' ? cashPaid - total : 0,
                ref:      document.getElementById(uid + '_ref_input')?.value || ''
            };

            const orderApi = st.d?.payment?.orderApi;
            if (orderApi) {
                try {
                    await fetch(orderApi, {
                        method:  'POST',
                        headers: { 'Content-Type': 'application/json', ...(st.d?.api?.headers || {}) },
                        body:    JSON.stringify(order)
                    });
                } catch (e) { console.warn('Order API error (non-fatal):', e); }
            }

            st.cart.forEach(i => { i.product.stock -= i.qty; });
            _renderGrid(uid);
            kasir.showStruk(uid, order);

            // Reset
            st.cart = [];
            _renderCart(uid);
            ['_cash_input', '_ref_input'].forEach(sfx => {
                const el = document.getElementById(uid + sfx);
                if (el) el.value = '';
            });
        },

        // ── Struk — [REUSE] components.renderTable untuk baris item ──────────
        showStruk(uid, order) {
            const strukEl = document.getElementById(uid + '_struk');
            if (!strukEl) return;

            // Baris item menggunakan renderTable (reuse)
            const itemRows = order.items.map(i => ({
                item:     `${i.name} ×${i.qty}`,
                subtotal: rp(i.subtotal)
            }));
            const itemTable = components.renderTable(itemRows, {
                visibleKeys: ['item', 'subtotal'],
                labels:      { item: 'Item', subtotal: 'Subtotal' }
            });

            strukEl.innerHTML = `
                <div style="text-align:center;margin-bottom:12px">
                  <strong style="font-size:1.1em">🧾 STRUK PEMBAYARAN</strong><br>
                  <small>${order.timestamp}</small><br>
                  <small style="color:var(--aColor)">${order.id}</small>
                </div>
                <hr style="border-color:rgba(255,255,255,.15)">
                ${itemTable}
                <hr style="border-color:rgba(255,255,255,.15)">
                <div class="kasir-struk-row kasir-struk-total">
                  <span>Total</span><span>${rp(order.total)}</span>
                </div>
                <div class="kasir-struk-row">
                  <span>Metode</span><span>${order.method}</span>
                </div>
                ${order.method === 'Tunai' ? `
                  <div class="kasir-struk-row">
                    <span>Bayar</span><span>${rp(order.cashPaid)}</span>
                  </div>
                  <div class="kasir-struk-row">
                    <span>Kembalian</span><span>${rp(order.change)}</span>
                  </div>
                ` : order.ref ? `<div class="kasir-struk-row"><span>Ref</span><span>${order.ref}</span></div>` : ''}
                <div style="text-align:center;margin-top:16px;font-size:.8em;color:var(--aColor)">
                  Terima kasih atas kunjungan Anda!
                </div>
            `;
            document.getElementById(uid + '_modal').style.display = 'flex';
        },

        closeModal(uid) {
            const el = document.getElementById(uid + '_modal');
            if (el) el.style.display = 'none';
        },

        printStruk(uid) {
            const el = document.getElementById(uid + '_struk');
            if (!el) return;
            const win = window.open('', '_blank', 'width=320,height=600');
            win.document.write(`
                <html><head><title>Struk</title>
                <style>
                  body{font-family:monospace;font-size:13px;padding:12px;max-width:300px}
                  table{width:100%;border-collapse:collapse}
                  td,th{padding:2px 4px;text-align:left;font-size:12px}
                  .kasir-struk-row{display:flex;justify-content:space-between;padding:2px 0}
                  .kasir-struk-total{font-weight:bold;font-size:1.1em}
                  hr{border:none;border-top:1px dashed #999}
                </style></head>
                <body>${el.innerHTML}</body></html>
            `);
            win.document.close();
            win.print();
        }
    };
})();

// ── CSS Kasir ─────────────────────────────────────────────────────────────────
(function _injectKasirCSS() {
    if (document.getElementById('kasir-style')) return;
    const s = document.createElement('style');
    s.id = 'kasir-style';
    s.textContent = `
/* ─── Layout ─── */
.kasir-wrap { padding: 16px 0; }
.kasir-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 16px;
  align-items: start;
}
@media (max-width: 820px) {
  .kasir-layout { grid-template-columns: 1fr; }
}

/* ─── Toolbar ─── */
.kasir-toolbar { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
.kasir-search {
  width: 100%; padding: 8px 12px; border-radius: var(--radius-lg);
  border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.07);
  color: var(--pTextColor); font-size: .9em;
}
.kasir-cats { display: flex; flex-wrap: wrap; gap: 6px; }
.cat-btn {
  padding: 4px 12px; border-radius: 20px; border: 1px solid rgba(255,255,255,.2);
  background: transparent; color: var(--pTextColor); cursor: pointer; font-size: .8em;
  transition: all .15s;
}
.cat-btn.active, .cat-btn:hover { background: var(--pColor); border-color: var(--pColor); }

/* ─── Grid Produk ─── */
.kasir-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}
.kasir-card {
  background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.12);
  border-radius: var(--radius-lg); padding: 12px 8px;
  text-align: center; cursor: pointer; transition: all .15s; position: relative;
  user-select: none;
}
.kasir-card:hover:not(.kasir-card-empty) {
  background: rgba(0,115,142,.35); border-color: var(--pColor); transform: translateY(-2px);
}
.kasir-card-empty { opacity: .45; cursor: not-allowed; }
.kasir-card-emoji { font-size: 1.8em; margin-bottom: 4px; }
.kasir-card-name  { font-size: .8em; font-weight: 600; margin-bottom: 4px; line-height: 1.2; }
.kasir-card-price { font-size: .78em; color: var(--aColor); font-weight: 700; }
.kasir-card-stock { font-size: .7em; color: var(--pLightColor); margin-top: 2px; }
.kasir-card-stock.low { color: var(--aColor); }
.kasir-sold-out {
  position: absolute; inset: 0; border-radius: inherit;
  background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center;
  font-size: .75em; font-weight: 700; color: #fff; pointer-events: none;
}

/* ─── Cart ─── */
.kasir-right { display: flex; flex-direction: column; gap: 12px; }
.kasir-cart-panel { padding: 12px 14px; }
.kasir-cart-list { max-height: 280px; overflow-y: auto; margin: 8px 0; }

/* renderTable di dalam cart: kompak */
.kasir-cart-list .table-container { margin: 0; }
.kasir-cart-list table { font-size: .82em; width: 100%; }
.kasir-cart-list td, .kasir-cart-list th { padding: 5px 4px; vertical-align: middle; }

.qty-btn {
  width: 24px; height: 24px; border-radius: 4px; border: 1px solid rgba(255,255,255,.2);
  background: rgba(255,255,255,.08); color: var(--pTextColor); cursor: pointer;
  font-size: .9em; line-height: 1; display: inline-flex; align-items: center; justify-content: center;
}
.qty-btn.btn-danger { border-color: #e53; background: rgba(220,50,50,.15); color: #f88; }
.qty-val { min-width: 20px; text-align: center; font-size: .85em; display: inline-block; }

/* ─── Summary ─── */
.kasir-summary { border-top: 1px solid rgba(255,255,255,.1); padding-top: 8px; margin-top: 4px; }
.kasir-sum-row { display: flex; justify-content: space-between; font-size: .88em; padding: 2px 0; }
.kasir-total   { font-size: 1.05em; font-weight: 700; color: var(--aColor); }

/* ─── Payment ─── */
.kasir-pay-panel { padding: 12px 14px; }
.kasir-methods   { display: flex; flex-wrap: wrap; gap: 6px; margin: 8px 0 12px; }
.pay-method-btn {
  padding: 5px 14px; border-radius: 20px; border: 1px solid rgba(255,255,255,.2);
  background: transparent; color: var(--pTextColor); cursor: pointer; font-size: .8em;
  transition: all .15s;
}
.pay-method-btn.active { background: var(--pColor); border-color: var(--pColor); font-weight: 700; }

/* genericForm di dalam kasir: override spacing */
.kasir-cash-form, .kasir-ref-form { margin: 0; }
.kasir-cash-form .a-row, .kasir-ref-form .a-row { margin-bottom: 6px; }
.kasir-cash-form input, .kasir-ref-form input {
  width: 100%; padding: 8px 12px; border-radius: var(--radius-lg);
  border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.07);
  color: var(--pTextColor); font-size: 1em;
}

.kasir-denoms { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
.denom-btn {
  padding: 3px 8px; border-radius: var(--radius-sm); font-size: .72em;
  border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.07);
  color: var(--pTextColor); cursor: pointer;
}
.denom-btn:hover { background: rgba(255,255,255,.15); }
.kasir-change { font-size: 1em; color: var(--pLightColor); }
.kasir-pay-btn { width: 100%; margin-top: 12px; padding: 11px; font-size: 1em; font-weight: 700; }

/* ─── Modal Struk ─── */
.kasir-modal-bg {
  position: fixed; inset: 0; background: rgba(0,0,0,.6);
  display: flex; align-items: center; justify-content: center; z-index: 9999;
}
.kasir-modal {
  background: var(--pDarkColor); border-radius: var(--radius-lg);
  padding: 24px; min-width: 280px; max-width: 360px; width: 90%;
  box-shadow: 0 8px 32px rgba(0,0,0,.5);
}
.kasir-struk { font-family: monospace; font-size: .9em; }
.kasir-struk .table-container { margin: 0; }
.kasir-struk table { width: 100%; font-size: .85em; }
.kasir-struk td, .kasir-struk th { padding: 2px 4px; }
.kasir-struk-row { display: flex; justify-content: space-between; padding: 3px 0; }
.kasir-struk-total { font-weight: bold; font-size: 1.05em;
  border-top: 1px dashed rgba(255,255,255,.3); margin-top: 6px; padding-top: 6px; }
.a-label { font-size: .8em; color: var(--pLightColor); display: block; margin-bottom: 2px; }

/* ─── Misc ─── */
.btn-sm { padding: 2px 8px; font-size: .75em; }
    `;
    document.head.appendChild(s);
})();

// ── Lifecycle patch: auto-init kasir setelah navigate() ─────────────────────
(function _patchKasirNavigate() {
    const _orig   = web.navigate.bind(web);
    const _loaded = new Set();

    web.navigate = function(slug) {
        _loaded.clear();
        const result = _orig(slug);
        setTimeout(() => {
            document.querySelectorAll('[id$="_wrap"]').forEach(el => {
                const uid = el.id.replace('_wrap', '');
                if (uid.startsWith('kasir_') && !_loaded.has(uid)) {
                    kasir.load(uid);
                    _loaded.add(uid);
                }
            });
        }, 0);
        return result;
    };
})();
