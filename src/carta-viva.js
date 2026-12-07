// Carta viva: comida y bebidas armadas en vivo con los productos de Fudo.
// Los datos los sirve la función `carta` de Supabase (malandrino-app), que lee Fudo,
// une tamaños (Grande / Individual), aplica las correcciones de texto y devuelve las fotos de Fudo.
// Para cambiar un plato, su precio o su foto: se edita en Fudo y la carta se actualiza sola (cache 5 min).
import { renderNav, initNav } from './nav.js'

const API = 'https://zdmaeeexxzwozkzesoqp.supabase.co/functions/v1/carta'
const CACHE_KEY = 'malandrino-carta-v1'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const pesos = (n) => '$ ' + Number(n).toLocaleString('es-AR', { maximumFractionDigits: 0 })
const store = {
  get() { try { return JSON.parse(localStorage.getItem(CACHE_KEY)) } catch { return null } },
  set(v) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(v)) } catch { /* sin storage */ } },
}

document.querySelector('#app').innerHTML = `
  ${renderNav()}
  <div class="cv" id="cv" data-carta="comida">
    <div class="cv-bar" id="cv-bar">
      <nav class="cv-chips" id="cv-chips" aria-label="Secciones"></nav>
      <button class="cv-switch" id="cv-switch" type="button"></button>
    </div>
    <main class="cv-main" id="cv-main" aria-live="polite"><p class="cv-state">Cargando la carta…</p></main>
    <footer class="cv-foot">
      <p>Masa de larga fermentación con biga, horneada a la piedra.</p>
      <p>Urquiza Sur 991 · Capital, San Juan</p>
      <p id="cv-upd"></p>
    </footer>
  </div>
  <dialog class="cv-dlg" id="cv-dlg" aria-labelledby="cv-dnom">
    <div style="position:relative">
      <div id="cv-dph"></div>
      <button class="cv-x" id="cv-x" aria-label="Cerrar">×</button>
    </div>
    <div class="cv-dbody">
      <small id="cv-dcat"></small>
      <h3 id="cv-dnom"></h3>
      <p id="cv-ddesc"></p>
      <div class="cv-pr" id="cv-dpr"></div>
    </div>
  </dialog>
`
initNav()

// Alto real del nav (en algunos celulares es más alto que 72px): la barra de categorías se pega justo debajo.
const navEl = document.querySelector('.navbar')
if (navEl) {
  const medir = () => document.documentElement.style.setProperty('--nav-h', navEl.getBoundingClientRect().height + 'px')
  medir()
  new ResizeObserver(medir).observe(navEl)
}

const $ = (s) => document.querySelector(s)
const root = $('#cv')
let data = null
let carta = location.hash === '#bebidas' ? 'bebidas' : 'comida'
const porId = new Map()

function foto(it, extra = '') {
  return `<span class="cv-ph" ${extra}>${it.foto
    ? `<img src="${esc(it.foto)}" alt="" loading="lazy" decoding="async">`
    : `<b aria-hidden="true">${esc((it.nombre || '').trim()[0] || '')}</b>`}</span>`
}
function precios(it) {
  return it.precios.map((p) => `<span>${p.t ? `<small>${esc(p.t)}</small>` : ''}${esc(pesos(p.p))}</span>`).join('')
}

