import { range, group, oval, ball, box, path, line, shine, heart, star, shadow } from './clay.mjs'

// Origen de cada objeto en el centro de su base. Orden de pintado de atrás hacia delante.
const plate = () => shadow(5,1,181,34) + oval(0,-18,157,36,'jade') +
  oval(0,-29,159,36,'white') + oval(0,-31,130,25,'cream')
const steam = () => range(2,i => group(-25+55*i,-178-i*18,1,
  line('M0 0C34 -30 -33 -42 1 -81','#fffdec',13,.72)))
const leaf = (x,y,s,a) => group(x,y,s,
  path('M0 0Q-58 -53 3 -96Q51 -46 0 0Z','leaf') + line('M0 -7Q-5 -44 2 -73','#326451',5,.45),a)
const cherry = (x,y,s) => group(x,y,s,line('M-3 -2Q-4 -33 19 -44','pine',6) +
  ball(0,0,24,'berry') + shine('M-14 -6q2 -7 9 -8'))
const beans = () => range(3,i => group(i*36,Math.sin(i*3.8)*15,1,
  oval(0,0,19,12,'toast') + line('M-13 0q7 -5 13 0t13 0','#62372e',3),i*33-23))

function coffee(c, flip) {
  return shadow(8,0,124,22) + oval(0,-12,110,20,'cream') + steam() +
    group(0,0,flip ? '-1 1' : 1,line('M60 -125C142 -144 133 -56 65 -57',c,24)) +
    path('M-81 -145L-74 -67C-65 9 62 9 74 -66L81 -145Z',c) +
    oval(0,-144,81,23,'cream') + oval(0,-142,70,16,'toast') +
    group(0,-142,'1.15 .39',heart(0,0,1,'cream')) +
    shine('M-66 -119l4 38') + heart(0,-76,.77,'cream')
}

