const nav = document.querySelector('nav')
function syncHeader() {
  nav.classList.toggle('scrolled', window.scrollY > 55)
}
syncHeader()
window.addEventListener('scroll',syncHeader,{passive:true})

const landscapes = [
  ['harbor','The river market','Sailboats at the river market in Buried Kingdom'],
  ['canyon','The canyon','An orange sandstone canyon carved by a winding river'],
  ['heights','Above the village','Terraced homes and rooftop gardens overlooking the market'],
  ['street2','The spice stalls','Orange awnings along a sandstone street and steps up to the temple'],
  ['shrineD','The shrine','A lantern-lit shrine between market stalls'],
  ['streetnight','After sunset','Warm light spilling from the market stalls beneath teal awnings'],
  ['tea','The tea house','Cushions and low tables on a sunlit rooftop'],
  ['lamps','Nightfall','Lanterns along the docks at dusk'],
  ['rider','The temple steps','A camel husk and its riders at the temple gates'],
  ['watch','The temple guard','Three armed guards block the temple door'],
  ['arch','The arch','A sweeping sandstone arch above the dunes']
]
const menu = nav.querySelector('#menu')
const navigation = nav.querySelector('#navigation')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  navigation.hidden = !open
}
menu.addEventListener('click', () => toggleMenu(navigation.hidden))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('focusin', event => {
  if (!navigation.contains(event.target) && event.target !== menu) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !navigation.hidden) {
    toggleMenu(false)
    menu.focus()
  }
})

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const film = document.querySelector('.hero video')
const motion = document.querySelector('.motion')
function showPlayback() {
  motion.hidden = false
  motion.classList.toggle('paused', film.paused)
  motion.setAttribute('aria-label', (film.paused ? 'Play' : 'Pause') + ' background video')
}
function startFilm() {
  film.play().catch(() => {
    if (!film.error && film.networkState !== HTMLMediaElement.NETWORK_NO_SOURCE) showPlayback()
  })
}
film.addEventListener('play', showPlayback)
film.addEventListener('pause', showPlayback)
for (const source of film.querySelectorAll('source')) {
  source.addEventListener('error', () => {
    if (film.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) motion.hidden = true
  })
}
motion.addEventListener('click', () => film.paused ? startFilm() : film.pause())
reduced.addEventListener('change', () => {
  if (reduced.matches) film.pause()
})
if (!reduced.matches && !navigator.connection?.saveData) startFilm()
else showPlayback()

const dialog = document.querySelector('dialog')
const image = dialog.querySelector('img')
const caption = dialog.querySelector('[aria-live]')
let current = 0
function showShot(index) {
  current = (index + landscapes.length) % landscapes.length
  const [path, name, alt] = landscapes[current]
  image.src = 'assets/' + path + '.webp'
  image.alt = alt
  caption.textContent = name + '  /  ' + (current + 1) + ' of ' + landscapes.length
  if (!reduced.matches) image.animate([{opacity:.4},{opacity:1}],{duration:300})
}
for (const button of dialog.querySelectorAll('[data-direction]')) {
  button.addEventListener('click', () => showShot(current + Number(button.dataset.direction)))
}
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    showShot(current + (event.key === 'ArrowRight' ? 1 : -1))
  }
})
document.querySelector('#view').addEventListener('click', () => {
  showShot(0)
  dialog.showModal()
})
dialog.querySelector('.close').addEventListener('click',()=>dialog.close())
dialog.addEventListener('click',event=>{
  if (event.target === dialog) dialog.close()
})

const entries = [...document.querySelectorAll('.choices a')]
const panels = [...document.querySelectorAll('.projects article')]
function selectMod(hash) {
  const selected = entries.find(link=>link.hash===hash) || entries[0]
  entries.forEach(link=>{
    if (link===selected) link.setAttribute('aria-current','true')
    else link.removeAttribute('aria-current')
  })
  panels.forEach(panel=>{panel.hidden = '#' + panel.id !== selected.hash})
}
function loadSection() {
  if (entries.some(link=>link.hash===location.hash)) {
    selectMod(location.hash)
    document.querySelector('#mods').scrollIntoView({behavior:'instant'})
  }
}
for (const link of entries) {
  link.setAttribute('aria-controls',link.hash.slice(1))
  link.addEventListener('click',event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    selectMod(link.hash)
    history.replaceState(null,'',link.hash)
    const panel = document.querySelector(link.hash)
    if (!reduced.matches) panel.animate([{opacity:0.45},{opacity:1}], {duration:220})
  })
}
selectMod(location.hash)
loadSection()
window.addEventListener('hashchange',loadSection)
for (const link of document.links) {
  if (link.origin !== location.origin || link.pathname.startsWith('/wiki/')) {
    link.target = '_blank'
    link.rel = 'noopener'
    if (!link.closest('nav') && !link.querySelector('svg')) link.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#external"/></svg>')
  }
}
