// pages/kasir.js — DonatJS POS (Point of Sale) Page
// Prinsip: Scalable · Reuse · Modular · DRY
// Section 'kasir' — Katalog Produk, Cart, Payment
// Tambahkan 'kasir' ke pageFiles di pages/index.js

pages.kasir = [
  {
      section: 'titleHero',
      title: 'Kasir',
      description: 'Implementasi riset ke dalam solusi bisnis nyata melalui PT Sismadi Langit Solusi. Menghadirkan ekosistem perangkat lunak yang diakui secara legal (Hak Cipta) melalui inovasi framework DonatJS, BayamJS, dan Ktupad.'
  },
    {
        section: 'kasir',

        // ── Judul & deskripsi panel ──────────────────────────────────
        title:       'Kasir',
        description: 'Point of Sale — pilih produk, kelola keranjang, proses pembayaran.',

        // ── Katalog Produk ───────────────────────────────────────────
        // Ganti dengan endpoint API nyata, atau gunakan mode 'static' dengan field products[]
        // Mode API: engine fetch GET → array [{id, name, price, category, stock, img}]
        // Mode static: isi products[] dan hapus field api (atau biarkan api.base kosong)
        api: {
            base:    '',                        // kosong → pakai data static di bawah
            // base: 'https://api.example.com/products',
            methods: { read: 'GET' },
            headers: {}
        },

        // Produk statis (dipakai bila api.base kosong)
        products: [
            { id: 1,  name: 'Nasi Goreng Spesial',  price: 25000,  category: 'Makanan',  stock: 50, emoji: '🍳' },
            { id: 2,  name: 'Mie Ayam Bakso',        price: 20000,  category: 'Makanan',  stock: 40, emoji: '🍜' },
            { id: 3,  name: 'Ayam Bakar',            price: 35000,  category: 'Makanan',  stock: 30, emoji: '🍗' },
            { id: 4,  name: 'Gado-gado',             price: 18000,  category: 'Makanan',  stock: 25, emoji: '🥗' },
            { id: 5,  name: 'Soto Ayam',             price: 22000,  category: 'Makanan',  stock: 35, emoji: '🍲' },
            { id: 6,  name: 'Es Teh Manis',          price: 5000,   category: 'Minuman',  stock: 100, emoji: '🧋' },
            { id: 7,  name: 'Es Jeruk',              price: 8000,   category: 'Minuman',  stock: 80, emoji: '🍊' },
            { id: 8,  name: 'Jus Alpukat',           price: 15000,  category: 'Minuman',  stock: 20, emoji: '🥑' },
            { id: 9,  name: 'Kopi Hitam',            price: 10000,  category: 'Minuman',  stock: 60, emoji: '☕' },
            { id: 10, name: 'Air Mineral',           price: 4000,   category: 'Minuman',  stock: 200, emoji: '💧' },
            { id: 11, name: 'Kerupuk Udang',         price: 3000,   category: 'Snack',    stock: 150, emoji: '🦐' },
            { id: 12, name: 'Pisang Goreng',         price: 8000,   category: 'Snack',    stock: 30, emoji: '🍌' },
        ],

        // ── Konfigurasi Pembayaran ────────────────────────────────────
        payment: {
            // Metode pembayaran yang tersedia
            methods: ['Tunai', 'QRIS', 'Debit', 'Transfer'],

            // Denominasi uang tunai (untuk tombol cepat kembalian)
            denominations: [5000, 10000, 20000, 50000, 100000],

            // Endpoint POST struk/order (opsional, kosong = hanya cetak lokal)
            orderApi: '',
            // orderApi: 'https://api.example.com/orders',

            // Pajak & diskon (persen, 0 = tidak ada)
            taxPct:      0,
            discountPct: 0
        },

        // ── Perilaku UI ───────────────────────────────────────────────
        ui: {
            searchable:    true,
            showCategory:  true,    // tampilkan filter kategori
            showStock:     false,   // tampilkan stok di kartu produk
            confirmClear:  true,    // konfirmasi sebelum clear cart
            toastDuration: 2500
        }
    }
];
