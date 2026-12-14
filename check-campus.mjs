import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'

const server=await createServer({server:{host:'127.0.0.1',port:5250}})
await server.listen()
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1050,height:670}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(server.resolvedUrls.local[0])
  await page.click('#play')
  await page.waitForSelector('#hud',{timeout:20000})
  const audit=await page.evaluate(()=>{
    const issues=[]
    for(const v of york.entrances){
      if(york.blocked(v.x+Math.sin(v.angle)*3.3,v.z+Math.cos(v.angle)*3.3))issues.push(`${v.name}: outside`)
    }
    for(const [name,x,z] of york.sites)if(york.blocked(x,z))issues.push(`${name}: trail`)
    let levels=0
    for(const v of york.venues)for(let f=1;f<=v.floors;f++){
      york.enter(v,f);levels++
      if(york.collision(york.p.x,york.p.z,.36))issues.push(`${v.name}: floor ${f}`)
    }
    return {count:york.venues.length,levels,issues}
  })
  console.log(audit)
  for(const i of [0,4,5,6,7,3]){
    await page.evaluate(i=>york.travel(i),i)
    if(i===5)await page.click('#car')
    await page.waitForTimeout(520)
    await page.screenshot({path:`campus-${i}.jpg`})
  }
  await page.click('#sound')
  for(const [name,floors] of [['Tait McKenzie Centre',1],['Bergeron Centre',1],['Scott Library',5],['Vari Hall',1],['Lassonde Building',1]]){
    for(let floor=1;floor<=floors;floor++){
      const key=await page.evaluate(([name,floor])=>{
        york.enter(york.venues.find(v=>v.name.startsWith(name)),floor)
        const a=york.state().room.actions.find(a=>a.kind==='game')
        if(!a||york.collision(a.x,a.z+1.7,.36))throw Error(`Unreachable activity ${name} ${floor}`)
        york.spawn(a.x,0,a.z+1.7,0)
        return a.data
      },[name,floor])
      await page.waitForTimeout(350)
      await page.click('#entry',{timeout:5000})
      await page.evaluate(async key=>{
        const tap=selector=>document.querySelector(selector).click()
        if(key==='bench')for(let i=0;i<20;i++)tap('#gbar')
        if(key==='robot')for(let i=0;i<3;i++){tap('#gpuck');tap('#gdrop')}
        if(key==='book')tap('.gbook.glow')
        if(key==='film')for(const k of ['1','9','9','2','GO'])Array.from(document.querySelectorAll('#gpad button')).find(b=>b.textContent===k).click()
        if(key==='chant')for(let i=0;i<4;i++){tap('#gdrum');await new Promise(r=>setTimeout(r,420))}
      },key)
      await page.click('#close')
    }
  }
  const badges=await page.evaluate(()=>JSON.parse(localStorage.getItem('york-unlocks')))
  console.log('Badges:',badges)
  assert.equal(badges.length,5)
  assert.deepEqual(errors,[])
  assert.deepEqual(audit.issues,[])
}finally{
  await browser.close()
  await server.close()
}
