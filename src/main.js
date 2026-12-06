import { categoriesMap } from './photos.js'
import { renderNav, initNav } from './nav.js'
import './home.css'

import heroPhoto from './assets/photos/picadas/_MG_9956bc.jpg'

// --- Foto de "La casa": al azar entre todas las categorias, menos pizza-cenital ---
const casaPhotoPool = Object.entries(categoriesMap)
  .filter(([category]) => category !== 'pizza-cenital')
  .flatMap(([, files]) => files)
const casaPhoto = casaPhotoPool.length
  ? casaPhotoPool[Math.floor(Math.random() * casaPhotoPool.length)]
  : ''

const MAPS_URL = 'https://maps.app.goo.gl/jLTDVqsv6c8ZxT6M9'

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
        <div class="home-hero-photo">
          <img src="${heroPhoto}" alt="Picada de Malandrino con pan recién salido del horno" fetchpriority="high" />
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
          <div><dt>Mié a Dom</dt><dd>De 20 a 02 h</dd></div>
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
        <p class="brindis-copy">Tragos clásicos, vermut y música en vivo, de miércoles a domingo desde las 20.</p>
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

  <footer class="site-footer">
    <div class="footer-top">
      <div class="footer-brand">
        <img src="/malandrino-hrizontal-blanco.svg" alt="Malandrino" class="footer-logo" />
        <p class="footer-line">Urquiza Sur 991, Capital, San Juan</p>
        <p class="footer-line">Miércoles a Domingo &middot; 20:00 a 02:00</p>
      </div>

      <div class="footer-extra">
        <p class="footer-extra-title">Más</p>
        <a href="https://forms.gle/fgz293U4Pm69zvH78" target="_blank" rel="noopener" class="footer-extra-link">Sumate al equipo</a>
        <a href="https://forms.gle/yp7Q11MC4cFJqdnk8" target="_blank" rel="noopener" class="footer-extra-link">Organizá tu evento en Malandrino</a>
        <a href="https://forms.gle/KEa8T3n4dSS7wmZX7" target="_blank" rel="noopener" class="footer-extra-link">Encuesta de satisfacción</a>
      </div>

      <div class="footer-links">
        <a href="https://instagram.com/malandrino.sj" target="_blank" rel="noopener" class="footer-social">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 9.837a3.837 3.837 0 1 1 0-7.674 3.837 3.837 0 0 1 0 7.674zm6.406-10.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>
          <span>@malandrino.sj</span>
        </a>
        <a href="https://wa.me/542646273034" target="_blank" rel="noopener" class="footer-social">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.148-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.876 1.213 3.074.148.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.412-.074-.124-.272-.198-.57-.347z"/><path d="M12.004 2c-5.514 0-9.996 4.48-9.996 9.997 0 1.762.462 3.484 1.34 5.003L2 22l5.117-1.342a9.96 9.96 0 0 0 4.887 1.244h.004c5.514 0 9.996-4.48 9.996-9.997C21.996 6.48 17.518 2 12.004 2zm5.835 15.827a8.283 8.283 0 0 1-5.835 2.416h-.003a8.294 8.294 0 0 1-4.226-1.157l-.303-.18-3.036.797.81-2.96-.198-.304a8.278 8.278 0 0 1-1.27-4.426c0-4.583 3.73-8.312 8.316-8.312a8.266 8.266 0 0 1 5.878 2.437 8.262 8.262 0 0 1 2.432 5.876 8.282 8.282 0 0 1-2.412 5.813z"/></svg>
          <span>+54 264 627-3034</span>
        </a>
        <a href="tel:+542646273034" class="footer-social">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.4 21 3 13.6 3 4.5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/></svg>
          <span>+54 264 627-3034</span>
        </a>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; ${new Date().getFullYear()} Malandrino. Todos los derechos reservados.</p>
    </div>
  </footer>
`

initNav()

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
