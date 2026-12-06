import { categoriesMap } from './photos.js'
import { renderNav, initNav } from './nav.js'
import { initBienvenida } from './bienvenida.js'
import './home.css'


// --- Foto de "La casa": al azar entre todas las categorias, menos pizza-cenital ---
const casaPhotoPool = Object.entries(categoriesMap)
  .filter(([category]) => category !== 'pizza-cenital')
  .flatMap(([, files]) => files)
const casaPhoto = casaPhotoPool.length
  ? casaPhotoPool[Math.floor(Math.random() * casaPhotoPool.length)]
  : ''

const MAPS_URL = 'https://maps.app.goo.gl/jLTDVqsv6c8ZxT6M9'
const INSTAGRAM_URL = 'https://instagram.com/malandrino.sj'
const WHATSAPP_URL = 'https://wa.me/542646273034'

// --- Hero: fotos de producto que van rotando dentro del arco ---
// Toma todas las fotos de estas carpetas (agregar una foto ahi la suma sola).
const HERO_CATEGORIES = ['pizzas', 'schiacciatas', 'calzones', 'picadas']
const HERO_INTERVAL = 4500 // ms entre foto y foto
const heroPhotos = HERO_CATEGORIES.flatMap((c) => categoriesMap[c] || [])
  .map((src) => ({ src, sort: Math.random() }))
  .sort((a, b) => a.sort - b.sort)
  .map(({ src }) => src)

// --- Franjas de palabras: dos filas que corren en sentidos opuestos ---
const bandWords = ['Pizza', 'Schiacciata', 'Calzones', 'Negroni', 'Birra', 'Tiramisú']
const BAND_REPEATS = 2 // cada track se duplica para que el loop no tenga cortes

function buildBand(reverse) {
  const words = Array.from({ length: BAND_REPEATS * 2 }, () => bandWords).flat()
  return `
    <div class="band-row${reverse ? ' band-row--reverse' : ''}">
      <div class="band-track">
        ${words.map((w) => `<span>${w}</span>`).join('')}
      </div>
    </div>
  `
}

// --- Instagram: embeds oficiales (oEmbed) de publicaciones elegidas a mano ---
// "Expres": sin servicios de terceros ni cuentas nuevas. Para sumar/cambiar posts,
// agregar/quitar URLs aca (formato https://www.instagram.com/p/CODIGO/).
const instagramPosts = [
  'https://www.instagram.com/p/DfNvOkSg5Z0/',
  'https://www.instagram.com/p/DeqQJUZRF_f/',
  'https://www.instagram.com/p/Dd5LRkVgPX4/',
  'https://www.instagram.com/p/DaiXbGRgBiu/',
  'https://www.instagram.com/p/DZfihmVgOYY/',
]

const instagramGridHtml = instagramPosts
  .map(
    (url) => `
    <div class="social-embed">
      <blockquote class="instagram-media" data-instgrm-permalink="${url}" data-instgrm-version="14"></blockquote>
    </div>
  `
  )
  .join('')

// --- Google: tarjeta armada a mano con datos reales (consultados manualmente, no en vivo) ---
// Fuente: ficha de Google de Malandrino. Actualizar a mano cada tanto.
const googleReviews = {
  updatedLabel: 'Noviembre 2026',
  rating: 4.5,
  total: 172,
  breakdown: [
    { stars: 5, count: 118 },
    { stars: 4, count: 34 },
    { stars: 3, count: 11 },
    { stars: 2, count: 6 },
    { stars: 1, count: 3 },
  ],
  summary:
    'En Google, lo que más se repite es el sabor de las pizzas y schiacciatas —con buena cantidad de muzzarella y variedad en la carta—, las papas fritas grandes y crocantes, y la buena onda del personal. El lugar también suma puntos por el ambiente y los shows en vivo. Algunas reseñas marcan que la comida es pareja pero no siempre al tope, que el servicio podría ser más ágil en los momentos de más gente, y que en invierno el salón se siente frío.',
}

const googleBarsHtml = googleReviews.breakdown
  .map(({ stars, count }) => {
    const pct = ((count / googleReviews.total) * 100).toFixed(1)
    return `
      <div class="reviews-bar-row">
        <span class="reviews-bar-label">${stars}</span>
        <div class="reviews-bar-track"><div class="reviews-bar-fill" style="width:${pct}%"></div></div>
        <span class="reviews-bar-count">${count}</span>
      </div>
    `
  })
  .join('')