function render() {
  root.dataset.carta = carta
  $('#cv-dlg').dataset.carta = carta
  const otra = carta === 'comida' ? 'bebidas' : 'comida'
  const sw = $('#cv-switch')
  sw.textContent = otra === 'bebidas' ? 'Bebidas' : 'Comida'
  sw.dataset.va = otra
  sw.setAttribute('aria-label', `Ver ${sw.textContent.toLowerCase()}`)
  const secs = data?.[carta] || []
  porId.clear()
  secs.forEach((s) => s.items.forEach((it) => porId.set(it.id, { ...it, cat: s.titulo })))

  $('#cv-chips').innerHTML = secs.map((s) => `<a href="#s-${esc(slug(s.titulo))}">${esc(s.titulo)}</a>`).join('')
  $('#cv-main').innerHTML = secs.length ? secs.map((s) => `
    <section class="cv-sec${s.horizontal ? ' h' : ''}" id="s-${esc(slug(s.titulo))}">
      <h2>${esc(s.titulo)}</h2>
      ${carta === 'comida'
        ? `<div class="cv-items">${s.items.map((it) => `
            <button class="cv-it" data-id="${esc(it.id)}">
              ${foto(it)}
              <span><span class="t">${esc(it.nombre)}</span>${it.desc ? `<span class="d">${esc(it.desc)}</span>` : ''}<span class="cv-pr">${precios(it)}</span></span>
            </button>`).join('')}</div>`
        : `<div class="cv-list">${s.items.map((it) => {
            const abre = it.foto || it.desc
            return `<${abre ? 'button' : 'div'} class="cv-row"${abre ? ` data-id="${esc(it.id)}"` : ''}>
              <span><span class="t">${esc(it.nombre)}${it.foto ? '<i class="cv-cam" title="Con foto"></i>' : ''}</span>${it.desc ? `<span class="d">${esc(it.desc)}</span>` : ''}</span>
              <span class="cv-dot"></span>
              <span class="cv-money">${it.precios.map((p) => esc(pesos(p.p))).join(' / ')}</span>
            </${abre ? 'button' : 'div'}>`
          }).join('')}</div>`}
    </section>`).join('') : '<p class="cv-state">No hay productos disponibles en este momento.</p>'

  if (data?.actualizado) {
    const d = new Date(data.actualizado)
    $('#cv-upd').textContent = `Precios actualizados ${d.toLocaleDateString('es-AR')} ${d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`
  }
  espiar()
}

// chip activo según la sección visible
let io
function espiar() {
  io?.disconnect()
  io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return
    document.querySelectorAll('.cv-chips a').forEach((a) => {
      const on = a.getAttribute('href') === '#' + e.target.id
      a.classList.toggle('on', on)
      if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' })
    })
  }), { rootMargin: '-40% 0px -55% 0px' })
  document.querySelectorAll('.cv-sec').forEach((s) => io.observe(s))
}

// ficha del producto
const dlg = $('#cv-dlg')
function abrir(id) {
  const it = porId.get(id)
  if (!it) return
  $('#cv-dph').innerHTML = foto(it)
  $('#cv-dcat').textContent = it.cat
  $('#cv-dnom').textContent = it.nombre
  $('#cv-ddesc').textContent = it.desc || ''
  $('#cv-dpr').innerHTML = precios(it)
  dlg.showModal()
}
$('#cv-main').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) abrir(b.dataset.id) })
$('#cv-x').addEventListener('click', () => dlg.close())
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })

// Comida / Bebidas
// El botón del costado lleva a la otra carta: se repliegan las categorías actuales
// y se despliegan las de la otra (con su color).
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
function cambiar(c) {
  if (c === carta) return
  const bar = $('#cv-bar')
  const hacer = () => {
    carta = c
    history.replaceState(null, '', c === 'bebidas' ? '#bebidas' : location.pathname)
    render()
    window.scrollTo({ top: 0 })
    bar.classList.remove('saliendo')
    bar.classList.add('entrando')
    requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.remove('entrando')))
  }
  if (quieto) return hacer()
  bar.classList.add('saliendo')
  setTimeout(hacer, 180)
}
$('#cv-switch').addEventListener('click', (e) => cambiar(e.currentTarget.dataset.va))
window.addEventListener('hashchange', () => { if (location.hash === '#bebidas' || location.hash === '') cambiar(location.hash === '#bebidas' ? 'bebidas' : 'comida') })

// datos: primero lo último guardado (aparece al instante), después lo fresco de Fudo
async function cargar() {
  const prev = store.get()
  if (prev) { data = prev; render() }
  try {
    const r = await fetch(API)
    if (!r.ok) throw new Error('HTTP ' + r.status)
    data = await r.json()
    store.set(data)
    render()
  } catch (err) {
    console.error('Carta:', err)
    if (!prev) $('#cv-main').innerHTML = '<p class="cv-state">No pudimos cargar la carta. Probá recargar la página.</p>'
  }
}
cargar()