const props = {
  coralCup: () => coffee('berry',false),
  greenCup: () => coffee('jade',true),
  beans,
  star: () => star(0,0,1,'butter'),
  heart: () => heart(0,0,1),
  leaf: () => leaf(0,0,1,0),
  blanket: () => shadow(6,1,163,29) +
    range(2,i => group(0,-i*60,1,box(-138,-71,269,72,36,i?'rose':'iris') +
      box(-125,-58,240,46,23,i?'blush':'lilac') +
      line('M-97 -35H88','#672c58',7,.45))) +
    group(11,-156,1,
      path('M-129 -95Q-121 -113 -89 -95Q0 -110 84 -92Q139 -113 121 -58Q111 -29 120 7Q137 53 88 35Q-12 51 -90 37Q-144 54 -121 4Q-106 -34 -129 -95Z','cream') +
      shine('M-88 -77Q-46 -87 -9 -82') + star(0,-29,1.2,'butter',11),-8) +
    box(8,-141,111,141,18,'mint') + range(6,i => box(14+i*18,-24,12,35,6,'jade')) +
    range(3,i => line('M22 '+(-112+i*29)+'l14 12 14 -12 14 12 14 -12 14 12 14 -12','#fcf7dd',6)),
  route: () => shadow(0,4,181,29) +
    path('M-158 -92L-61 -120L52 -93L158 -125V-29L51 6L-60 -18L-158 9Z','cream') +
    path('M-145 -83L-60 -106V-31L-145 -8Z','mint') +
    path('M-60 -106L51 -80V-8L-60 -31Z','sky') +
    path('M51 -80L145 -110V-39L51 -8Z','leaf') +
    line('M-119 -49C-55 -124 -9 -9 23 -38S48 -81 85 -69','#fff8da',13) +
    ball(-118,-49,14,'berry') + shadow(63,-56,68,16) +
    group(62,-56,1,path('M0 0C-9 -5 -85 -90 -83 -141A83 83 0 0 1 83 -141C83 -92 13 -5 0 0Z','berry') +
      ball(0,-139,42,'cream') + heart(0,-138,.82) + shine('M-64 -159q8 -30 39 -40'),-9),
  hug: () => shadow(0,0,171,25) + heart(0,-139,4.65,'berry') +
    line('M-134 -152Q-154 -71 -35 -66M134 -152Q154 -71 35 -66','cream',38) +
    group(-42,-77,1,box(-29,-22,71,53,25,'blush') + oval(12,-18,14,22,'blush',1,-42),-12) +
    group(42,-77,1,box(-42,-22,71,53,25,'blush') + oval(-12,-18,14,22,'blush',1,42),12),
  pancakes: () => plate() + range(4,i => group(i%2*8-5,-55-i*34,1,
    box(-119,-26,238,49,24,'biscuit') + oval(0,-15,120,35,'butter') + oval(0,-17,108,30,'amber'))) +
    path('M-91 -166Q-105 -196 0 -196T89 -153Q65 -146 69 -81Q56 -48 44 -81L41 -122Q27 -142 14 -119Q0 -87 -14 -121T-60 -126Q-100 -122 -91 -166Z','toast') +
    group(-16,-187,1,box(-38,-22,76,38,10,'butter') + box(-38,-25,76,26,9,'cream'),-9) + cherry(59,-183,.92),
  donut: () => shadow(0,0,152,29) + group(0,-128,1,
    `<g fill-rule="evenodd">` +
    path('M-134 0A134 129 0 1 0 134 0A134 129 0 1 0 -134 0M-40 0A40 39 0 1 1 40 0A40 39 0 1 1 -40 0','biscuit') +
    path('M-123 -7Q-129 -117 -8 -125Q116 -123 124 -10Q118 57 91 74Q48 70 36 104Q-39 139 -85 74Q-87 34 -112 40ZM-47 -6A47 45 0 1 1 47 -6A47 45 0 1 1 -47 -6','rose') +
    '</g>' + range(20,i => group(0,0,1,group(0,-81+i%3*9,1,box(-6,-14,12,28,6,['cream','butter','mint','berry'][i%4]),i*73),i*18)),14),
  slice: () => plate() + path('M-125 -154L123 -196V-64Q88 -19 -125 -40Z','biscuit') +
    range(2,i => group(0,-i*48,1,path('M-125 -82Q72 -59 123 -103V-79Q83 -41 -125 -61Z','cream'))) +
    path('M-126 -165L93 -226Q136 -208 126 -151Q111 -136 97 -118Q85 -93 69 -122Q49 -141 30 -112Q12 -88 -5 -115Q-19 -130 -90 -124Q-134 -128 -126 -165Z','blush') +
    path('M-125 -164L89 -228Q143 -208 123 -171Q56 -137 -125 -150Z','cream') +
    range(4,i => ball(83+i*9,-223+i*16,17,'white')) + cherry(22,-207,1.19),
  pot: () => shadow(0,0,165,28) + steam() +
    group(55,-156,1,box(-11,-111,22,143,11,'biscuit') + oval(0,-108,29,44,'toast') + oval(0,-110,18,29,'biscuit'),24) +
    line('M-103 -119H-155V-84H-111M108 -119H155V-84H112','ink',21) +
    box(-123,-160,246,154,63,'berry') + oval(0,-150,129,34,'cream') + oval(0,-149,115,25,'amber') +
    range(8,i => oval(-91+i*25,-150+9*Math.sin(i*5),14,8,['leaf','cream','berry'][i%3],1,i*16)) +
    line('M-109 -111Q1 -79 109 -111','#ffd28c',10) + shine('M-103 -90q0 26 13 38') + heart(0,-60,.87,'cream'),

  popcorn: () => shadow(0,0,138,25) + path('M-113 -195H113L87 -19Q0 9 -87 -19Z','cream') +
    range(5,i => group(0,0,1,path(`M${i*46-104} -195h25L${i*36-63} -16h-20Z`,'berry'))) +
    range(23,i => group((i%8-3.5)*29+Math.floor(i/8)*6,-194-Math.floor(i/8)*30-Math.sin(i*4)*12,1,
      ball(0,0,22,i%3?'cream':'butter') + ball(-12,-11,13,'cream') + ball(10,-16,13,'white'))) +
    box(-121,-202,242,22,11,'berry') + ball(0,-103,52,'butter') + star(0,-106,1.27,'cream'),
  slate: () => box(-108,-142,216,142,22,'ink') +
    [0,-18].map(a=>group(-105,-141,1,box(0,-14,216,31,7,'night') +
      range(5,i=>group(i*41,0,1,path('M6 16L25 -14H43L24 16Z','cream'))),a)).join('') + heart(0,-66,1.54),
  laptop: () => shadow(0,0,190,24) + box(-145,-235,290,205,23,'ink') +
    box(-131,-220,262,167,13,'sky') + ball(69,-174,30,'butter') +
    path('M-130 -125Q-72 -201 13 -126T130 -123V-57H-130Z','leaf') +
    path('M-129 -81Q-54 -67 12 -103T129 -98V-56H-129Z','jade') +
    group(-15,-151,.86,box(-61,-38,122,76,12,'cream') + line('M-52 -29L0 5L52 -29','#e2a463',5) + heart(0,3,.64)) +
    box(-172,-38,344,37,16,'blue') + path('M-144 -50H144L169 -23H-169Z','sky') +
    range(12,i=>box(i*22-130,-43,17,10,4,'ink')) + box(-34,-22,68,10,5,'white'),
  pawn: () => shadow(0,0,100,19) + oval(0,-23,85,27,'pine') +
    path('M-77 -32Q-36 -90 -39 -159H39Q36 -81 77 -32Q0 1 -77 -32Z','jade') +
    oval(0,-147,54,16,'butter') + ball(0,-194,62,'jade') + shine('M-40 -212q9 -22 28 -22'),
  die: () => shadow(4,2,102,18) + group(0,-91,1,
    box(-89,-81,178,167,34,'peach') + box(-89,-91,157,158,31,'cream') +
    range(5,i=>ball([-55,34,-11,-55,34][i],[-59,-59,-13,33,33][i],15,'berry')) +
    oval(78,-33,7,14,'toast') + oval(78,11,7,14,'toast'),12),
  note: () => line('M-21 -7V-68L35 -82V-21','butter',14) +
    oval(-32,-4,21,15,'butter',1,-21) + oval(24,-17,21,15,'butter',1,-21),
  shoe: () => shadow(0,2,140,19) + box(-129,-46,258,51,25,'cream') +
    path('M-124 -43V-136Q-118 -167 -88 -147Q-67 -128 -33 -153Q-5 -177 16 -126L55 -97Q133 -94 124 -43Z','berry') +
    path('M58 -96Q121 -104 125 -45H59Q40 -69 58 -96Z','cream') +
    range(3,i=>group(i*20-5,i*16-133,1,line('M-17 14L7 -11','#fff6dd',11))) +
    ball(-72,-92,34,'cream') + star(-72,-94,.82,'butter'),
  phone: () => shadow(0,0,163,27) +
    line('M-79 -181C-197 -225 -167 -91 -144 -70Q-117 -44 -106 -81T-153 -69Q-175 -10 -83 -33','plum',12) +
    path('M-131 -34L-91 -171Q-88 -190 -57 -190H61Q89 -190 96 -162L133 -36Q141 -3 101 -3H-96Q-140 -5 -131 -34Z','berry') +
    box(-132,-42,265,39,19,'berry') + ball(0,-94,75,'cream') + ball(0,-94,39,'peach') +
    heart(0,-95,.91) + range(10,i=>group(0,-94,1,ball(0,-55,11,'toast'),i*36)) +
    group(-2,-213,1,line('M-119 0C-119 -74 119 -74 119 0','berry',46) +
      box(-150,-34,73,63,21,'berry') + box(77,-34,73,63,21,'berry') +
      shine('M-85 -54Q-47 -73 5 -69'),-9),
  bubble: () => box(-57,-73,114,73,35,'white') + path('M-17 -12L-36 17L9 -7Z','#f8eadf') +
    range(3,i=>ball(i*25-25,-36,8,'iris')),
  letter: () => shadow(0,0,166,24) + path('M-143 -171L-25 -272Q-4 -293 21 -274L142 -171V-20H-143Z','toast') +
    group(1,-154,1,box(-116,-89,232,185,19,'cream') + heart(0,-43,1.24),-7) +
    box(-145,-167,290,164,19,'amber') + path('M-144 -163L0 -57L145 -164V-13H-144Z','butter') +
    path('M-143 -6L-20 -101Q0 -119 23 -99L144 -6Z','cream') + ball(0,-79,39,'berry') + heart(0,-79,.81,'blush'),
  record: () => shadow(0,1,155,26) + group(0,-136,1,ball(0,0,137,'night') +
    range(7,i=>`<circle r="${74+i*9}" fill="none" stroke="#70719b" stroke-width="3" opacity=".47"/>`) +
    path('M-116 -55Q-92 -109 -50 -119L-15 -46L-48 -17ZM114 56Q100 91 52 118L23 44L47 18Z','#fff',.21) +
    ball(0,0,67,'rose') + heart(0,2,1.55,'cream') + ball(0,0,10,'night')),
  phones: () => line('M-100 -38C-134 -249 134 -249 100 -38','iris',26) +
    line('M-102 -124Q-9 -256 101 -124','lilac',22) +
    [-1,1].map(i=>group(i*91,-47,1,box(-37,-53,74,106,33,'plum') +
      box(-28,-50,56,90,27,'blush') + star(0,-6,.68,'butter'),i*14)).join(''),
  shelter: () => shadow(0,0,138,23) + line('M2 -296V-48Q0 10 52 -22Q62 -28 60 -49','brass',16) +
    path('M-166 -159Q-139 -286 0 -289Q137 -286 166 -159Q125 -190 82 -151Q42 -183 0 -150Q-49 -185 -82 -151Q-125 -190 -166 -159Z','berry') +
    path('M-82 -151Q-76 -274 0 -289Q72 -270 82 -151Q42 -183 0 -150Q-49 -185 -82 -151Z','peach') +
    ball(0,-289,12,'butter') + shine('M-132 -204q16 -32 51 -45') + heart(-56,-61,1.79,'rose',-12),
  drop: () => path('M0 -42Q-40 0 0 9Q40 0 0 -42Z','sky') + shine('M-8 -8l2 -7'),

  washer: () => shadow(0,2,145,22) + box(-121,-286,242,286,33,'blue') +
    box(-123,-286,233,275,28,'mint') + box(-113,-277,215,61,19,'white') +
    box(-95,-259,75,24,11,'jade') + ball(70,-247,21,'berry') + ball(24,-247,9,'butter') +
    ball(-6,-115,94,'white') + ball(-6,-115,78,'ink') +
    path('M-79 -111Q-43 -141 -7 -114T68 -117A74 74 0 0 1 -79 -111Z','sky') +
    path('M-70 -82Q-33 -65 0 -86T59 -81A73 73 0 0 1 -70 -82Z','iris') +
    ball(-36,-124,14,'white',.68) + ball(-4,-153,9,'white',.68) + shine('M-63 -132q8 -27 29 -35'),
  soap: () => ball(0,0,33,'white',.76) + ball(1,1,29,'blue',.64) + shine('M-18 -7q4 -10 12 -11'),
  bag: () => shadow(0,0,139,24) + line('M-55 -159Q-58 -320 0 -318Q58 -320 55 -159','toast',17) +
    group(-64,-187,1,box(-26,-114,52,155,26,'amber') +
      range(4,i=>line('M-13 '+(i*24-86)+'l23 -10','#ffe0a2',9)),-18) +
    leaf(42,-154,1.28,37) + leaf(30,-159,1.14,14) + leaf(45,-156,1.2,61) + cherry(-9,-194,1.53) +
    path('M-106 -190H106L124 -30Q126 0 91 0H-90Q-125 0 -125 -30Z','butter') +
    box(-116,-194,232,30,14,'amber') + line('M-55 -173C-65 -46 63 -46 55 -173','toast',15) +
    heart(0,-62,1.19),
  paperStar: () => shadow(0,0,152,25) + group(0,-150,1,
    range(5,i=>group(0,0,1,path('M0 -145L45 -60L0 0L-45 -60Z','butter') +
      path('M0 -145L45 -60L0 0Z','amber') + line('M0 -132V-6','#fff7cb',3,.7),i*72)),11) +
    group(-59,-32,1,box(-83,-27,166,61,6,'mint') + path('M-81 -26L-4 26L80 -26Z','sky'),-9),
  pencil: () => box(-15,-205,30,179,7,'butter') + box(-15,-208,30,28,8,'rose') +
    box(-16,-183,32,15,4,'ink') + path('M-15 -30L0 3L15 -30Z','cream') + path('M-6 -9L0 4L6 -9Z','ink'),
  tidy: () => shadow(0,0,173,29) +
    group(-91,-98,1,box(-31,-150,62,197,11,'jade') + box(-31,-127,62,11,3,'cream'),-15) +
    group(-34,-106,1,box(-29,-185,58,216,8,'berry') + star(0,-145,.57,'butter'),-4) +
    group(94,-117,1,box(-17,-147,34,191,17,'toast') + range(6,i=>box(i*12-35,-155,8,67,3,'butter')),13) +
    ball(39,-184,60,'lilac') + range(4,i=>line(`M${4+i*15} -226q-39 41 0 83`,'#775dbc',6,.61)) +
    box(-143,-180,286,180,26,'amber') + box(-151,-184,302,46,15,'butter') +
    box(-50,-114,100,32,15,'toast') + heart(0,-44,.86,'cream'),
  camera: () => shadow(0,0,170,27) + box(-102,-252,61,41,13,'berry') +
    box(19,-265,102,57,14,'ink') + box(29,-256,82,36,10,'cream') +
    box(-150,-226,300,221,39,'jade') + box(-152,-231,294,210,38,'mint') +
    box(-152,-161,294,100,11,'pine') + box(-119,-208,63,33,8,'ink') +
    ball(104,-190,18,'berry') + ball(0,-114,98,'cream') + ball(0,-114,83,'ink') +
    ball(0,-114,63,'iris') + ball(0,-114,48,'night') + ball(-17,-132,15,'white',.89) +
    ball(22,-104,8,'sky',.8) + shine('M-133 -189q0 -19 13 -21'),
  photo: () => box(-79,-186,158,186,10,'white') + box(-66,-171,132,127,6,'sky') +
    ball(27,-136,21,'butter') + path('M-66 -96Q-22 -149 66 -82V-44H-66Z','mint') +
    path('M-66 -65Q-4 -66 66 -104V-44H-66Z','jade') + heart(0,-21,.48),
  sprout: () => shadow(0,0,124,22) +
    path('M-94 -117H94L72 -21Q68 11 -65 -6Q-80 -9 -94 -117Z','biscuit') +
    box(-111,-147,222,53,24,'peach') + oval(0,-139,108,23,'peach') + oval(0,-137,89,17,'cocoa') +
    line('M0 -138Q-22 -205 12 -264','pine',14) + leaf(-6,-199,1.37,-55) + leaf(-1,-225,1.42,49) +
    leaf(-5,-165,.92,71) + heart(0,-57,.91,'cream'),
  can: () => line('M-43 -120C-145 -176 -155 -7 -49 -29','jade',22) +
    path('M38 -60L131 -133L146 -112L40 -7Z','jade') + oval(140,-122,14,35,'mint',1,-39) +
    box(-72,-150,144,150,37,'jade') + oval(0,-139,66,16,'pine') + star(0,-71,.94,'butter'),
  choice: () => shadow(0,1,118,23) + box(-22,-297,44,293,18,'toast') +
    range(3,i=>group(0,-246+i*83,i===1?'-1 1':1,
      path('M-117 -36H90Q96 -36 104 -28L137 -4Q144 1 137 7L101 34H-117Q-135 34 -135 16V-21Q-135 -36 -117 -36Z',['berry','jade','iris'][i]) +
      [heart(0,0,.93,'cream'), group(0,0,.73,box(-38,-27,63,54,15,'cream') + line('M20 -18Q66 -22 47 9L24 13','cream',9)),star(0,-4,.9,'butter')][i],i===1?-4:3)),
  calendar: () => shadow(4,1,173,24) + box(-143,-244,286,239,28,'berry') +
    box(-144,-185,288,178,21,'cream') + box(-144,-203,288,37,5,'berry') +
    range(4,i=>group(i*67-100,-239,1,ball(0,17,13,'plum') + box(-8,-28,16,50,8,'ink'))) +
    range(15,i=>group(i%5*49-98,Math.floor(i/5)*46-133,1,
      i===8?heart(0,0,.81):box(-14,-14,28,28,9,i%5===4?'blush':'#e2c198'))),
}

export function objects(items) {
  return items.map(([name,x,y,scale=1,angle=0]) => {
    if (!Object.hasOwn(props,name) || ![x,y,scale,angle].every(Number.isFinite) || scale<=0)
      throw new Error('Objeto inválido: '+name)
    return group(x,y,scale,props[name](),angle)
  }).join('')
}
