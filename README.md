# Yijin Yang

My personal website: [yang-yijin.github.io](https://yang-yijin.github.io)

42,000 points form my name, scatter around the cursor, and turn into a chair, a double helix, a robot arm, a project board and a galaxy as you scroll. Phones get 16,000 points, and visitors who prefer reduced motion get a still version.

Built with React, Three.js (React Three Fiber), GSAP and Vite.

## Run locally

Requires Node.js 22.

```bash
npm install
npm run dev
```

## Where things are

| What | File |
|---|---|
| Name, text and links | `src/content.js` |
| CV | `public/cv.pdf` |
| Page colors and layout | `src/style.css` |
| Point colors, highlights and cursor effect | `src/shaders.js` |
| Project screenshots | `src/assets` |
| Shapes | `src/shapes.js` |
| Number of points | `count` in `src/App.jsx` |

## Deployment

Every push to `main` builds the site and deploys it to GitHub Pages with GitHub Actions.
