// Piezas de arcilla. Luz cálida arriba a la izquierda y rebote en el borde inferior.
const clay = {
  cream: 'fff3d8', white: 'fffdf6', butter: 'ffcf58', amber: 'f19c3d', biscuit: 'd98754',
  toast: '9d5437', cocoa: '613838', berry: 'e54658', peach: 'ff9776', blush: 'ffbbba',
  rose: 'ed709a', plum: '944a76', lilac: 'b598ef', iris: '7669c4', blue: '6395dc',
  sky: '99dcec', mint: '85dcc2', leaf: '73b761', jade: '219687', pine: '17665d',
  ink: '303758', night: '23253e', brass: 'db9742'
}

function tint(hex, amount) {
  const c = hex.match(/../g).map(x => parseInt(x, 16))
  return 'rgb(' + c.map((v,i) => Math.round(v + ((amount < 0 ? [62,20,48] : [255,254,240])[i] - v) * Math.abs(amount))).join(',') + ')'
}

export const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
export const group = (x, y, s, art, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${art}</g>`
const paint = c => c in clay || c === 'shade' || c === 'glow' ? `url(#${c})` : c
export const oval = (x,y,w,h,c,o=1,a=0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" opacity="${o}" fill="${paint(c)}" transform="rotate(${a} ${x} ${y})"/>`
export const ball = (x,y,r,c,o=1) => oval(x,y,r,r,c,o)
export const box = (x,y,w,h,r,c,o=1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" opacity="${o}" fill="${paint(c)}"/>`
export const path = (d,c,o=1) => `<path d="${d}" fill="${paint(c)}" opacity="${o}"/>`
export const line = (d,c,w,o=1) =>
  `<path d="${d}" fill="none" stroke="${paint(c)}" stroke-width="${w}" opacity="${o}"/>`
export const shine = d => line(d,'#fffdf4',6,.53)
export const shadow = (x,y,w,h) => oval(x,y,w,h,'shade')
export const heart = (x,y,s,c='berry',a=0) => group(x,y,s,
  path('M0 24C-5 24 -32 5 -30 -11Q-26 -34 0 -18Q22 -35 30 -12C34 3 6 24 0 24Z',c)
  + shine('M-21 -10q1 -6 8 -6'),a)
export const star = (x,y,s,c='butter',a=0) => group(x,y,s,
  path('M-6 -23Q0 -37 6 -23L11 -12L24 -10Q37 -8 27 3L17 12L19 25Q19 35 8 29L0 24L-12 30Q-23 34 -20 21L-18 11L-28 1Q-37 -9 -22 -11L-11 -12Z',c)
  + shine('M-4 -14l4 -8'),a)

export function svg(art, palette) {
  const colors = { ...clay, ...palette }
  const gradients = Object.entries(colors).map(([id,hex]) => `
    <radialGradient id="${id}" cx=".39" cy=".34" fx=".24" fy=".17" r=".73">
      <stop stop-color="${tint(hex,.45)}"/>
      <stop offset=".48" stop-color="#${hex}"/>
      <stop offset=".86" stop-color="${tint(hex,-.26)}"/>
      <stop offset="1" stop-color="${tint(hex,-.13)}"/>
    </radialGradient>`).join('')
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"
    viewBox="0 0 800 500" stroke-linecap="round" stroke-linejoin="round">
    <defs>${gradients}
      <radialGradient id="shade"><stop stop-color="#391625" stop-opacity=".48"/>
        <stop offset=".58" stop-color="#401e37" stop-opacity=".16"/>
        <stop offset="1" stop-color="#42162a" stop-opacity="0"/></radialGradient>
      <radialGradient id="glow"><stop stop-color="#fff9c3" stop-opacity=".9"/>
        <stop offset="1" stop-color="#fff2bf" stop-opacity="0"/></radialGradient>
      <linearGradient id="wall" x2=".26" y2="1"><stop stop-color="#${palette.top}"/>
        <stop offset="1" stop-color="#${palette.horizon}"/></linearGradient>
      <linearGradient id="floor" x2=".16" y2="1"><stop stop-color="${tint(palette.base,.26)}"/>
        <stop offset=".37" stop-color="#${palette.base}"/>
        <stop offset="1" stop-color="${tint(palette.base,-.18)}"/></linearGradient>
    </defs>${art}</svg>`)
}
