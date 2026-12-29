# 个人网站

React + Three.js + GSAP，用 Vite 打包，部署在 GitHub Pages。

## 本地运行

需要 Node.js 22。

    npm install
    npm run dev

## 改哪里

| 想改什么 | 文件 |
|---|---|
| CV | 把 PDF 存成 `public/cv.pdf`，按钮会自动出现 |
| 名字、经历、联系方式 | `src/content.js` |
| 页面配色、排版 | `src/style.css` |
| 粒子颜色、高光、鼠标效果 | `src/shaders.js` |
| 粒子组成的形状 | `src/shapes.js` |
| 粒子数量 | `src/App.jsx` 里的 `count` |

## 部署

1. 在 GitHub 新建公开仓库 `yang-yijin.github.io`。
2. 仓库 Settings → Pages → Source 选 **GitHub Actions**。
3. 推送到 `main`，之后每次推送都会自动更新。

        git init -b main
        git add .
        git commit -m "First version"
        git remote add origin https://github.com/Yang-Yijin/yang-yijin.github.io.git
        git push -u origin main
