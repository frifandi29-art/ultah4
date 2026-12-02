# A Letter & A Book For You

Interactive vintage flat-lay birthday gift website for **Hanis Mega Aulia**, built with semantic HTML5, modular CSS3, Vanilla JavaScript (ES Modules), GSAP, and CSS 3D Transforms.

## Project Structure

```text
.
├── index.html
├── css/
│   ├── main.css
│   ├── desk.css
│   ├── objects.css
│   ├── intro.css
│   ├── letter.css
│   ├── book.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── vendor/gsap.min.js
│   ├── memories-data.js
│   ├── main.js
│   ├── desk.js
│   ├── camera.js
│   ├── interactions.js
│   ├── letter.js
│   ├── book.js
│   ├── page-turn.js
│   └── animations.js
├── assets/
│   ├── images/
│   │   ├── meja.png
│   │   ├── kertas.png
│   │   ├── buku.png
│   │   ├── gambar-referensi.png
│   │   └── memories/
│   │       └── memory-1.jpg .. memory-6.jpg
│   ├── decorations/
│   │   ├── pulpen.png
│   │   ├── tanaman-dekorasi.png
│   │   ├── bayangan.png
│   │   ├── kopi.png
│   │   └── roti-piring.png
│   ├── music/
│   └── fonts/
└── README.md
```

## How to Run

### Option 1: VS Code Live Server
1. Open the project folder in **Visual Studio Code**.
2. Right-click `index.html` and choose **Open with Live Server**.
3. The site runs directly using relative paths with zero build step required.

### Option 2: Local Node / Vite Server
1. Install dependencies: `npm install`
2. Start dev server on port 3000: `npm run dev`
3. Build production bundle into `dist/`: `npm run build`

## Customizing Memory Book Photos & Captions

Open `js/memories-data.js` and edit any entry inside `MEMORIES`:
- Replace `photo` with your own relative image path (for example `./assets/images/memories/my-photo.jpg`).
- Update `title`, `date`, `polaroidCaption`, `caption`, and `handwrittenNote`.
