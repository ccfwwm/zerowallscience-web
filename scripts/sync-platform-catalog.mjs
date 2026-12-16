import { mkdir, readFile, readdir, rename, writeFile, stat } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import sharp from 'sharp'
import {root, digest, fileName, request, localFile, remoteFile, safeId, parallel, limit} from './catalog-assets.mjs'
import {staticReport} from './catalog-report.mjs'

const backend = resolve(process.env.R_PLATFORM_ROOT || join(root,'../raiagentai'))
const data = join(root,'src/data')
const output = join(data,'platform-catalog.json')
const assets = join(root,'public/figureya')
const previous = await readFile(output,'utf8').then(JSON.parse).catch(()=>null)
const prior = new Map(previous?.modules?.map(m=>[m.module_id,m]))
const strings = value => Array.isArray(value) ? value.filter(v=>typeof v==='string').slice(0,250) : []
const encode = obj => JSON.stringify(obj,null,2)+'\n'
async function commit(file,obj) {
  await writeFile(file+'.tmp',encode(obj))
  await rename(file+'.tmp',file)
}
const capabilities = join(backend,'gateway/src/capabilities.ts')
if (existsSync(capabilities)) {
  const text = await readFile(capabilities,'utf8')
  const list = [...text.matchAll(/\{\s*id: '(\w+)', title: '([^']+)', summary: '([^']+)',\s+description: '([^']+)'/g)]
    .map(([,id,title,summary,description])=>({id,title,summary,description}))
  if (list.length < 9 || list.length !== (text.match(/\{\s*id: '/g)??[]).length) throw Error('Check the gateway capability schema')
  await commit(join(data,'gateway-capabilities.json'),list)
}
async function local() {
  const registry = process.env.R_PLATFORM_FIGUREYA_REGISTRY || [join(backend,'registry/modules.json'),join(backend,'figureya/registry/modules.json'),'/opt/rdatalinux-figureya/registry/modules.json'].find(existsSync)
  if (!registry) return
  const dir = process.env.R_PLATFORM_FIGUREYA_SOURCE_ROOT || resolve(registry,'../../current')
  if (!existsSync(dir)) throw Error('Missing FigureYa source directory')
  const {modules} = JSON.parse(await readFile(registry,'utf8'))
  validateIds(modules)
  const rows = []
  for (const record of modules) {
    const id=record.module_id
    const files=(await readdir(join(dir,id),{withFileTypes:true})).filter(f=>f.isFile()).map(f=>f.name)
    const preview = (preferred, pattern) => {
      const name=preferred.find(n=>files.includes(n)) ?? files.find(n=>pattern.test(n))
      return name?'/showcase/assets/'+encodeURIComponent(id)+'/'+encodeURIComponent(name):null
    }
    const old=prior.get(id)
    rows.push({...old,...record,summary:record.description_zh || record.summary || old?.summary,
      category:record.category || old?.category || record.plot_family, available:true,
      preview_image:preview(['example.png','example.jpg','example.jpeg'],/\.(png|jpe?g|webp)$/i),
      preview_html:preview([id+'.html','index.html'],/\.html?$/i)})
  }
  return {modules:rows, source:'local-registry', dir}
}
function validateIds(rows) {
  if(!Array.isArray(rows) || !rows.length || rows.some(m=>!safeId(m?.module_id)) ||
     new Set(rows.map(m=>m.module_id.toLowerCase())).size!==rows.length) throw Error('Invalid, duplicate or missing module IDs')
}
async function api() {
  const endpoint=new URL(process.env.R_PLATFORM_SHOWCASE_URL || 'https://rmcp.chengxunkeji.cn/showcase/api/modules?limit=500')
  if(!['http:','https:'].includes(endpoint.protocol) || endpoint.username || endpoint.password) throw Error('Invalid Showcase URL')
  const {modules,total}=JSON.parse(await request(endpoint,8*1024*1024))
  if(total!=null && total!==modules.length) throw Error('Incomplete catalog')
  return {modules,source:endpoint.origin+endpoint.pathname,origin:endpoint.origin}
}
function normalize(row) {
  const m={module_id:row.module_id,available:row.available===true}
  for(const key of ['title','summary','category','category_label','validation_status','detail','input_guide','output_guide','prompt','accent']) m[key]=String(row[key]||'')
  for(const key of ['inputs','outputs','packages','research_questions','workflow','notes']) m[key]=strings(row[key])
  m.category ||= 'other'
  m.category_label ||= m.category
  m.title ||= m.module_id
  m.detail ||= m.summary
  m.validation_status ||= 'unknown'
  m.preview_image=null
  m.preview_html=null
  return m
}
async function save(bytes,ext) {
  if(!bytes.length || bytes.length>limit) throw Error('Invalid preview size')
  const hash=digest(bytes)
  const name=hash+'.'+ext
  const path=join(assets,name)
  const existing=await readFile(path).catch(()=>null)
  if(!existing || digest(existing)!==hash) {
    const tmp=path+'.'+randomUUID()+'.tmp'
    await writeFile(tmp,bytes)
    await rename(tmp,path)
  }
  return '/figureya/'+name
}
async function verify(snap) {
  if(snap?.snapshotVersion!=='2' || !snap.syncedAt || !snap.source) throw Error('No valid static snapshot')
  validateIds(snap.modules)
  await parallel(snap.modules, async m=>{
    for(const [key,ext] of [['preview_html','html'],['preview_image','webp']]) {
      const url=m[key]
      if(url===null) continue
      if(!/^\/figureya\/[a-f0-9]{64}\.(webp|html)$/.test(url) || !url.endsWith('.'+ext)) throw Error('Invalid snapshot path')
      const path=join(root,'public',url)
      if((await stat(path)).size>limit || digest(await readFile(path))!==url.slice(10,74)) throw Error('Snapshot digest mismatch')
    }
  })
}
async function build({modules:rows,source,dir,origin}) {
  validateIds(rows)
  const modules=rows.map(normalize)
  const byId=new Map(rows.map(r=>[r.module_id,r]))
  await mkdir(assets,{recursive:true})
  await parallel(modules,async m=>{
    const id=m.module_id, row=byId.get(id)
    const load=async (path,html)=>{
      const name=fileName(path,id,html)
      return dir?localFile(dir,id,name):remoteFile(origin,path)
    }
    let extracted
    if(row.preview_html) {
      const {firstImage,html}=staticReport(await load(row.preview_html,true))
      extracted=firstImage
      m.preview_html=await save(html,'html')
    }
    if(row.preview_image) {
      let image
      try { image=await load(row.preview_image,false) }
      catch(err) {
        if(err.message!=='Bad response 404' || !extracted) throw err
        image=extracted
        m.image_source='report'
      }
      const input=sharp(image,{limitInputPixels:80000000})
      if(!['png','jpeg','webp'].includes((await input.metadata()).format)) throw Error('Unsupported image')
      m.preview_image=await save(await input.resize(1600,1600,{fit:'inside',withoutEnlargement:true}).webp({quality:93}).toBuffer(),'webp')
    }
  })
  const snap={snapshotVersion:'2',source,syncedAt:new Date().toISOString(),modules}
  await verify(snap)
  if(previous?.source!==source || JSON.stringify(previous?.modules)!==JSON.stringify(modules)) await commit(output,snap)
  console.log(source, modules.length,'modules,',modules.filter(m=>m.preview_image).length,'images,',modules.filter(m=>m.preview_html).length,'reports')
}
let updated=false
for(const getSource of [local,api]) {
  try {
    const source=await getSource()
    if(!source) continue
    await build(source)
    updated=true
    break
  } catch(err) { console.warn('FigureYa '+getSource.name+': '+err.message) }
}
if(!updated) {
  await verify(previous)
  console.warn('Using verified snapshot from '+previous.syncedAt)
}
