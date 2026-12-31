# ShopEase — E-Commerce Storefront

A simple, modern e-commerce storefront demo built with plain **HTML, CSS, and JavaScript**. It includes a responsive product catalog, category filtering, search and sorting, and a shopping cart that persists in `localStorage`.

## Features

- **Responsive layout** — works across desktop, tablet, and mobile screen sizes.
- **Product catalog** — 8 sample products rendered dynamically from a JavaScript data array.
- **Filter & sort** — filter by category (All, Accessories, Tech, Home, Fashion) and sort by featured, price, or rating.
- **Search** — real-time product search by name, category, or description.
- **Shopping cart** — add/remove items, adjust quantities, see a live subtotal, and get a free-shipping threshold indicator.
- **Persistent cart** — cart contents are saved to `localStorage` so they survive page refreshes.
- **Demo checkout** — a simple checkout action that confirms the order and clears the cart (no real payments).
- **Newsletter form** — client-side email validation with friendly feedback.
- **Accessible touches** — semantic HTML, labeled controls, keyboard-friendly cart drawer (Escape to close), and live status messages.

## Project Structure

```
.
├── index.html   # Page markup (header, hero, products, promo, newsletter, footer, cart drawer)
├── styles.css   # Styles, layout, and responsive breakpoints
├── script.js    # Product data, rendering, cart logic, and UI interactions
└── README.md    # Project documentation
```

## Getting Started

No build tools or dependencies are required.

1. **Download or clone** this folder.
2. **Open `index.html`** in any modern web browser.

That's it — the site runs entirely in the browser.

### Optional: run with a local server

Serving the files over a local HTTP server is recommended for the most consistent experience (and mirrors how it would be hosted). Any static server works, for example:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .
```

Then open `http://localhost:8000` in your browser.

## Customization

- **Products:** Edit the `PRODUCTS` array near the top of `script.js` to add, remove, or update products (name, price, category, image, etc.).
- **Colors & typography:** Update the CSS custom properties in the `:root` block at the top of `styles.css` (e.g., `--accent`, `--bg`, `--font`).
- **Branding:** Change the "ShopEase" name and logo in `index.html`.
- **Images:** Product and hero images are loaded from [Unsplash](https://unsplash.com). Replace the URLs with your own images for production use.

## Notes

- This is a **front-end demo only**. There is no backend, real payment processing, or order management.
- Cart data is stored locally in the browser (`localStorage` key: `shopease_cart`).
- External images require an internet connection to load.

## Browser Support

Works in all modern browsers (Chrome, Edge, Firefox, Safari). The layout uses modern CSS features like Grid, Flexbox, and `clamp()`.

## License

This project is provided as a demo/template. You are free to use and modify it for your own projects.