import {createRequire} from 'node:module'
import {mkdir, writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/ccf/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const base=process.env.SITE_PREVIEW_URL || 'http://127.0.0.1:4323'
const out=resolve(process.env.BROWSER_OUTPUT_DIR||'artifacts/verification')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[],layouts=[]
try {
  for(const lang of ['zh','en']) for(const width of [1440,390,768,1280,320]){
    const home=lang==='zh'?'/':'/en/'
    const reduced=width===768
    const page=await browser.newPage({viewport:{width,height:width<660?844:920},reducedMotion:reduced?'reduce':'no-preference',permissions:['clipboard-read','clipboard-write']})
    page.setDefaultTimeout(6500)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.url())})
    page.on('request',r=>{if(/showcase\/(api|assets)|science\.mp4/.test(r.url())) errors.push(r.url())})
    const visit=async (route,name)=>{
      assert.equal((await page.goto(base+home+route,{waitUntil:'domcontentloaded'})).status(),200)
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForTimeout(1150)
      const html=await page.locator('body').innerText()
      assert.doesNotMatch(html,/pptx?|视频创作|音乐创作|video creation|music creation/i)
      assert.equal(await page.locator('h1').count(),1)
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      layouts.push({lang,width,name,overflow})
      if(overflow>0)errors.push([lang,width,name,overflow])
      if([1440,390,768].includes(width)) await page.screenshot({path:join(out,lang+'-'+name+'-'+width+'.png')})
    }
    await visit('','home')
    assert.equal(await page.locator('.tool-gallery article').count(),3)
    assert.equal(await page.locator('footer [data-source]').getAttribute('href'),'https://github.com/ccfwwm/zerowallscience')
    assert.equal(await page.locator('[data-flow] .legend').count(),33)
    assert.match(await page.locator('#hero h1').innerText(),/ZeroWall Science/)
    const pause=page.locator('[data-motion-toggle]')
    assert.equal(await pause.isVisible(), !reduced)
    if(width===1440){
      assert.equal(await page.locator('[data-watch] svg').count(),1)
      assert.equal(await page.locator('[data-teaser] canvas').count(),1)
      assert.equal(await page.locator('nav [data-motion-toggle],nav [data-watch]').count(),0)
      await pause.click()
      assert.equal(await pause.getAttribute('aria-pressed'),'true')
      assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0)
      await pause.click()
    }
    if(reduced) assert.equal(await page.locator('[data-teaser]').getAttribute('src'),null)
    await page.locator('[data-task=data]').click()
    assert.match(await page.locator('#data').innerText(),/OmicVerse/)
    assert.equal(await page.locator('[data-task]').count(),6)
    assert.match(await page.locator('#data [data-flow]').innerText(),/Python · SSH/)
    await page.locator('[data-task=data]').focus()
    await page.keyboard.press('End')
    assert(await page.locator('#writing').isVisible())
    assert.match(await page.locator('#workflow [data-zoom]').getAttribute('href'),/image-generation-/)
    await page.keyboard.press('Home')
    assert(await page.locator('#project').isVisible())
    assert.match(await page.locator('#workflow [data-zoom]').getAttribute('href'),/sidebars-/)
    await page.keyboard.press('ArrowRight')
    assert(await page.locator('#literature').isVisible())
    if([1440,390,768].includes(width)){
      for(const key of ['research','platform','capabilities','download']) {
        await page.locator('#'+key).evaluate(el=>el.scrollIntoView())
        await page.waitForTimeout(550)
        await page.screenshot({path:join(out,lang+'-'+key+'-section-'+width+'.png')})
      }
      assert.equal(await page.locator('.tool-gallery a[href*="#cap-"]').count(),6)
      assert(await page.locator('.tool-gallery canvas').evaluateAll(nodes=>nodes.length===3 && nodes.every(c=>c.width>0 && c.height>0)))
    }
    assert.equal(await page.locator('[data-platform]').count(),4)
    const recommended=page.locator('[data-download-card][aria-current="true"]')
    if(!await recommended.count()){
      assert.equal(await page.locator('[data-download-primary]').getAttribute('aria-disabled'),'true')
      await page.locator('[data-platform-choice="win-x64"]').click()
    }
    const detected=await recommended.getAttribute('data-platform')
    assert.match(detected||'',/^(win-x64|mac-arm64|mac-x64|linux-x64)$/)
    await page.locator('[data-platform-choice="linux-x64"]').click()
    assert.equal(await page.locator('[data-download-card][aria-current="true"]').getAttribute('data-platform'),'linux-x64')
    assert.match(await page.locator('[data-download-primary]').getAttribute('href')||'',/linux-x64\.AppImage$/)
    await page.locator(`[data-platform-choice="${detected}"]`).click()
    if(width<960){
      await page.locator('.menu-toggle').click()
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false')
    }
    const tabs=page.locator('[data-cellgemma-tab]')
    await tabs.first().click()
    await page.keyboard.press('End')
    assert.equal(await tabs.last().getAttribute('aria-selected'),'true')
    await page.keyboard.press('ArrowRight')
    assert.equal(await tabs.first().getAttribute('aria-selected'),'true')
    await tabs.nth(2).click()
    assert.match(await page.locator('.cg-visual').innerText(),/远程计算|Remote job/)
    assert.equal(await page.locator('#cg-step-2').getAttribute('aria-hidden'),'false')
    if(width===1440||width===390){
      await page.locator('#cellgemma').scrollIntoViewIfNeeded()
      await page.waitForTimeout(500)
      await page.screenshot({path:join(out,lang+'-cell-'+width+'.png')})
    }
    if(reduced) assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.effect?.getTiming().iterations===Infinity).length),0)
    const checkDialog=async link=>{
      await link.click()
      const dialog=page.locator('dialog.viewer')
      await dialog.waitFor({state:'visible'})
      assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).overflow),'hidden')
      if(await dialog.locator('iframe').count()){
        assert.equal(await dialog.locator('iframe').getAttribute('sandbox'),'')
        await page.frameLocator('dialog iframe').locator('body').waitFor()
      } else {
        await dialog.locator('img').evaluate(img=>img.decode())
        if(await dialog.locator('[data-native-toggle]').isVisible()){
          await dialog.locator('[data-native-toggle]').click()
          assert(await dialog.locator('img').evaluate(img=>img.offsetWidth===img.naturalWidth))
        }
      }
      await page.keyboard.press('Escape')
      await dialog.waitFor({state:'hidden'})
      assert(await link.evaluate(a=>a===document.activeElement))
    }
    await checkDialog(page.locator('[data-module-detail]').first())
    await page.locator('[data-contact]').click()
    await page.locator('#community[open] img').evaluate(i=>i.decode())
    assert(await page.locator('#community [download]').isVisible())
    await page.keyboard.press('Escape')
    await page.locator('#community').waitFor({state:'hidden'})
    await checkDialog(page.locator('#workflow [data-zoom]'))
    await visit('platform/','platform')
    assert.equal(await page.locator('.capabilities article').count(),10)
    const layersCanvas=page.locator('.architecture-map canvas[data-scene=data]')
    await layersCanvas.scrollIntoViewIfNeeded()
    await page.waitForFunction(()=>document.querySelector('.architecture-map canvas').toDataURL().length>8000)
    const firstFrame=await layersCanvas.evaluate(c=>c.toDataURL())
    await page.waitForTimeout(230)
    assert.equal(await layersCanvas.evaluate(c=>c.toDataURL())===firstFrame, reduced)
    assert(await page.locator('.layers li').evaluateAll(layers=>new Set(layers.map(layer=>layer.getBoundingClientRect().y)).size===4))
    assert.doesNotMatch(await page.locator('#cellgemma').innerText(),/费用|账单|成本|价格|billing|price|charge/i)
    await visit('showcase/','showcase')
    const search=page.locator('[data-search]'), cards=page.locator('[data-module-detail]:visible')
    assert.equal(await cards.count(),12)
    await page.locator('[data-next]').click()
    assert.match(page.url(),/page=2/)
    await page.locator('[data-prev]').click()
    await page.locator('[data-category]').selectOption('dimension')
    await search.fill('no-figureya-module')
    assert.equal(await cards.count(),0)
    await page.locator('[data-reset]').click()
    await search.fill('FigureYa101PCA')
    assert.equal(await cards.count(),1)
    await cards.first().click()
    await page.waitForURL('**/FigureYa101PCA/')
    await page.locator('[data-next-module]').click()
    await page.locator('[data-directory]').click()
    await page.waitForURL(/showcase\/\?q=FigureYa101PCA#case-FigureYa101PCA$/)
    assert.equal(await search.inputValue(),'FigureYa101PCA')
    assert.equal(await cards.count(),1)
    await visit('showcase/FigureYa101PCA/','detail')
    await checkDialog(page.locator('[data-zoom-kind="report"]'))
    await page.locator('[data-copy]').click()
    assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/FigureYa101PCA/)
    if(width===1440 || width===390){
      await page.locator('[data-next-module]').click()
      await page.waitForURL('**/FigureYa102multipanelROC/')
      await page.locator('h1').waitFor()
      await page.goBack()
      await page.waitForURL('**/FigureYa101PCA/')
    }
    await page.locator('.language-link').click()
    await page.waitForURL(base+(lang==='zh'?'/en/':'/')+'showcase/FigureYa101PCA/')
    await page.close()
    console.log(lang,width,'passed')
  }
  assert.deepEqual(errors,[])
}finally{
  await writeFile(join(out,'browser-report.json'),JSON.stringify({layouts,errors},null,2))
  await browser.close()
}