const starsPct = ((googleReviews.rating / 5) * 100).toFixed(0)

document.querySelector('#app').innerHTML = `
  ${renderNav()}
  <section class="home-hero" id="inicio">
    <div class="home-wrap home-hero-grid">
      <div>
        <p class="home-kicker">Pizzería · Schiacciateria · Bar cultural</p>
        <h1 class="home-hero-title">Simple.<br /><span class="is-red">Auténtico.</span><br />Nuestro.</h1>
        <p class="home-hero-sub">Masa de fermentación larga con biga, horneada a la piedra en pleno San Juan capital.</p>
        <div class="home-hero-ctas">
          <button type="button" class="home-btn home-btn--red" data-open-pedir>Hacer un pedido &rarr;</button>
          <a href="${MAPS_URL}" target="_blank" rel="noopener" class="home-btn home-btn--ghost-light">Cómo llegar</a>
        </div>
      </div>
      <div class="home-hero-media">
        <div class="home-hero-arch" role="img" aria-label="Productos de Malandrino">
          <img src="${heroPhotos[0] || ''}" alt="" class="is-active" fetchpriority="high" />
          <img alt="" />
        </div>
        <div class="home-sello" aria-hidden="true">A la<br />piedra</div>
      </div>
    </div>
  </section>

  <section class="home-casa grain">
    <div class="home-wrap home-casa-grid">
      <img src="${casaPhoto}" alt="Plato de Malandrino" class="home-casa-photo" loading="lazy" />
      <div>
        <p class="home-kicker">La casa</p>
        <h2 class="home-casa-title">Masa que <span class="is-red">espera</span>,<br />horno que no perdona.</h2>
        <p class="home-casa-copy">Pizzería, schiacciateria y bar cultural. Además de pizzas y schiacciatas, tenés tragos clásicos, buena música en vivo y un ambiente pensado para el encuentro.</p>
        <dl class="home-casa-facts">
          <div><dt>Biga</dt><dd>Fermentación larga</dd></div>
          <div><dt>Piedra</dt><dd>Horneado</dd></div>
          <div><dt>6 noches</dt><dd>Lunes y de miércoles a domingo</dd></div>
        </dl>
      </div>
    </div>
  </section>

  <section class="home-bands grain" aria-hidden="true">
    <div class="home-bands-inner">
      ${buildBand(false)}
      ${buildBand(true)}
    </div>
  </section>

  <section class="home-lugar" id="ubicacion">
    <div class="home-wrap">
      <div class="home-lugar-head">
        <div>
          <p class="home-kicker">El lugar</p>
          <h2 class="home-lugar-title">Urquiza Sur 991</h2>
        </div>
        <a href="/local.html" class="home-btn home-btn--ghost-dark">Conocé el lugar &rarr;</a>
      </div>
      <div class="home-lugar-grid">
        <img src="/lugar/banda-dron.jpg" alt="Malandrino visto desde arriba, en la esquina de Urquiza Sur 991" class="home-lugar-dron" loading="lazy" />
        <a href="${MAPS_URL}" target="_blank" rel="noopener" class="home-lugar-map" aria-label="Ver Malandrino en Google Maps">
          <img src="/map.svg" alt="Mapa de ubicación de Malandrino" loading="lazy" />
          <span class="home-lugar-chip">Abrir en Google Maps &#8599;</span>
        </a>
      </div>
    </div>
  </section>

  <section class="brindis-section">
    <div class="brindis-inner">
      <div class="brindis-photo">
        <img src="/eventos/fotos/07.jpg" alt="Dos manos brindando con tragos en Malandrino" loading="lazy" />
      </div>
      <div class="brindis-text">
        <span class="brindis-kicker">Malandrino</span>
        <h2 class="brindis-heading">Vení a brindar.</h2>
        <p class="brindis-copy">Tragos clásicos, vermut y música en vivo, todas las noches desde las 20. Solo cerramos los martes.</p>
        <a href="/eventos.html" class="brindis-cta">Ver eventos</a>
      </div>
    </div>
  </section>

  <section class="social-section" id="instagram">
    <div class="social-header">
      <span class="social-kicker">Malandrino</span>
      <h2 class="social-heading">Seguínos en Instagram</h2>
    </div>
    <div class="social-grid">
      ${instagramGridHtml}
    </div>
    <a href="https://instagram.com/malandrino.sj" target="_blank" rel="noopener" class="social-cta">Ver más en @malandrino.sj</a>
  </section>

  <section class="reviews-section" id="opiniones">
    <div class="reviews-header">
      <span class="reviews-kicker">Malandrino</span>
      <h2 class="reviews-heading">Lo que dicen en Google</h2>
    </div>
    <div class="reviews-card">
      <div class="reviews-score">
        <span class="reviews-score-number">${googleReviews.rating.toString().replace('.', ',')}</span>
        <div class="reviews-stars" style="--pct:${starsPct}%">
          <div class="reviews-stars-bg">★★★★★</div>
          <div class="reviews-stars-fg">★★★★★</div>
        </div>
        <span class="reviews-score-count">${googleReviews.total} reseñas en Google</span>
      </div>
      <div class="reviews-bars">
        ${googleBarsHtml}
      </div>
    </div>
    <div class="reviews-summary">
      <h3 class="reviews-summary-title">Lo que más se repite</h3>
      <p class="reviews-summary-copy">${googleReviews.summary}</p>
      <p class="reviews-summary-note">Resumen hecho a mano a partir de las reseñas públicas de Google (no son citas textuales). Actualizado ${googleReviews.updatedLabel}.</p>
    </div>
    <a href="https://maps.app.goo.gl/jLTDVqsv6c8ZxT6M9" target="_blank" rel="noopener" class="reviews-cta">Ver todas las reseñas en Google</a>
  </section>

  <footer class="home-footer">
    <div class="home-wrap">
      <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener" class="home-footer-handle">@malandrino.sj</a>
      <div class="home-footer-grid">
        <div class="home-footer-col">
          <h3>Dónde</h3>
          <p>Urquiza Sur 991, Capital, San Juan</p>
          <a href="${MAPS_URL}" target="_blank" rel="noopener">Cómo llegar &#8599;</a>
        </div>
        <div class="home-footer-col">
          <h3>Cuándo</h3>
          <p>Lunes y de miércoles a domingo, de 20 a 02&nbsp;h</p>
          <p class="is-muted">Martes cerrado</p>
        </div>
        <div class="home-footer-col">
          <h3>Contacto</h3>
          <a href="${WHATSAPP_URL}" target="_blank" rel="noopener">WhatsApp &#8599;</a>
          <a href="tel:+542646273034">+54 264 627-3034</a>
          <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener">Instagram &#8599;</a>
        </div>
        <div class="home-footer-col">
          <h3>Más</h3>
          <a href="https://forms.gle/fgz293U4Pm69zvH78" target="_blank" rel="noopener">Sumate al equipo</a>
          <a href="https://forms.gle/yp7Q11MC4cFJqdnk8" target="_blank" rel="noopener">Organizá tu evento</a>
          <a href="https://forms.gle/KEa8T3n4dSS7wmZX7" target="_blank" rel="noopener">Encuesta de satisfacción</a>
        </div>
      </div>
      <div class="home-footer-bottom">
        <img src="/malandrino-hrizontal-blanco.svg" alt="Malandrino" />
        <p>&copy; ${new Date().getFullYear()} Malandrino. Todos los derechos reservados.</p>
      </div>
    </div>
  </footer>
`

