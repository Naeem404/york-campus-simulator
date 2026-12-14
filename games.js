// Unlockable campus mini-games. Each returns a DOM fragment for the modal;
// win() is called when the player earns the stamp.
import {sfx} from './sounds.js'
import {paint} from './poster.js'

export const games={
  bench:{venue:'Tait McKenzie Centre',title:'Bench Press',desc:'Tap 20 times in 8 seconds to complete three reps. The clock starts on your first tap.'},
  robot:{venue:'Bergeron Centre for Engineering Excellence',title:'Robotic Arm',desc:'Guide the Lassonde arm: click the glowing puck, then the drop zone. Three parts.'},
  book:{venue:'Scott Library',title:'The Missing Book',desc:'Find a glowing book on each of the five floors. You have 20 seconds per shelf.'},
  film:{venue:'Vari Hall',title:'Movie Night',desc:'The fictional AV panel needs four digits. Hint: the year on the rotunda plaque.'},
  chant:{venue:'Lassonde Building',title:'Lassonde Chant',desc:'Call and response by the pond: repeat the rhythm. Tap the drum four times in time.'}
}

export function benchPress(win){
  const box=document.createElement('div');box.className='game'
  box.innerHTML='<p id="gtxt">Ready &middot; 0 / 20</p><button id="gbar" aria-label="Bench press"><i></i>BENCH</button>'
  let n=0,end=0,timer
  const status=box.querySelector('#gtxt')
  function update(){
    if(!box.isConnected)return clearInterval(timer)
    const left=end-performance.now()
    if(left<=0){
      clearInterval(timer);n=0;sfx.fail();status.textContent='Time! Tap to try again.'
    }else status.textContent=`${n} / 20 taps  ·  ${Math.floor(n*3/20)} reps  ·  ${(left/1000).toFixed(1)}s`
  }
  box.querySelector('#gbar').onclick=e=>{
    if(n&&performance.now()>=end)update()
    if(!n){end=performance.now()+8000;timer=setInterval(update,100)}
    sfx.rep();n++
    const bar=e.currentTarget
    bar.style.transform='scale(.94)';setTimeout(()=>bar.style.transform='',60)
    update()
    if(n===20){clearInterval(timer);bar.disabled=true;sfx.lift();sfx.success();win()}
  }
  return box
}
export function robotArm(win){
  const box=document.createElement('div');box.className='game'
  box.innerHTML='<p id="gtxt">Part 1 of 3 — tap the glowing puck, then the blue drop zone.</p><div id="gfield"><div id="garm"></div><div id="gdrop"></div></div>'
  const field=box.querySelector('#gfield'),arm=box.querySelector('#garm'),drop=box.querySelector('#gdrop')
  let part=1,holding=false,puck
  function place(){
    if(puck)puck.remove()
    if(part>3){field.remove();return}
    puck=document.createElement('div');puck.id='gpuck';puck.setAttribute('role','button')
    puck.style.left=8+Math.random()*70+'%';puck.style.top=15+Math.random()*70+'%'
    puck.onclick=()=>{if(!holding){sfx.pickup();holding=true;puck.remove();field.classList.add('holding');box.querySelector('#gtxt').innerHTML=`Part ${part} of 3 — now tap the blue drop zone.`}}
    field.append(puck)
  }
  drop.onclick=()=>{
    if(!holding)return
    holding=false;field.classList.remove('holding');sfx.robot();part++
    if(part>3){field.remove();box.querySelector('#gtxt').textContent='All three parts sorted.';sfx.success();win()}else{box.querySelector('#gtxt').innerHTML=`Part ${part} of 3 — tap the glowing puck.`;place()}
  }
  place()
  return box
}
export const booksFound=()=>new Set(JSON.parse(localStorage.getItem('york-books')||'[]'))
export function findBook(win,floor){
  const box=document.createElement('div');box.className='game'
  box.innerHTML='<p id="gtxt"><b>20</b>s — find the glowing book in the stacks.</p><div id="gstacks"></div>'
  const stacks=box.querySelector('#gstacks'),target=Math.floor(Math.random()*30)
  for(let i=0;i<30;i++){
    const b=document.createElement('button');b.className='gbook'+(i===target?' glow':'')
    b.style.left=6+(i%10)*9+'%';b.style.top=12+Math.floor(i/10)*27+'%';b.setAttribute('aria-label','Book '+(i+1))
    b.onclick=()=>{
      if(i===target){
        clearInterval(timer);sfx.pickup();stacks.remove()
        const found=booksFound();found.add(floor)
        localStorage.setItem('york-books',JSON.stringify([...found]))
        const missing=[1,2,3,4,5].filter(f=>!found.has(f))
        box.querySelector('#gtxt').textContent=missing.length?`Floor ${floor} found! Still to visit: ${missing.join(', ')}`:'All five volumes recovered!'
        if(!missing.length){sfx.success();win()}
      }
      else{sfx.thunk();b.style.opacity=.3;b.disabled=true}
    }
    stacks.append(b)
  }
  let left=20
  const timer=setInterval(()=>{
    if(!box.isConnected)return clearInterval(timer)
    if(--left===0){clearInterval(timer);sfx.fail();box.querySelector('#gtxt').innerHTML='Time ran out — <button id="retry">try again</button>'
      stacks.remove();box.querySelector('#retry').onclick=()=>box.replaceWith(findBook(win,floor));return}
    box.querySelector('#gtxt').innerHTML=`<b>${left}</b>s — find the glowing book in the stacks.`
  },1000)
  return box
}
export function filmNight(win){
  const box=document.createElement('div');box.className='game'
  box.innerHTML='<p id="gtxt">AV panel — enter the 4-digit code.</p><div id="gpad"></div><p id="gcode" class="code"></p>'
  const pad=box.querySelector('#gpad'),read=box.querySelector('#gcode')
  let code=''
  for(const k of [1,2,3,4,5,6,7,8,9,'C',0,'GO']){
    const b=document.createElement('button');b.textContent=k
    b.onclick=()=>{
      sfx.keyboard()
      if(k==='C')code=''
      else if(k==='GO'){
        if(code==='1992'){
          sfx.projector();sfx.ding();win()
          box.innerHTML='<p id="gtxt">Now screening: Autumn at Keele</p><div id="gmovie"><canvas></canvas></div>'
          paint(box.querySelector('canvas'))
        }
        else{sfx.fail();code='';box.querySelector('#gtxt').textContent='Wrong code. The year Vari Hall opened… check the lobby plaque.'}
      }
      else if(code.length<4)code+=k
      read.textContent='·'.repeat(code.length)
    }
    pad.append(b)
  }
  return box
}
export function lassondeChant(win){
  const box=document.createElement('div');box.className='game'
  box.innerHTML='<p id="gtxt">Lassonde, Lassonde, we are by the pond! Tap the drum on the beat: 1… 2… 3… 4</p><button id="gdrum" aria-label="Drum">GOOSE</button>'
  let beats=0,last=0
  box.querySelector('#gdrum').onclick=()=>{
    const now=performance.now()
    if(beats&&(now-last<320||now-last>1400)){beats=0;sfx.fail();box.querySelector('#gtxt').textContent='Off beat! Keep a steady count: 1… 2… 3… 4';return}
    else{beats++;sfx.rep()}
    last=now
    if(beats>=4){box.querySelector('#gdrum').disabled=true;box.querySelector('#gtxt').textContent="Lassonde, Lassonde, we're by the pond!";sfx.honk();sfx.success();win()}
    else box.querySelector('#gtxt').textContent=`Lassonde, Lassonde… ${beats} beat${beats>1?'s':''}!`
  }
  return box
}
