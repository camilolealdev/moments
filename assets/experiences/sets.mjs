import { range, group, oval, ball, box, path, line, star, shadow } from './clay.mjs'

const cloud = (x,y,s) => group(x,y,s,
  box(-88,-13,176,40,20,'cream') + ball(-31,-9,33,'cream') + ball(18,-19,48,'cream'))

function valley() {
  const tree = (x,y,s) => group(x,y,s,
    box(-9,-67,18,74,9,'toast') + oval(0,-110,42,89,'pine') +
    oval(-16,-89,32,60,'jade') + line('M0 -38v-86m0 53 -22 -23m22 5 19 -21','#194f49',6,.48))
  return ball(401,127,145,'glow') + ball(401,127,62,'butter') +
    cloud(100,100,.81) + cloud(663,126,1.2) +
    path('M-40 224Q93 144 283 237T838 173V400H-40Z','mint') +
    path('M-40 245Q140 347 420 256T841 269V400H-40Z','jade') +
    tree(766,346,1.21) + tree(707,339,.65) + tree(23,341,.93) + tree(91,331,.6)
}

function garland() {
  return line('M-16 4Q200 95 400 12Q600 95 816 4','#562838',4,.54) +
    range(12,i => {
      const x = 32+i*67
      const y = 14+41*(1-((x%400-200)/200)**2)
      return group(x,y,1,box(-5,-1,10,16,3,'brass') + ball(0,19,37,'glow')
        + oval(0,18,9,13,['cream','butter','peach'][i%3]),(x%400-200)*.14)
    })
}

function windowArch() {
  return box(205,12,390,399,194,'cream') + box(223,29,354,369,177,'sky')
    + ball(337,134,49,'glow') + cloud(457,173,.82) + cloud(308,227,.67)
    + box(390,25,20,329,10,'cream') + box(220,186,360,19,9,'cream')
    + range(2,i => group(i*800,0,i ? '-1 1' : 1,
      path('M0 0H233Q203 128 62 200Q109 278 95 381H0Z','peach') +
      path('M0 0H154Q146 94 44 193Q91 313 52 376H0Z','berry') + box(-6,187,87,22,11,'butter')))
}

function night() {
  return range(36,i => {
    const x = (i*149 + 34)%800, y = (i*73+34)%294
    return i%5 ? ball(x,y,2+i%3,'#fffbd7',.75) : star(x,y,.38,'butter',i*14)
  }) + path('M-8 293Q118 218 265 275T544 278T814 233V410H-8Z','iris')
    + cloud(14,260,.9) + cloud(770,286,1.15)
}

const sets = {
  valley,
  park: () => valley() + path('M346 340Q504 308 401 283Q329 255 458 228Q385 255 443 272Q569 311 492 340Z','cream'),
  night,
  theatre: () => path('M303 0H488L745 359H73Z','#ffedc6',.17) +
    range(2,i => group(i*800,0,i ? '-1 1' : 1,
      range(4,j => group(0,0,1-j*.21,
        path('M-18 -10H232C227 57 132 141 59 195Q127 312 131 563H-18Z',j%2?'plum':'berry'))))
    ) + garland(),
  window: windowArch,
  tiles: () => range(5,j => range(10,i => box(i*92-45,j*91-45,87,86,18,'#fffbec',.21))) + garland(),
  studio: () => range(9,i => box(i*99-45,-20,79,401,38,'#fff5d0',.1)) + garland(),
  disco: () => range(10,i => group(400,-67,1,path('M-32 0L-118 643H118L32 0Z','#fff5cc',.12),i*32)) +
    line('M400 0v60','cream',5) + ball(400,86,88,'glow') + ball(400,86,47,'lilac') +
    range(5,i => range(5,j => (i-2)**2+(j-2)**2 < 7 ? box(360+i*16,46+j*16,13,13,3,(i+j)%2?'sky':'white',.78) : '')),
  cloud: () => night() + cloud(148,109,1.05) + cloud(697,75,.72),
  dawn: () => ball(403,219,258,'glow') + ball(403,221,136,'butter') +
    cloud(50,153,1.16) + cloud(620,161,.8) + cloud(770,178,.91),
  confetti: () => range(52,i => group((i*147+43)%800,(i*53+27)%325,1,
    box(-5,-11,10,22,5,['butter','cream','berry','mint','sky'][i%5],.79),i*64))
}

export function background(set, x, y, width) {
  if (!Object.hasOwn(sets,set)) throw new Error('Fondo desconocido: '+set)
  return box(0,0,800,500,0,'url(#wall)') + sets[set]() +
    path('M-5 338Q390 301 805 338V510H-5Z','url(#floor)') +
    line('M-5 338Q390 301 805 338','#fff8dd',5,.38) +
    range(13,i => oval((i*137+14)%800,357+i*83%142,5+i%4,3,'#fff8de',.43)) +
    shadow(x+11,y-4,width*.59,35) + shadow(x,y-5,width*.36,15)
}
