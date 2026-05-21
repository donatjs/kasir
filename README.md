# DonatJS Kasir

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![HKI](https://img.shields.io/badge/HKI-EC00202414144-orange.svg)](https://dgip.go.id)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/donatjs/kasir)
[![Built on DonatJS](https://img.shields.io/badge/built%20on-DonatJS%20Core-brown.svg)](https://donatjs.github.io/core/)  

![Vanilla JS](https://img.shields.io/badge/Vanilla%20JS-ES6%2B-yellow)
![Zero Dependency](https://img.shields.io/badge/Zero-Dependency-green)
![No Build Step](https://img.shields.io/badge/No--Build-Step-blue)
![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.20319532-blue)
[![Live Demo](https://img.shields.io/badge/demo-live%20preview-blueviolet.svg)](https://donatjs.github.io/kasir/)


A zero-dependency, JSON-driven Point of Sale (POS) module built on top of DonatJS Core.

---

## Description

DonatJS Kasir is a lightweight POS module that runs entirely in the browser without any build step or server dependency. Product catalog, cart logic, payment flow, and receipt printing are all driven by a single JSON configuration object (`pages.kasir`). It extends DonatJS Core via a patch file (`kasir.patch.js`) that registers the `kasir` component into the polymorphic dispatch system — keeping the base engine untouched. Designed for SME cashier counters, campus lab demonstrations, and resource-constrained retail environments in Indonesia.

---

## Key Features

- **JSON-driven product catalog** — define products (name, price, category, stock, emoji) as static data or fetch from a REST endpoint via `api.base`
- **Reactive cart** — real-time quantity management, subtotal, tax, and discount calculation from a single config object
- **Multi-method payment** — Tunai (cash with denomination shortcuts), QRIS, Debit, Transfer
- **Receipt printing** — browser-native print via `#printarea`, no PDF library required
- **Optional order API** — POST order payload to any REST endpoint via `payment.orderApi`
- **Category filter & search** — configurable via `ui.searchable` and `ui.showCategory`
- **Zero dependency** — pure vanilla JavaScript; patch file < 5 KB unminified

---

## Prerequisites

No installation required. Any modern browser supporting ES6+ is sufficient.

| File              | Role                                                    |
|-------------------|---------------------------------------------------------|
| `script.js`       | DonatJS Core engine (router, UI renderer, components)   |
| `kasir.patch.js`  | Kasir component — registers `components.kasir`          |
| `dataset.js`      | Page loader — dynamically injects `pages/*.js`          |
| `pages/kasir.js`  | Kasir data: products, payment config, UI behavior       |
| `pages/home.js`   | Home page dataset                                       |
| `svg.js`          | SVG icon engine (optional, companion library)           |

---

## Quick Start

### 1. Include core files

```html
<link rel="stylesheet" href="https://donatjs.github.io/core/style.css">
<link rel="stylesheet" href="https://donatjs.github.io/core/svg.css">
<script src="https://donatjs.github.io/core/svg.js"></script>
<script src="https://donatjs.github.io/core/script.js"></script>
<script src="kasir.patch.js"></script>
```

### 2. Register the page manifest

```javascript
// pages/index.js
const pageFiles = ["home", "kasir"];
```

### 3. Define your product catalog

```javascript
// pages/kasir.js
pages.kasir = [{
    section: 'kasir',
    products: [
        { id: 1, name: 'Kopi Hitam', price: 10000, category: 'Minuman', stock: 60, emoji: '☕' },
        { id: 2, name: 'Nasi Goreng', price: 25000, category: 'Makanan', stock: 50, emoji: '🍳' }
    ],
    payment: {
        methods: ['Tunai', 'QRIS', 'Debit', 'Transfer'],
        denominations: [5000, 10000, 20000, 50000, 100000],
        taxPct: 0,
        discountPct: 0,
        orderApi: ''
    },
    ui: {
        searchable: true,
        showCategory: true,
        showStock: false,
        confirmClear: true,
        toastDuration: 2500
    }
}];
```

---

## Usage

### Product Object Schema

| Field      | Type    | Description                                      |
|------------|---------|--------------------------------------------------|
| `id`       | number  | Unique product identifier                        |
| `name`     | string  | Product display name                             |
| `price`    | number  | Price in IDR (integer)                           |
| `category` | string  | Category label used by the filter bar            |
| `stock`    | number  | Available stock (displayed if `ui.showStock`)    |
| `emoji`    | string  | Emoji displayed on the product card              |

### API Mode (Dynamic Catalog)

Set `api.base` to a GET endpoint that returns an array of product objects:

```javascript
api: {
    base:    'https://api.example.com/products',
    methods: { read: 'GET' },
    headers: { 'Authorization': 'Bearer token' }
}
```

### Payment Configuration

| Field          | Type     | Description                                        |
|----------------|----------|----------------------------------------------------|
| `methods`      | string[] | Available payment methods shown as tab buttons     |
| `denominations`| number[] | Cash shortcut buttons (Tunai mode)                 |
| `taxPct`       | number   | Tax percentage (0 = disabled)                      |
| `discountPct`  | number   | Global discount percentage (0 = disabled)          |
| `orderApi`     | string   | POST endpoint for order submission (empty = skip)  |

---

## File Structure

```
kasir/
├── index.html          # Entry point
├── kasir.patch.js      # Kasir component patch for DonatJS Core
├── dataset.js          # Page manifest loader
├── pages/
│   ├── index.js        # Page file manifest (pageFiles array)
│   ├── home.js         # Home page dataset
│   └── kasir.js        # Kasir data: products, payment, UI config
├── README.md           # This file
├── CITATION.cff        # Citation metadata (Zenodo / Google Scholar)
└── LICENSE             # MIT License
```

---

## How to Cite

If you use DonatJS Kasir in academic work, please cite it as:

```bibtex
@software{sismadi_donatjs_kasir_2026,
  author    = {Sismadi, Wawan},
  title     = {{DonatJS Kasir: A Zero-Dependency JSON-Driven Point of Sale Module for Web Applications}},
  year      = {2026},
  publisher = {PT Sismadi Langit Solusi / Sismadi Lab},
  url       = {https://github.com/donatjs/kasir}
}
```

See [`CITATION.cff`](CITATION.cff) for full metadata.

---

## License

MIT License © 2026 Wawan Sismadi / PT Sismadi Langit Solusi

---

## Author

**Wawan Sismadi**
NIDN: 0816087703 · SINTA ID: 6848496 · ORCID: [0009-0007-2685-5663](https://orcid.org/0009-0007-2685-5663)
Lecturer, Universitas IPWIJA · Doctoral Candidate, Universitas Ahmad Dahlan
Founder, PT Sismadi Langit Solusi · [sismadi.com](https://sismadi.com)
