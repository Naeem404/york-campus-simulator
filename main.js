import * as T from 'three'
import {paint} from './poster.js'
import {sites,atlas,elevation,blocked,makeWorld,colleges,venues,entrances,library,ross,central,chapel,venueNamed,streetAt,buildingAt} from './world.js'
import {buildFloor,rise,transit,vertical,levelName} from './inside.js'
import {colors,student} from './player.js'
import {initAudio,setAudio,audioReady,sfx,setEngine} from './sounds.js'
import {games,benchPress,robotArm,findBook,filmNight,lassondeChant,booksFound} from './games.js'

const $=id=>document.getElementById(id)
const paths={
  building:'M2 21h20M5 21V6l7-3 7 3v15M9 10h1m4 0h1m-6 4h1m4 0h1m-4 7v-4h2v4',
  eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  user:'M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 20a7 6 0 0 1 14 0Z',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  gear:'M9 4l1-2h4l1 2 2 1 2-.3 2 3.4-1.4 2v3.8l1.4 2-2 3.4-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3.4 1.4-2v-3.8L3 8.1l2-3.4L7 5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  bike:'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0M23 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 16l5-9 4 9H5m5-9h6l3 9M7 5h4m3-1h3',
  car:'M4 14l1.5-4.5A2 2 0 0 1 7.4 8h9.2a2 2 0 0 1 1.9 1.5L20 14m-16 0h16a1 1 0 0 1 1 1v3h-2.5m-13.5 0H3v-3a1 1 0 0 1 1-1Zm4.5 4a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0Zm12 0a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0Z',
  fork:'M6 2v7q0 4 6 4t6-4V2m-6 0v20',
  jump:'M12 19V3m-7 7 7-7 7 7M5 21h14',
  muted:'M3 9h4l6-5v16l-6-5H3ZM17 10l5 5m-5 0 5-5',
  volume:'M3 9h4l6-5v16l-6-5H3Zm14-1q4 4 0 8m3-11q6 7 0 14',
  door:'M21 3h-9v18h9M2 12h11m-4-4-4 4 4 4',
  heart:'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
  layers:'M12 3l9 4.5-9 4.5-9-4.5Zm-9 6 9 4.5 9-4.5'
}
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
$('sound').innerHTML=icon('muted')
$('sound').onclick=async()=>{
  const next=!audioReady()
  await setAudio(next)
  $('sound').innerHTML=icon(audioReady()?'volume':'muted')
  $('sound').ariaLabel=audioReady()?'Mute sound':'Enable sound'
  if(audioReady()){sfx.ding();setEngine(driving?'car':riding?'bike':null)}
}
for(let i=0;i<21;i++){
  const leaf=document.querySelector('.maple').cloneNode(true)
  leaf.style.cssText=`left:${Math.random()*117-18}%;width:${9+Math.random()*23}px;fill:${['#d53919','#fa9020','#fdba31'][i%3]};animation-duration:${8+Math.random()*8}s;animation-delay:-${Math.random()*16}s`
  $('breeze').append(leaf)
}
const dialog=document.querySelector('dialog'),panel=$('panel'),world=$('world')
const playText='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 4q0-3 3-1l13 8q2 1 0 2L8 21q-3 2-3-1Z"/></svg>Play'
const style=JSON.parse(localStorage.getItem('york-style')||'null')||Object.fromEntries(Object.entries(colors).map(([key,v])=>[key,v[0]]))
if(!colors.Body.includes(style.Body))style.Body=style.Body==='Petite'?'Slim':'Average'
style.Gender??='Neutral'
const visited=new Set(JSON.parse(localStorage.getItem('york-trail')||'[]'))
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.07,800)
let renderer,updateWorld,playing=false,player=student(style),riding=false,holding=false,night=false,quality=1,driving=false,walkAmt=0,faceYaw=0,camLen=4.4
const unlocks=new Set(JSON.parse(localStorage.getItem('york-unlocks')||'[]'))
let yaw=0,pitch=.14,phase=0,jump=0,velocity=0,t=0,nearest=-1,dist=0,boost=0,lastStep=0
let toastTimer,arcadeTimer,resizeTimer
const p=new T.Vector3(),keys=new Set(),joy={x:0,y:0}
const inside=new T.Scene()
inside.background=new T.Color('#d4e8ed')
inside.fog=new T.Fog('#e9dbc9',32,96)
const keyLight=new T.DirectionalLight('#fff2db',1.64)
keyLight.position.set(4,9,3)
inside.add(new T.HemisphereLight('#fff7ed','#d5b89b',1.82),keyLight)
let venue=null,floor=1,room=null,ride=null,focus=null,firstPerson=false,roof=false
const activeScene=()=>room?inside:scene
scene.add(player)
function message(text){
  clearTimeout(toastTimer);$('toast').textContent=text
  toastTimer=setTimeout(()=>$('toast').textContent='',3100)
}
function resize(){
  if(!playing)paint($('poster'))
  if(!renderer)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,quality===2?2:quality===1?1.35:.8))
  renderer.setSize(innerWidth,innerHeight,false)
  renderer.shadowMap.enabled=quality!==0
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?75:58;camera.updateProjectionMatrix()
}
window.onresize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,120)}
resize()
function init(){
  if(renderer)return
  renderer=new T.WebGLRenderer({canvas:world,antialias:!matchMedia('(pointer:coarse)').matches,alpha:true})
  renderer.shadowMap.type=T.PCFShadowMap
  world.onwebglcontextlost=()=>message('Graphics interrupted. Reload to continue.')
  resize()
}
function pause(){
  keys.clear();joy.x=joy.y=0;$('stick').firstElementChild.style.transform=''
}
function modal(html){
  pause();clearTimeout(arcadeTimer);panel.innerHTML=html
  if(!dialog.open)dialog.showModal()
}
$('close').onclick=()=>dialog.close()
dialog.onclose=()=>{clearTimeout(arcadeTimer);panel.innerHTML=''}
function badges(){
  return `<h3>Campus badges &middot; ${unlocks.size} / 5</h3>`+Object.entries(games).map(([key,g])=>`<div class="badge ${unlocks.has(key)?'earned':''}">${unlocks.has(key)?'&#9733;':'&#9734;'} ${g.title}${key==='book'?` (${booksFound().size}/5)`:''}<small>${g.venue}</small></div>`).join('')
}
function customize(){
  modal(`<h2>Your character</h2><canvas id="avatar" width="660" height="316"></canvas>`+
    Object.entries(colors).map(([key,palette])=>`${key}<div class="row">${palette.map(c=>`<button aria-label="${key} ${c}" data-key="${key}" data-color="${c}" ${c.startsWith('#')?`style="background:${c}"`:''} class="${c===style[key]?'selected':''}">${c.startsWith('#')?'':c}</button>`).join('')}</div>`).join('')+
    '<button class="primary" id="done">Done</button>'+badges())
  $('done').onclick=()=>dialog.close()
  const preview=new T.Scene(),cam=new T.PerspectiveCamera(34,660/316,.1,20)
  cam.position.set(1,1.42,-3.35);cam.lookAt(0,.94,0)
  preview.add(student(style),new T.HemisphereLight(0xffffff,0xffe4cc,2.6))
  const sun=new T.DirectionalLight(0xffe7cd,1.8);sun.position.set(-3,5,-3);preview.add(sun)
  try{
    init();renderer.setSize(660,316,false);renderer.render(preview,cam)
    $('avatar').getContext('2d').drawImage(world,0,0,660,316)
    resize()
    if(playing)renderer.render(activeScene(),camera)
  }catch{$('avatar').hidden=true}
  for(const b of panel.querySelectorAll('[data-key]'))b.onclick=()=>{
    style[b.dataset.key]=b.dataset.color;localStorage.setItem('york-style',JSON.stringify(style))
    player.removeFromParent();player=student(style);activeScene().add(player);customize()
  }
}
$('custom').onclick=customize
$('settings').onclick=()=>{
  modal(`<h2>Settings</h2>
    <label>Time of day<select id="day"><option>Afternoon</option><option>Golden hour</option></select></label>
    <label>Graphics<select id="quality"><option>Low</option><option>Medium</option><option>High</option></select></label>
    <p>Move with WASD or arrows. Drag to look. Shift runs, Space jumps, B toggles your bike, C drives the SARIT and F holds a fork. M opens the map, G lists buildings. Use E at a stop or door.</p>
    <p>On touchscreens, move with the left stick, swipe to look and tap the action buttons. Tap the minimap to travel.</p>
    <button id="edit">Customize character</button>${playing?'<button id="home">Return to title</button>':''}<button id="save" class="primary">Done</button>
    <p><small>Elevation: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank">Mapzen Terrain Tiles</a>. Map: &copy; OpenStreetMap contributors. <a href="/keele-data.json" download>Download map data (ODbL 1.0)</a>.</small></p>`)
  $('quality').selectedIndex=quality;$('day').selectedIndex=+night
  $('day').onchange=e=>night=!!e.target.selectedIndex
  $('quality').onchange=e=>{quality=e.target.selectedIndex;resize()}
  $('edit').onclick=customize;$('save').onclick=()=>dialog.close()
  if(playing)$('home').onclick=()=>{
    clearInterior();playing=false;dialog.close();$('title').hidden=false;$('hud').hidden=true
    document.body.classList.remove('playing');$('place').textContent='Keele Campus';$('toast').textContent='';resize()
  }
}
function travel(index){
  clearInterior()
  const [,x,z,angle]=sites[index]
  setEngine(null);if(driving){driving=false;$('car').classList.remove('on')}
  p.set(x,elevation(x,z),z);yaw=angle;pitch=index===3?.04:index>=4&&index<=7?-.055:.085;velocity=jump=0;player.rotation.y=-angle
  dialog.close();locate();message('')
}
function map(){
  if(room)return floorGuide()
  modal(`<h2>Campus map</h2><canvas id="atlas" width="800" height="460"></canvas>
    <p>Fast travel to a stop. Try each activity to collect all nine stamps.</p><div class="destinations">${sites.map(([name],i)=>`<button>${visited.has(i)?'&#10003; ':''}${i+1}. ${name}</button>`).join('')}</div>${badges()}`)
  const c=$('atlas').getContext('2d')
  const scale=Math.min(1,370/Math.max(370,Math.abs(p.x)),210/Math.max(210,Math.abs(p.z-124)))
  c.translate(400,230);c.scale(scale,scale);c.translate(0,-124)
  c.drawImage(atlas.canvas,-1280,-1280)
  c.textAlign='center';c.font='bold 17px sans-serif'
  sites.forEach(([name,x,z],i)=>{
    c.fillStyle=visited.has(i)?'#226746':'#a12431';c.beginPath();c.arc(x,z,14,0,7);c.fill();c.fillStyle='white';c.fillText(i+1,x,z+6)
  })
  c.font='bold 15px sans-serif';c.lineWidth=4
  sites.forEach(([name,x,z],i)=>{
    c.strokeStyle='#fff8e6';c.strokeText(name,x,z+33)
    c.fillStyle='#38211c';c.fillText(name,x,z+33)
  })
  c.strokeStyle='white';c.lineWidth=3;c.fillStyle='#1962ff';c.beginPath();c.arc(p.x+9,p.z+9,6,0,7);c.fill();c.stroke()
  c.font='bold 16px sans-serif';c.strokeStyle='#fff';c.lineWidth=4
  c.strokeText('You are here',p.x+9,p.z+28);c.fillStyle='#1962ff';c.fillText('You are here',p.x+9,p.z+28)
  panel.querySelectorAll('.destinations button').forEach((b,i)=>b.onclick=()=>travel(i))
}
$('mapOpen').onclick=$('progress').onclick=map
let lastCollege=''
const traditions={
  'Norman Bethune College':'Bethune Dragons • Dragonweek once featured Waterwars and Torch Day.',
  'Stong College':'Stong Spartans • Frosh has included a Toronto scavenger hunt.',
  'Winters College':'Winters • Nuit Blanche is the college’s own art crawl.',
  'McLaughlin College':'Mac × Winters • A frosh lip sync battle!'
}
const destinations=[[-30,79],[7,9],[56,16],[224,2],[302,47],[-27,233],[-117,302],[-279,212],[-335,276]]
function locate(){
  if(venue){
    $('place').textContent=venue.name
    $('levels').innerHTML=icon('layers')+(roof?'Rooftop':`${floor} / ${venue.floors} &nbsp;•&nbsp; ${levelName(venue,floor)}`)
    $('interact').hidden=true
    return
  }
  dist=Infinity
  sites.forEach(([,x,z],i)=>{
    const [a,b]=destinations[i]
    const d=Math.min(Math.hypot(x-p.x,z-p.z),Math.hypot(a-p.x,b-p.z))
    if(d<dist){dist=d;nearest=i}
  })
  const college=colleges.find(([,x,z])=>Math.hypot(p.x-x,p.z-z)<57)?.[0]
  if(college!==lastCollege&&traditions[college])message(traditions[college])
  lastCollege=college
  $('place').textContent=focus?.kind==='outside'?focus.data.name:dist<14?sites[nearest][0]:buildingAt(p.x,p.z)||streetAt(p.x,p.z)||college||(dist<42?sites[nearest][0]:'Keele Campus')
  $('progress').textContent=`Fall trail  ${visited.size} / ${sites.length}${unlocks.size?`   •   Collectibles ${unlocks.size} / ${Object.keys(games).length}`:''}`
  $('interact').hidden=dist>13
  $('interact').textContent=sites[nearest][4]+(matchMedia('(pointer:coarse)').matches?'':'  [E]')
}
function radar(){
  const c=$('radar').getContext('2d')
  if(room)return drawPlan(c,false)
  c.drawImage(atlas.canvas,1180+p.x,1180+p.z,200,200,0,0,280,280)
  c.font='bold 17px sans-serif';c.textAlign='center'
  c.strokeStyle='#fffdf3';c.lineWidth=4;c.strokeText('N',140,22);c.fillStyle='#17364d';c.fillText('N',140,22)
  for(const v of entrances){
    c.fillStyle='#17364d';c.fillRect(136+(v.x-p.x)*1.4,136+(v.z-p.z)*1.4,8,8)
  }
  for(const [,x,z] of sites){
    c.fillStyle='#b42626';c.beginPath();c.arc(140+(x-p.x)*1.4,140+(z-p.z)*1.4,7,0,7);c.fill()
  }
  c.save();c.translate(140,140);c.rotate(yaw)
  c.beginPath();c.moveTo(0,-21);c.lineTo(15,15);c.lineTo(0,10);c.lineTo(-15,15);c.closePath()
  c.strokeStyle='white';c.lineWidth=5;c.stroke();c.fillStyle='#19334b';c.fill();c.restore()
}
function stamp(i){
  const fresh=!visited.has(i)
  visited.add(i);localStorage.setItem('york-trail',JSON.stringify([...visited]));locate()
  if(fresh&&visited.size===sites.length)message('9/9 • Fall trail complete! You can definitely hold a fork.')
}
function arcade(){
  modal('<h2>The Break Room</h2><p>First Student Centre &middot; Arcade</p><p id="score">Catch 5 leaves in 10 seconds. Tap the leaf to start.</p><div id="game" style="position:relative;height:260px;border-radius:18px;background:linear-gradient(155deg,#201c42,#832b58)"><button id="target" aria-label="Catch leaf" style="width:60px;height:60px;padding:8px;position:absolute;top:32%;left:40%;margin:0">'+document.querySelector('.maple').outerHTML+'</button></div>')
  let count=0
  $('target').onclick=()=>{
    if(!count)arcadeTimer=setTimeout(()=>{$('score').textContent='Time is up! Tap to try again.';count=0},10000)
    $('score').textContent=`${++count} / 5 caught`
    if(count===5){dialog.close();message('Break Room high five!');stamp(1);return}
    $('target').style.left=75*Math.random()+'%';$('target').style.top=75*Math.random()+'%'
  }
}
function interact(){
  if(venue||dist>13)return
  if(nearest===1)return arcade()
  if(nearest===0&&!holding)$('fork').click()
  if(nearest===2||nearest===5)boost=t+30
  const i=nearest
  if(i===3)map()
  else message(['If you can hold a fork, you can go to York!',null,'Hot dog acquired! 30 seconds of extra speed.',null,'Your pitch: umbrellas that follow you. Funded!','Break Cafe coffee! 30 seconds of extra speed.','The court finds you not guilty of skipping class.','Lassonde, Lassonde, we’re by the pond!','Honk! The Stong Pond geese approve.'][i])
  stamp(i)
}
$('interact').onclick=interact
const gameBuilders={bench:benchPress,robot:robotArm,book:findBook,film:filmNight,chant:lassondeChant}
function playGame(key){
  const g=games[key]
  modal(`<h2>${g.title}</h2><p class="caption">${g.venue} · Campus collectible ${unlocks.has(key)?'· already unlocked':''}</p><p>${g.desc}</p>`)
  panel.append(gameBuilders[key](()=>{
    unlocks.add(key);localStorage.setItem('york-unlocks',JSON.stringify([...unlocks]))
    locate()
    const badge=document.createElement('p');badge.className='caption'
    badge.innerHTML=`★ ${g.title} unlocked — ${unlocks.size} of ${Object.keys(games).length} collectibles`
    panel.append(badge)
    message(`Unlocked: ${g.title}!`)
    if(unlocks.size===Object.keys(games).length)message('All collectibles unlocked — full Keele legend.')
  },floor))
}
function clearInterior(){
  pause()
  room?.dispose();ride?.preview?.dispose()
  room=ride=venue=focus=null;roof=false;floor=1
  scene.add(player)
  for(const el of ['journey','levels','exit','entry'])$(el).hidden=true
  $('ride').hidden=$('car').hidden=$('progress').hidden=false
  document.body.classList.remove('indoors')
  for(const e of entrances)if(e.door)e.door.rotation.y=0
}
function spawn(x,y,z,angle){
  pause();dialog.close()
  p.set(x,y,z);yaw=angle;player.rotation.y=faceYaw=-angle
  pitch=.07;velocity=jump=0
  focus=null;$('entry').hidden=true
  locate();radar()
}
function outside(v,faceDoor=false){
  clearInterior()
  const x=v.x+Math.sin(v.angle)*3.3,z=v.z+Math.cos(v.angle)*3.3
  spawn(x,elevation(x,z),z,faceDoor?-v.angle:Math.PI-v.angle)
}
function enter(v,f=1){
  clearInterior()
  venue=v;floor=f;roof=f==='roof'
  if(riding)$('ride').click()
  if(driving){driving=false;$('car').classList.remove('on');$('car').hidden=true}
  document.body.classList.add('indoors')
  $('hint').hidden=$('ride').hidden=$('car').hidden=$('progress').hidden=true
  $('levels').hidden=$('exit').hidden=false
  $('exit').innerHTML=icon('door')+(roof?'Leave rooftop':transit(v)?'Exit station':'Exit building')
  if(roof){
    spawn(-97,ross.roofHeight,114,1.38)
  }else{
    room=buildFloor(v,f);inside.add(room.root,player)
    spawn(0,0,room.D-4,0)
  }
  setEngine(null)
}
function drawPlan(c,full){
  const w=c.canvas.width,h=c.canvas.height
  c.fillStyle='#fff9ed';c.fillRect(0,0,w,h)
  const s=full?Math.min((w-44)/(2*room.W),(h-48)/(2*room.D)):7
  c.save();c.translate(w/2,h/2);c.scale(s,s)
  if(!full)c.translate(-p.x,-p.z)
  c.fillStyle='#e9ddc9';c.fillRect(-room.W,-room.D,room.W*2,room.D*2)
  for(const b of room.solids){
    c.fillStyle=b.low?'#c6ad91':'#334859'
    c.fillRect(b.x-b.w/2,b.z-b.d/2,Math.max(b.w,2/s),Math.max(b.d,2/s))
  }
  for(const a of room.actions){
    c.fillStyle=a.kind==='step'?'#e89921':'#af2635'
    c.beginPath();c.arc(a.x,a.z,full?.42:.68,0,7);c.fill()
  }
  if(full){
    c.textAlign='center';c.font=`600 ${17/s}px sans-serif`
    for(const l of room.labels){
      const width=Math.min(c.measureText(l.text).width+1,room.W-4)
      c.fillStyle='#fffaf1ed';c.fillRect(l.x-width/2,l.z-15/s,width,26/s)
      c.fillStyle='#17364d';c.fillText(l.text,l.x,l.z+4/s,width-.5)
    }
    c.fillStyle='#17364d'
    for(const a of room.actions.filter(a=>a.kind==='door'&&a.data.kind!=='room'))
      c.fillText(a.text,a.x,a.z+(a.z>0?1:-1.1),5.25)
  }
  c.translate(p.x,p.z);c.rotate(yaw);c.scale(1/s,1/s)
  c.beginPath();c.moveTo(0,-18);c.lineTo(12,12);c.lineTo(0,7);c.lineTo(-12,12);c.closePath()
  c.strokeStyle='white';c.lineWidth=4;c.stroke();c.fillStyle='#1276cf';c.fill();c.restore()
}
function floorGuide(){
  const levels=Array.from({length:venue.floors},(_,i)=>i+1)
  if(venue.name===ross.name)levels.push('roof')
  const links=room?.actions.filter(a=>a.kind==='door'&&a.data.kind==='link')||[]
  modal(`<h2>${venue.name}</h2><p class="caption">${roof?'Simulated rooftop access':transit(venue)?'TTC levels · illustrated layout':venue.name===library.name?'York study zones · illustrated layout':'Illustrative interior · not a navigation map'}</p>
    ${room?'<canvas id="plan" width="650" height="436"></canvas>':''}
    <h3>Elevator</h3><div class="levelGrid">${levels.map(n=>`<button ${n===floor?'class="here" disabled':''}>${n==='roof'?'Rooftop':`${n} · ${levelName(venue,n)}`}</button>`).join('')}</div>
    ${links.length?'<h3>Connecting halls</h3>':''}${links.map(a=>`<button class="linkDoor">${a.text}</button>`).join('')}
    <button id="returnOutside">Exit to campus</button>`)
  if(room)drawPlan($('plan').getContext('2d'),true)
  panel.querySelectorAll('.levelGrid button').forEach((b,i)=>b.onclick=()=>{sfx.ding();enter(venue,levels[i])})
  panel.querySelectorAll('.linkDoor').forEach((b,i)=>b.onclick=()=>enter(links[i].data.data))
  $('returnOutside').onclick=()=>outside(venue)
}
function directory(){
  const pinned=[library,ross,chapel,central,venueNamed('Vari Hall'),venueNamed('York Lanes'),venueNamed('York University'),venueNamed('Pioneer Village')].filter(Boolean)
  const seen=new Set(pinned.map(v=>v.name))
  const rest=venues.filter(v=>!pinned.includes(v)&&!seen.has(v.name)&&seen.add(v.name)).sort((a,b)=>a.name.localeCompare(b.name))
  const list=[...pinned,...rest]
  modal(`<h2>Explore Keele</h2><p class="caption">Enter a building or travel to its door. Interiors are approximate, not official floor plans.</p>
    <input id="query" placeholder="Search buildings and stations" aria-label="Search buildings" type="search"><div id="results"></div>`)
  function filter(){
    const matches=list.filter(v=>v.name.toLowerCase().includes($('query').value.trim().toLowerCase()))
    $('results').replaceChildren()
    if(!matches.length)$('results').textContent='No buildings match.'
    for(const v of matches){
      const row=document.createElement('div'),go=document.createElement('button'),door=document.createElement('button')
      go.textContent=v.name+(transit(v)?' Station':'')
      const sub=document.createElement('small')
      const away=Math.round(Math.hypot(v.x-p.x,v.z-p.z))
      sub.textContent=(v===chapel?'144 Central Square':`${v.floors} ${v.floors===1?'level':'levels'}${v===ross?' + rooftop':''} · ${v.mapped?'Mapped entrance':'Estimated entrance'}`)+` · ${away}m away`
      go.append(sub);go.onclick=()=>enter(v)
      door.textContent='Outside';door.onclick=()=>outside(v,true)
      row.append(go,door);$('results').append(row)
    }
  }
  $('query').oninput=filter;filter()
}
$('directory').onclick=directory
$('exit').onclick=()=>outside(venue)
$('levels').onclick=floorGuide
$('view').onclick=()=>{$('view').classList.toggle('on',firstPerson=!firstPerson)}
function nearestAction(){
  if(ride)return
  focus=null
  let best=Infinity
  if(roof){
    if(Math.hypot(p.x+100,p.z-108)<8)focus={kind:'lift',text:'Ross elevator'}
  }else if(room){
    for(const a of room.actions){
      const d=Math.hypot(a.x-p.x,a.z-p.z)
      if(d<=a.radius&&d<best){focus=a;best=d}
    }
  }else{
    for(const v of entrances){
      const d=Math.hypot(v.x-p.x,v.z-p.z)
      if(d<5.5&&d<best){
        focus={kind:'outside',text:`Enter ${v.name}`,data:v};best=d
      }
    }
  }
  $('entry').hidden=!focus
  if(!focus)return
  const prefix=focus.kind==='door'?(focus.data.open?'Close · ':'Open · '):''
  $('entry').textContent=prefix+focus.text+(matchMedia('(pointer:coarse)').matches?'':'  [E]')
}
function useAction(){
  if(ride)return
  nearestAction()
  if(!focus)return interact()
  const {kind,data}=focus
  if(kind==='lift')return floorGuide()
  if(kind==='arcade')return arcade()
  if(kind==='game')return playGame(data)
  if(kind==='door'||kind==='outside'||kind==='step'||kind==='train')sfx[kind==='train'?'train':kind==='step'?'slide':'door']()
  if(kind==='door'&&data.kind==='room'){
    if(data.open&&Math.hypot(p.x-data.x,p.z-data.z)<.6)return message('Step away from the door first.')
    data.open=!data.open;nearestAction();return
  }
  pause();$('entry').hidden=true
  ride={kind,data,elapsed:0,start:p.clone(),duration:.52}
  if(kind==='door')data.open=true
  if(kind==='step'){
    const preview=buildFloor(venue,floor+data)
    preview.root.position.y=rise*data*vertical(venue)
    inside.add(preview.root);ride.preview=preview;ride.duration=4.3
    yaw=data===1?0:Math.PI;pitch=vertical(venue)*data>0?-.18:.42
  }
  if(kind==='train'){
    ride.duration=3.5
    $('journey').hidden=false;$('journey').textContent=`Line 1    •    ${venue.name}  →  ${data.name}`
  }
}
$('entry').onclick=useAction
function advanceRide(dt){
  const {kind,data,start,duration,preview}=ride
  const u=Math.min(1,(ride.elapsed+=dt)/duration)
  if(kind==='outside')data.door.rotation.y=-u*1.55
  if(kind==='step'){
    const progress=T.MathUtils.clamp((u-.1)/.8,0,1)
    const x=data*1.28,z=data*(4-8*progress)
    p.set(x,progress*data*vertical(venue)*rise,z)
    if(u<.1)p.lerp(start,1-u*10)
    if(u>.9)p.z-=data*(u-.9)*20
    preview.animate(t,dt)
  }
  if(u<1)return
  if(kind==='step'){
    room.dispose();room=preview;room.root.position.y=0
    floor+=data;p.y=0;ride=null;pitch=.08;locate();message(levelName(venue,floor))
  }else if(kind==='train')enter(data,data.floors)
  else if(kind==='outside')enter(data)
  else if(data.kind==='exit')outside(venue)
  else if(data.kind==='link')enter(data.data)
  else{data.open=false;ride=null;floorGuide()}
}
function collision(x,z,pad,cam){
  if(room)return room.blocked(x,z,pad,cam)
  if(roof){
    if(Math.abs(x+100)<3&&Math.abs(z-108)<2.7)return true
    return blocked(x,z,0,true)!=='Ross Building'
  }
  return blocked(x,z,pad,cam)
}
$('ride').onclick=()=>{
  $('ride').classList.toggle('on',riding=!riding)
  if(riding&&driving){driving=false;$('car').classList.remove('on')}
  setEngine(riding?'bike':driving?'car':null)
}
$('car').onclick=()=>{
  if(room||roof)return message('SARIT only runs outdoors.')
  $('car').classList.toggle('on',driving=!driving)
  if(driving&&riding){riding=false;$('ride').classList.remove('on')}
  setEngine(driving?'car':riding?'bike':null)
  if(driving){sfx.ding();message('SARIT electric drive  ·  32 km/h  ·  C to park')}
}
$('fork').onclick=()=>{$('fork').classList.toggle('on',holding=!holding)}
$('jump').onclick=()=>{if(jump===0)velocity=5.8}
window.onkeydown=e=>{
  if(!playing||dialog.open||e.ctrlKey||e.altKey||e.metaKey)return
  e.preventDefault();keys.add(e.code)
  if(e.repeat)return
  if(e.code==='KeyE')return useAction()
  const id={Space:'jump',KeyB:'ride',KeyC:'car',KeyV:'view',KeyF:'fork',KeyM:'mapOpen',KeyG:'directory',Escape:'settings'}[e.code]
  if(id&&!$(id).hidden)$(id).click()
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=pause
let drag
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=e.pointerId}
world.onlostpointercapture=()=>drag=null
world.onpointermove=e=>{
  if(e.pointerId!==drag)return
  yaw+=e.movementX*.005;pitch=T.MathUtils.clamp(pitch+e.movementY*.004,-.19,1.18)
}
const stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{
  if(!stick.hasPointerCapture(e.pointerId))return
  const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,n=Math.max(36,Math.hypot(x,y))
  joy.x=x/n;joy.y=y/n;stick.firstElementChild.style.transform=`translate(${joy.x*36}px,${joy.y*36}px)`
}
stick.onlostpointercapture=pause
function move(dt){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  let x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy.x,z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+joy.y
  const mag=Math.hypot(x,z)
  if(mag<.18){x=z=0}
  const speed=driving?32/3.6:(riding?7:down('ShiftLeft','ShiftRight')?6:3.6)*(boost>t?1.6:1)
  const step=dt*speed*Math.min(1,mag)/Math.max(1,mag)
  const dx=step*(x*Math.cos(yaw)-z*Math.sin(yaw)),dz=step*(x*Math.sin(yaw)+z*Math.cos(yaw))
  const oldX=p.x,oldZ=p.z
  if(ride)advanceRide(dt)
  else{
    const pad=driving?.68:.36
    if(!collision(p.x+dx,p.z,pad))p.x+=dx
    if(!collision(p.x,p.z+dz,pad))p.z+=dz
  }
  const d=Math.hypot(p.x-oldX,p.z-oldZ)
  if(d>.0001){
    const target=Math.atan2(-dx,-dz)
    faceYaw+=Math.atan2(Math.sin(target-faceYaw),Math.cos(target-faceYaw))*Math.min(1,dt*12)
    player.rotation.y=faceYaw
    phase+=d*(riding||driving?1.5:4)
  }
  velocity-=dt*16;jump=Math.max(0,jump+dt*velocity)
  if(!jump)velocity=0
  if(!room)p.y=roof?ross.roofHeight:elevation(p.x,p.z)
  else if(!ride)p.y=0
  player.position.copy(p);player.position.y+=jump
  walkAmt+=((mag>.18?1:0)-walkAmt)*Math.min(1,dt*9)
  player.pose(phase,walkAmt,riding,holding,jump,driving)
  const stepMark=Math.floor(phase/Math.PI)
  if(stepMark!==lastStep){
    lastStep=stepMark
    if(d>.0001&&!riding&&!driving&&audioReady())sfx.step()
  }
  const pov=firstPerson||ride?.kind==='step'
  const target=new T.Vector3(p.x,p.y+(pov?1.62:1.35)+jump*.7,p.z)
  const back=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  let len=.35
  if(!pov)while(len<(riding?6:room?3.5:4.4)&&!collision(p.x+back.x*len,p.z+back.z*len,.18,true))len+=.22
  if(pov)camLen=.35
  else camLen+=(len-camLen)*Math.min(1,dt*(len<camLen?16:5))
  const reach=Math.min(camLen,len)
  player.visible=reach>1.05
  if(!player.visible){
    camera.position.copy(target);camera.lookAt(target.sub(back))
  }else{
    camera.position.copy(target).addScaledVector(back,reach-.21)
    camera.position.y=T.MathUtils.clamp(camera.position.y,p.y+.36,room?4.45:Infinity);camera.lookAt(target)
  }
}
let last=0,refresh=0
function tick(now){
  if(!playing)return
  const dt=T.MathUtils.clamp((now-last)/1000,0,.07);last=now
  if(!dialog.open){
    t+=dt;move(dt)
    if(room)room.animate(t,dt)
    else updateWorld(p,t,night)
    if(now>=refresh){nearestAction();locate();radar();refresh=now+110}
    renderer.render(activeScene(),camera)
  }
  requestAnimationFrame(tick)
}
$('play').innerHTML=playText;$('play').disabled=false
$('play').onclick=async()=>{
  $('play').disabled=true;$('play').textContent='Building campus...'
  await new Promise(resolve=>setTimeout(resolve,60))
  try{
    init()
    updateWorld??=makeWorld(scene)
    playing=true;travel(0);tick(performance.now())
    $('title').hidden=true;$('hud').hidden=false;document.body.classList.add('playing')
    $('hint').hidden=false;setTimeout(()=>$('hint').hidden=true,7500)
  }catch(error){
    playing=false;console.error(error)
    $('error').textContent='Could not start 3D. Check WebGL 2 and reload. '+error.message
  }
  $('play').innerHTML=playText;$('play').disabled=false
}
if(import.meta.env.DEV)window.york={travel,sites,blocked,p,camera,enter,venues,entrances,collision,spawn,useAction,stats:()=>renderer.info.render,state:()=>({room,venue,floor,ride,focus})}