initNav()
initBienvenida()

// Instagram carga su script de embeds de forma async; si todavia no esta listo
// reintentamos un par de veces en vez de asumir que ya existe window.instgrm.
function processInstagramEmbeds(retries = 10) {
  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process()
  } else if (retries > 0) {
    setTimeout(() => processInstagramEmbeds(retries - 1), 300)
  }
}
processInstagramEmbeds()

// "Hacer un pedido" del hero abre el mismo modal que el boton "Pedí ya" del nav
document.querySelectorAll('[data-open-pedir]').forEach((btn) => {
  btn.addEventListener('click', () => document.querySelector('#pedir-ya-btn')?.click())
})

// --- Hero: rotacion de fotos (precarga la siguiente y hace fundido) ---
function startHeroRotation() {
  const layers = document.querySelectorAll('.home-hero-arch img')
  if (layers.length < 2 || heroPhotos.length < 2) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  let index = 0
  let front = 0
  setInterval(() => {
    if (document.hidden) return
    const nextIndex = (index + 1) % heroPhotos.length
    const pre = new Image()
    pre.onload = () => {
      const back = 1 - front
      layers[back].src = heroPhotos[nextIndex]
      layers[back].classList.add('is-active')
      layers[front].classList.remove('is-active')
      front = back
      index = nextIndex
    }
    pre.src = heroPhotos[nextIndex]
  }, HERO_INTERVAL)
}
startHeroRotation()
