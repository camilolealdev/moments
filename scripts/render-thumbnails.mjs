import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import sharp from 'sharp'
import { svg } from '../assets/experiences/clay.mjs'
import { background } from '../assets/experiences/sets.mjs'
import { objects } from '../assets/experiences/props.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const characters = join(root, 'assets/characters')
const output = join(root, 'public/images/experiences')
const readJson = async file => JSON.parse(await readFile(join(root,file), 'utf8'))
const scenes = await readJson('assets/experiences/scenes.json')
const cast = (await readJson('assets/characters/manifest.json')).characters
const masters = new Map()

async function master(id) {
  if (masters.has(id)) return masters.get(id)
  const file = join(characters,id,'webp/master.webp')
  const data = await readFile(file).catch(error => {
    if (error.code === 'ENOENT') return null
    throw error
  })
  if (data) {
    const {format,width,height,hasAlpha,pages} = await sharp(data).metadata()
    if (format !== 'webp' || width !== height || !hasAlpha || pages > 1)
      throw new Error(`${file}: se esperaba WebP estático cuadrado con transparencia`)
  }
  masters.set(id,data)
  return data
}

async function figure({id,pose,size}) {
  const webp = await master(id)
  const source = webp ?? await readFile(join(characters,id,pose+'.svg'))
  const {data,info} = await sharp(source,webp ? {} : {density:432})
    .resize(1024,1024,{fit:'inside',withoutEnlargement:true})
    .toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true})

  // Ajustar a la silueta visible aunque los márgenes de los siete originales varíen.
  let left=info.width, top=info.height, right=-1, bottom=-1, transparent=false
  for (let y=0; y<info.height; y++) {
    for (let x=0; x<info.width; x++) {
      const alpha = data[(y*info.width+x)*4+3]
      if (alpha<8) transparent = true
      if (alpha<12) continue
      left=Math.min(left,x)
      top=Math.min(top,y)
      right=Math.max(right,x)
      bottom=Math.max(bottom,y)
    }
  }
  if (!transparent || right<left) throw new Error(id+': figura vacía o fondo opaco')
  const image = await sharp(data,{raw:info})
    .extract({left,top,width:right-left+1,height:bottom-top+1})
    .resize(size*2,size*2,{fit:'inside'}).png().toBuffer({resolveWithObject:true})
  return { ...image, source: webp ? 'master.webp' : pose+'.svg (temporal)' }
}

async function render(scene) {
  const {id,actor:[x,y,size,pose],palette:[top,horizon,base],set,props} = scene
  const matches = cast.filter(c => c.suggestedModules.includes(id))
  const character = matches[0]
  if (matches.length !== 1 || character.designApproval !== 'approved' ||
      !/^[a-z]+$/.test(character.id) || !/^(idle|happy|curious|deliver)$/.test(pose) ||
      !character.poses.includes(character.id+'/'+pose+'.svg'))
    throw new Error(id+': revisar reparto, aprobación y pose en manifest.json')
  if (![top,horizon,base].every(hex => /^[a-f\d]{6}$/i.test(hex)) ||
      ![x,y,size].every(Number.isInteger) || size<1 || size>500 || !props.length)
    throw new Error(id+': revisar paleta, escala, posición y objetos')
  const actor = await figure({id:character.id,pose,size})
  const left = Math.round(x*2-actor.info.width/2)
  const offset = y*2-actor.info.height
  if (left<0 || offset<0 || left+actor.info.width>1600 || y>500)
    throw new Error(id+': el personaje sale del encuadre')

  const colors = {top,horizon,base}
  const stage = background(set,x,y,actor.info.width/2)
  const {data,info} = await sharp(svg(stage,colors)).composite([
    {input:actor.data,left,top:offset},
    {input:svg(objects(props),colors),left:0,top:0}
  ]).removeAlpha().raw().toBuffer({resolveWithObject:true})

  // Grano mate determinista sobre las tres capas, antes de reducir a tamaño final.
  let seed = 31
  for (let i=0; i<data.length; i+=info.channels) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    const grain = (seed >>> 28)-7
    for (let c=0; c<3; c++) data[i+c]=Math.min(255,Math.max(0,data[i+c]+grain))
  }
  const result = await sharp(data,{raw:info}).resize(800,500).removeAlpha()
    .webp({quality:91,effort:5}).toBuffer()
  console.log(`${id} · ${character.id}/${actor.source}`)
  return result
}

const ids = Array.from({length:24},(_,i)=>'M'+String(i+1).padStart(2,'0'))
if (scenes.length !== ids.length || scenes.some((scene,i)=>scene.id !== ids[i]))
  throw new Error('El inventario debe contener M01–M24 una vez cada uno y en orden')

// Validar y componer toda la serie antes de reemplazar las miniaturas.
const images = []
for (const scene of scenes) images.push(await render(scene))
await mkdir(output,{recursive:true})
for (const [index,id] of ids.entries()) await writeFile(join(output,id+'.webp'),images[index])
console.log(`${images.length} miniaturas · ${masters.size - [...masters.values()].filter(Boolean).length} personajes con respaldo SVG · ${output}`)
