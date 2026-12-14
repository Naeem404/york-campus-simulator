// Unlockable campus mini-games. Each returns a DOM fragment for the modal;
// win() is called when the player earns the stamp.
import {sfx} from './sounds.js'

export const games={
  bench:{venue:'Tait McKenzie Centre',title:'Bench Press',desc:'Tap the bar as fast as you can. Five full reps beats the Tait McKenzie record.'},
  robot:{venue:'Bergeron Centre',title:'Robotic Arm',desc:'Guide the Lassonde arm: click the glowing puck, then the drop zone. Three parts.'},
  book:{venue:'Scott Library',title:'The Missing Book',desc:'Somewhere in the stacks a book glows. Find it in under 20 seconds.'},
  film:{venue:'Vari Hall',title:'Movie Night',desc:'The lecture-hall AV panel is locked. Hint: it is the year Vari Hall opened. It says so on the wall.'},
  chant:{venue:'Lassonde Building',title:'Lassonde Chant',desc:'Call and response by the pond: repeat the rhythm. Tap the drum four times in time.'}
}

export function benchPress(win){
  const box=document.createElement('div');box.className='game'
  box.innerHTML='<p id="gtxt">Tap the bar. <b>0 / 5</b> reps</p><button id="gbar" aria-label="Bench press"><i></i>BENCH</button>'
  let n=0
  box.querySelector('#gbar').onclick=e=>{
    sfx.rep();n++
    const bar=e.currentTarget
    bar.style.transform='scale(.94)';setTimeout(()=>bar.style.transform='',60)
    box.querySelector('#gtxt').innerHTML=`Tap the bar. <b>${n} / 5</b> reps`
    if(n===5){sfx.lift();sfx.success();win()}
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
    if(part>3){sfx.success();win()}else{box.querySelector('#gtxt').innerHTML=`Part ${part} of 3 — tap the glowing puck.`;place()}
  }
  place()
  return box
}
export function findBook(win){
  const box=document.createElement('div');box.className='game'
  box.innerHTML='<p id="gtxt"><b>20</b>s — find the glowing book in the stacks.</p><div id="gstacks"></div>'
  const stacks=box.querySelector('#gstacks'),target=Math.floor(Math.random()*30)
  for(let i=0;i<30;i++){
    const b=document.createElement('button');b.className='gbook'+(i===target?' glow':'')
    b.style.left=6+(i%10)*9+'%';b.style.top=12+Math.floor(i/10)*27+'%';b.setAttribute('aria-label','Book '+(i+1))
    b.onclick=()=>{
      if(i===target){sfx.pickup();sfx.success();win()}
      else{sfx.thunk();b.style.opacity=.3;b.disabled=true}
    }
    stacks.append(b)
  }
  let left=20
  const timer=setInterval(()=>{
    if(!box.isConnected)return clearInterval(timer)
    if(--left===0){clearInterval(timer);sfx.fail();box.querySelector('#gtxt').innerHTML='Time ran out — <button id="retry">try again</button>'
      box.querySelector('#retry').onclick=()=>{box.replaceChildren(findBook(win));setTimeout(()=>win.reset?.())}}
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
        if(code==='1992'){sfx.projector();sfx.ding();win();box.innerHTML='<p id="gtxt">Projector on. The fountain clip plays — the same fountain that showed up in <i>Downsizing</i> (2017).</p><div id="gmovie"><div></div></div>'}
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
    if(now-last<320||beats>3&&now-last>3000){beats=0;sfx.fail();box.querySelector('#gtxt').textContent='Off beat! Keep a steady count: 1… 2… 3… 4'}
    else{beats++;sfx.rep()}
    last=now
    if(beats>=4){sfx.honk();sfx.success();win()}
    else box.querySelector('#gtxt').textContent=`Lassonde, Lassonde… ${beats} beat${beats>1?'s':''}!`
  }
  return box
}
