import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Used only by the one-file preview build.
const previewMeta = {
  name: 'preview-meta',
  transformIndexHtml: (html) =>
    html.replace(
      '</title>',
      `</title>
    <meta name="claude:search" content="Personal website of Yijin Yang, a full stack developer, with education, experience, projects and contact details. Thousands of silver points on graphite form the name, scatter around the cursor, and turn into a chair, a double helix, a robot arm, a project board and a galaxy as you scroll. An interactive 3D particle portfolio page." />`,
    ),
}

export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    base: './', // relative paths work for both user sites and project sites
    define: { __HAS_CV__: JSON.stringify(existsSync('public/cv.pdf')) },
    plugins: [react(), ...(single ? [viteSingleFile(), previewMeta] : [])],
    build: { outDir: single ? 'dist-single' : 'dist', chunkSizeWarningLimit: 1500 },
  }
})
