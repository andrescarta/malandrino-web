// Popup de bienvenida de la home: al entrar pregunta qué querés ver.
// Usa el mismo diseño que el modal "Pedí ya". Aparece una vez por visita (sesión del navegador)
// y no aparece si se llega a una parte puntual de la home (ej. /#ubicacion desde el nav).
const VISTO = 'malandrino-bienvenida-vista'

export function initBienvenida() {
  if (location.hash) return
  try { if (sessionStorage.getItem(VISTO)) return } catch { /* sin storage: se muestra */ }

  const opciones = [
    { id: 'menu', nombre: 'Menú', tag: 'Comida y bebidas, con precios', href: '/menu.html' },
    { id: 'lugar', nombre: 'El lugar', tag: 'Fotos, horarios y cómo llegar', href: '/local.html' },
    { id: 'pedir', nombre: 'Dónde pedir', tag: 'Retiro por el local o delivery' },
    { id: 'web', nombre: 'Ver la web', tag: 'Seguir a la página de inicio' },
  ]

  const el = document.createElement('div')
  el.className = 'pedir-modal is-open'
  el.id = 'bienvenida-modal'
  el.innerHTML = `
    <div class="pedir-modal-backdrop" data-cerrar></div>
    <div class="pedir-modal-panel" tabindex="-1" style="outline:none" role="dialog" aria-modal="true" aria-labelledby="bienvenida-titulo">
      <button type="button" class="pedir-modal-close" data-cerrar aria-label="Cerrar">&times;</button>
      <h3 class="pedir-modal-title" id="bienvenida-titulo">¿Qué querés ver?</h3>
      <div class="pedir-options">
        ${opciones.map((o) => `
          <${o.href ? `a href="${o.href}"` : 'button type="button"'} class="pedir-option bienvenida-option" data-op="${o.id}">
            <div class="pedir-option-info">
              <span class="pedir-option-name">${o.nombre}</span>
              <span class="pedir-option-tag">${o.tag}</span>
            </div>
            <span class="pedir-option-arrow" aria-hidden="true">&rarr;</span>
          </${o.href ? 'a' : 'button'}>`).join('')}
      </div>
    </div>`
  document.body.appendChild(el)

  const marcar = () => { try { sessionStorage.setItem(VISTO, '1') } catch { /* nada */ } }
  const cerrar = () => {
    marcar()
    el.remove()
    document.removeEventListener('keydown', onKey)
  }
  const onKey = (e) => { if (e.key === 'Escape') cerrar() }
  document.addEventListener('keydown', onKey)

  el.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', cerrar))
  el.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => {
    const op = b.dataset.op
    if (op === 'menu' || op === 'lugar') return marcar() // el link navega solo
    cerrar()
    if (op === 'pedir') document.querySelector('#pedir-ya-btn')?.click()
  }))

  el.querySelector('.pedir-modal-panel')?.focus({ preventScroll: true })
}
