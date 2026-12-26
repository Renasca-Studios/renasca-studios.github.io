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
const hero = document.querySelector('.hero')
const dialog = document.querySelector('dialog')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function gallery(root, start) {
  let current = start
  const image = root.querySelector('img')
  const caption = root.querySelector('[aria-live]')
  function show(index) {
    current = (index + landscapes.length) % landscapes.length
    const [path, name, alt] = landscapes[current]
    image.src = 'assets/' + path + '.webp'
    image.alt = alt
    if (root === hero) {
      caption.querySelector('.number').textContent = String(current + 1).padStart(2,'0')
      caption.querySelector('#place').textContent = name
    } else {
      caption.textContent = name + '  /  ' + (current + 1) + ' of ' + landscapes.length
    }
    if (!reduced.matches) image.animate([{opacity:.4},{opacity:1}],{duration:300})
  }
  for (const button of root.querySelectorAll('[data-direction]')) {
    button.addEventListener('click',()=>show(current + Number(button.dataset.direction)))
  }
  root.addEventListener('keydown',event=>{
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      show(current + (event.key === 'ArrowRight' ? 1 : -1))
    }
  })
  return show
}
gallery(hero,0)
const village = landscapes.findIndex(([key])=>key==='heights')
const showShot = gallery(dialog,village)
document.querySelector('#view').addEventListener('click', ()=>{
  showShot(village)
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
    if (!link.querySelector('svg')) link.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#external"/></svg>')
  }
}
