# 🛍️ RONALDINHO STORE — Project Files
## Complete Shoe Store Website

---

## 📁 Folder Structure

```
ronaldinho_store/
│
├── index.html              ← 🏪 PUBLIC STORE (customers see this)
│
├── admin/
│   ├── index.html          ← 🔐 ADMIN PANEL (store owner only)
│   └── js/
│       └── admin.js        ← Admin logic
│
├── css/
│   ├── style.css           ← Store styles
│   └── admin.css           ← Admin styles
│
├── js/
│   ├── db.js               ← Database (shared by store + admin)
│   └── store.js            ← Store logic
│
├── assets/
│   └── images/             ← Put your shoe photos here
│       ├── shoe1.jpg
│       ├── shoe2.jpg
│       └── ...
│
└── data/
    └── products.json       ← Reference template (actual data in browser)
```

---

## 🚀 How to Use

### Open the Store
Double-click `index.html` — opens in your browser.
That's the public page customers see.

### Open Admin Panel
Open `admin/index.html` in your browser directly.
**Default password:** `store2025`

⚠️ **The admin link is NOT on the public website.**
Only you know to go to `admin/index.html`.

---

## 🔐 Change Admin Password

1. Open `admin/js/admin.js`
2. Find line 4: `const ADMIN_PASSWORD = 'store2025';`
3. Change `store2025` to your own password
4. Save the file

---

## 📸 Add Shoe Photos

1. Copy your shoe images into `assets/images/`
2. Name them (e.g. `jordan1.jpg`, `yeezy.jpg`)
3. In Admin Panel → Edit the product → paste the image path:
   - Example: `assets/images/jordan1.jpg`

---

## 📱 Set Your WhatsApp Number

1. Open Admin Panel (`admin/index.html`)
2. Login with your password
3. Go to **Settings**
4. Enter your WhatsApp number with country code: `+213XXXXXXXXX`
5. Click Save

---

## 🌐 Host Online (Free)

### Option A — Netlify (Easiest)
1. Go to netlify.com → Sign up free
2. Drag the entire `ronaldinho_store` folder onto the Netlify dashboard
3. Your store is live! Share the link.

### Option B — GitHub Pages
1. Create a GitHub account
2. Create a new repository
3. Upload all files
4. Enable GitHub Pages in Settings → Pages

---

## 💡 Tips

- All data is saved in the browser (localStorage).
  No server needed — works 100% offline.
- Use **Backup Data** in Admin → Settings regularly.
- To restore on a new computer: use Import in Settings.
- The admin panel address is secret — only share the `index.html` link with customers.

---

## 📞 Features Summary

| Feature               | Where        |
|-----------------------|--------------|
| Product grid          | index.html   |
| Size selection        | index.html   |
| Filter & search       | index.html   |
| WhatsApp order        | index.html   |
| Instagram section     | index.html   |
| Add/edit products     | admin/        |
| Toggle sizes          | admin/        |
| Mark sold out         | admin/        |
| Orders log            | admin/        |
| Backup & restore      | admin/        |
| Store settings        | admin/        |

---

*Built for @ronaldinho_store10 — Premium Footwear 🇩🇿*
