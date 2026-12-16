import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileName,safeId} from '../catalog-assets.mjs'
import {staticReport} from '../catalog-report.mjs'

test('catalog identifiers and file paths are constrained to the same module',()=>{
  assert(safeId('FigureYa2ggtree+pheatmap+msa'))
  for (const id of ['FigureYa','FigureYa../etc','FigureYa/a','FigureYa%5c']) assert(!safeId(id))
  const prefix='/showcase/assets/FigureYa1/'
  assert.equal(fileName(prefix+'explain%20picture.png','FigureYa1',false),'explain picture.png')
  for (const path of ['../a.png','file.svg','%2e%2e%2Fa.png','a%5cb.png','a.png?x','a.png%00.jpg','evil.html']) {
    assert.throws(()=>fileName(prefix+path,'FigureYa1',false))
  }
  assert.throws(()=>fileName(prefix+'a.jpg','FigureYa2',false))
})
test('static reports retain text and tables and strip executable and remote content',()=>{
  const report=staticReport(Buffer.from('<p onclick="test()">Example</p><script>alert(1)</script><table><tr><td>sample</td></tr></table><iframe src="/"></iframe><img src="https://example.org/test.png"><meta http-equiv="refresh" content="0">')).html.toString()
  assert.match(report,/<p>Example<\/p>/)
  assert.match(report,/<td>sample<\/td>/)
  assert.doesNotMatch(report,/onclick|<script|<iframe|https:|refresh/)
})
test('bilingual public content stays focused on research',async()=>{
  const files=['content/site.ts','components/ResearchPage.astro','components/CellGemma.astro','components/Nav.astro']
  for(const file of files){
    const source=await readFile(new URL('../../src/'+file,import.meta.url),'utf8')
    assert.doesNotMatch(source,/\bpptx?\b|视频创作|音乐创作|宣传片|\.mp4|billing|账单|费用|价格/i)
  }
})
