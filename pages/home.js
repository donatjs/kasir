pages.home = [
    // 1. HERO — DonatJS Kasir
    {
        section: 'hero',
        title: 'DonatJS Kasir',
        tagline: 'Point of Sale Berbasis JSON — Ringan, Offline-Ready, Zero-Dependency.',
        description: 'Modul kasir (POS) yang dibangun di atas arsitektur DonatJS: katalog produk JSON-driven, keranjang belanja reaktif, dan proses pembayaran multi-metode — tanpa framework eksternal, tanpa build step, tanpa server wajib.',
        badges: [
            'Vanilla JS',
            'Zero-Dependency',
            'No-Build Step',
            'JSON-Driven POS',
            'License: MIT',
            'HKI: EC00202414144'
        ],
        cta: {
            text: 'Buka Kasir',
            link: 'kasir'
        },
        imgClass: 'di-donat'
    },

    // 2. KEY FEATURES — fitur spesifik modul Kasir
    {
        section: 'features',
        items: [
            {
                icon: 'di-code',
                title: 'Katalog JSON-Driven',
                content: 'Seluruh data produk — nama, harga, kategori, stok, emoji — didefinisikan sebagai objek JSON statis atau dikonsumsi dari endpoint API eksternal tanpa mengubah satu baris markup pun.',
                linkText: 'Lihat Kasir &raquo;',
                linkTarget: 'kasir'
            },
            {
                icon: 'di-web',
                title: 'Keranjang Reaktif & Pembayaran',
                content: 'Keranjang belanja real-time dengan kalkulasi subtotal, pajak, dan diskon. Mendukung empat metode pembayaran: Tunai (dengan tombol denominasi cepat), QRIS, Debit, dan Transfer.',
                linkText: 'Coba Sekarang &raquo;',
                linkTarget: 'kasir'
            },
            {
                icon: 'di-setting',
                title: 'Struk & Integrasi API',
                content: 'Cetak struk lokal langsung dari browser. Opsional: kirim data order ke endpoint REST via POST. Konfigurasi pajak, diskon, dan metode pembayaran cukup dari satu objek JSON.',
                linkText: 'Pelajari Konfigurasi &raquo;',
                linkTarget: 'home'
            }
        ]
    },

    // 3. PREREQUISITES, QUICK START, HOW TO CITE
    {
        section: 'article',
        leftCol: {
            subtitle: 'Prerequisites & Instalasi',
            lines: [
                '### Kebutuhan Sistem',
                'Tidak membutuhkan Node.js, Webpack, Babel, atau build tools. Cukup browser modern yang mendukung ES6+ dan akses ke DonatJS Core.',
                '---',
                '### Struktur File',
                '```',
                'kasir/',
                '├── index.html        ← entry point',
                '├── dataset.js        ← loader halaman',
                '├── kasir.patch.js    ← patch komponen kasir',
                '└── pages/',
                '    ├── index.js      ← manifest (pageFiles)',
                '    ├── home.js       ← halaman beranda',
                '    └── kasir.js      ← data & konfigurasi POS',
                '```',
                '---',
                '### Tambahkan ke pageFiles',
                '```javascript',
                '// pages/index.js',
                'const pageFiles = ["home", "kasir"];',
                '```'
            ]
        },
        rightCol: {
            subtitle: 'Quick Start & Sitasi',
            lines: [
                '### Minimal Working Example',
                'Definisikan produk Anda sebagai array JSON di dalam `pages.kasir`:',
                '```javascript',
                'pages.kasir = [{',
                '  section: "kasir",',
                '  products: [',
                '    { id: 1, name: "Kopi Hitam", price: 10000,',
                '      category: "Minuman", stock: 60, emoji: "☕" }',
                '  ],',
                '  payment: {',
                '    methods: ["Tunai", "QRIS"],',
                '    denominations: [10000, 50000, 100000],',
                '    taxPct: 0, discountPct: 0',
                '  }',
                '}];',
                '```',
                'Muat `kasir.patch.js` sebelum `</body>` — komponen `kasir` langsung aktif.',
                '---',
                '### How to Cite',
                '**Wawan Sismadi.** (2026). *DonatJS Kasir: A Zero-Dependency JSON-Driven Point of Sale Module for Web Applications*. PT Sismadi Langit Solusi / Sismadi Lab. HKI: EC00202414144.'
            ]
        }
    }
];
