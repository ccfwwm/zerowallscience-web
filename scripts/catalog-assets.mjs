import { createHash } from 'node:crypto'
import { readFile, mkdir, rename, writeFile, stat, realpath } from 'node:fs/promises'
import { resolve, extname, relative, isAbsolute } from 'node:path'

export const root = resolve(import.meta.dirname, '..')
export const digest = data => createHash('sha256').update(data).digest('hex')
export const safeId = id => typeof id === 'string' && /^FigureYa[A-Za-z0-9_+-]{1,150}$/.test(id)
export const limit = 20 * 1024 * 1024
export async function request(url, max = limit) {
  const response = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(45000)})
  if (!response.ok || Number(response.headers.get('content-length')) > max) throw Error('Bad response ' + response.status)
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    if ((size += chunk.length) > max) throw Error('Asset too large')
    chunks.push(chunk)
  }
  if (!size) throw Error('Empty response')
  return Buffer.concat(chunks)
}
export function fileName(path, id, html) {
  if (!safeId(id) || !path?.startsWith('/showcase/assets/')) throw Error('Invalid asset')
  const [owner, name, ...tail] = path.slice('/showcase/assets/'.length).split('/').map(decodeURIComponent)
  if (owner !== id || tail.length || !/^[\w+ -][\w.+ -]{0,190}$/.test(name) || name.includes('..') ||
      !(html ? /\.html?$/i : /\.(png|jpe?g|webp)$/i).test(name)) throw Error('Invalid preview for ' + id)
  return name
}
export async function localFile(parent, id, name) {
  const dir = await realpath(parent)
  const file = await realpath(resolve(dir,id,name))
  const path = relative(dir,file)
  const info = await stat(file)
  if (isAbsolute(path) || path.split(/[\\/]/)[0] !== id || !info.isFile() || !info.size || info.size > limit) throw Error('Invalid local asset')
  return readFile(file)
}
export async function remoteFile(origin, path) {
  const cache = resolve(root, 'artifacts/figureya',digest(origin + path) + extname(path))
  const old = await stat(cache).catch(()=>null)
  if (old && old.size <= limit && Date.now() - old.mtimeMs < 86400000 && !process.env.FIGUREYA_REFRESH) return readFile(cache)
  for(let i=0; i<3; i++) {
    try {
      const bytes = await request(origin + path)
      await mkdir(resolve(root,'artifacts/figureya'),{recursive:true})
      await writeFile(cache + '.tmp',bytes)
      await rename(cache + '.tmp',cache)
      return bytes
    } catch(error) {
      if(i===2) throw error
      await new Promise(done=>setTimeout(done,1200 * (i+1)))
    }
  }
}
export async function parallel(list, fn) {
  let i=0
  const errors=[]
  await Promise.all(Array.from({length:6}, async () => {
    // A partial refresh cannot replace a snapshot. Finish in-flight requests only.
    while (!errors.length && i < list.length) {
      const item = list[i++]
      try { await fn(item) } catch (err) { errors.push([item.module_id,err.message]) }
    }
  }))
  if (errors.length) throw Error(JSON.stringify(errors.slice(0,10)) + ' (' + errors.length + ' modules failed)')
}
