import { parse } from 'parse5'

// Rebuild static reports from inert text, structural tags and inline raster images only.
const tags = new Set('p div span section header main h1 h2 h3 h4 h5 h6 ul ol li strong b em small i table caption thead tbody tr td th pre code blockquote figure figcaption sub sup'.split(' '))
const skip = new Set(['script','style','template','head','iframe','object','noscript','form','svg','math'])
const header = `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FigureYa · HTML</title>
<style>body{font:15px/1.7 system-ui,sans-serif;margin:5%;color:#152332;background:white;overflow-wrap:anywhere}pre,table{display:block;overflow:auto;padding:1em;background:#f3f7fb;border-radius:6px}img{max-width:100%;height:auto}td,th{padding:.35em}</style>`
export function staticReport(bytes) {
  let firstImage
  function render(node) {
    const tag = node.tagName
    if (node.nodeName === '#text') return node.value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    if (skip.has(tag)) return ''
    if (tag === 'br' || tag === 'hr') return '<'+tag+'>'
    if (tag === 'img') {
      const src = node.attrs.find(a=>a.name==='src')?.value.replace(/\s/g,'')
      if (!src || !/^data:image\/(?:png|jpeg|webp|gif);base64,[a-zA-Z0-9+/]+=*$/i.test(src)) return ''
      firstImage ??= Buffer.from(src.split(',')[1],'base64')
      return '<img alt="FigureYa" src="'+src+'">'
    }
    const body = (node.childNodes ?? []).map(render).join('')
    return tags.has(tag) ? '<'+tag+'>'+body+'</'+tag+'>' : body
  }
  const content = render(parse(bytes.toString('utf8'))).trim()
  if (!content) throw Error('Empty report')
  return {html:Buffer.from(header+content),firstImage}
}
