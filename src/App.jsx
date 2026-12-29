import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import PointCloud from './PointCloud'
import { contact, cvFile, hero, name, sections } from './content'

gsap.registerPlugin(ScrollTrigger)

const hasCv = __HAS_CV__ // set in vite.config.js: is there a public/cv.pdf?
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const count = matchMedia('(max-width: 760px)').matches ? 16000 : 42000
const webgl = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
})()

// 0 = first section, 1 = second... Each shape holds while its section fills
// the screen and morphs in between, however tall the sections are.
function shapeAt(y, tops, bottoms) {
  for (let i = 0; i < tops.length - 1; i++) {
    if (y >= tops[i + 1]) continue
    const t = (y - bottoms[i]) / (tops[i + 1] - bottoms[i])
    return i + Math.min(Math.max((t - 0.22) / 0.56, 0), 1)
  }
  return tops.length - 1
}

// A swipeable strip of screenshots; each one opens full size.
function Shots({ images, caption }) {
  const dialog = useRef()
  const [open, setOpen] = useState(images[0])
  return (
    <figure>
      <div className="shots">
        {images.map((m) => (
          <button
            key={m.src}
            aria-label={`Enlarge: ${m.alt}`}
            onClick={() => {
              setOpen(m)
              dialog.current.showModal()
            }}
          >
            <img src={m.src} alt={m.alt} width="1600" height="900" />
          </button>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
      <dialog ref={dialog} onClick={() => dialog.current.close()}>
        <img src={open.src} alt={open.alt} />
        <button>Close</button>
      </dialog>
    </figure>
  )
}

export default function App() {
  const progress = useRef(0)
  const invalidate = useRef(() => {})
  const main = useRef()
  const [fontReady, setFontReady] = useState(false)

  // The name is sampled from the font, so wait for it (but never for long).
  useEffect(() => {
    const done = () => setFontReady(true)
    document.fonts.load('800 100px "Unbounded Variable"', name.join('')).then(done, done)
    const timer = setTimeout(done, 2500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    let tops = []
    let bottoms = []
    const update = () => {
      progress.current = shapeAt(scrollY, tops, bottoms)
      invalidate.current()
    }
    const measure = () => {
      const els = [...main.current.children]
      tops = els.map((e) => e.offsetTop)
      bottoms = els.map((e) => Math.max(e.offsetTop, e.offsetTop + e.offsetHeight - innerHeight))
      update()
    }
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: measure })
    const ro = new ResizeObserver(measure)
    ro.observe(main.current)
    return () => {
      st.kill()
      ro.disconnect()
    }
  }, [])

  return (
    <>
      <div className="stage" aria-hidden="true">
        {webgl && fontReady && (
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 10], fov: 45 }}
            frameloop={reduced ? 'demand' : 'always'}
            gl={{ antialias: false, powerPreference: 'high-performance' }}
            onCreated={(s) => (invalidate.current = s.invalidate)}
          >
            <PointCloud count={count} progress={progress} reduced={reduced} />
          </Canvas>
        )}
      </div>
      <header>
        <a href="#education">Education</a>
        <a href="#experience">Experience</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
        {hasCv && <a href={cvFile} target="_blank" rel="noreferrer">CV</a>}
      </header>
      <main ref={main}>
        <section className="hero" id="top">
          <h1 className={webgl ? 'hidden' : ''}>{name.join(' ')}</h1>
          <p>{hero}</p>
          <p className="hint">Scroll to reshape the points</p>
        </section>
        {sections.map((s) => (
          <section key={s.id} id={s.id}>
            <div className="copy">
              <h2>{s.title}</h2>
              {s.body && <p>{s.body}</p>}
              {s.items?.map((t) => (
                <article key={t.what + t.where}>
                  <h3>{t.what}</h3>
                  <p className="meta">{t.where}{t.when && <span>{t.when}</span>}</p>
                  {t.body && <p>{t.body}</p>}
                  {t.images && <Shots images={t.images} caption={t.caption} />}
                </article>
              ))}
              {s.id === 'contact' && (
                <nav>
                  {hasCv ? (
                    <a href={cvFile} target="_blank" rel="noreferrer">View CV (PDF)</a>
                  ) : (
                    <span>CV coming soon</span>
                  )}
                  {contact.map((l) => (
                    <a key={l.url} href={l.url}>{l.label}</a>
                  ))}
                </nav>
              )}
            </div>
          </section>
        ))}
      </main>
    </>
  )
}
