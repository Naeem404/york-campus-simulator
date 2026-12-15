// Synthesized sound effects. No audio files; everything is generated.
let ctx,master,engine,jet
export function audioReady(){return ctx&&ctx.state==='running'}
export function audioContext(){return ctx}
export function initAudio(){
  if(ctx)return ctx
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=.8;master.connect(ctx.destination)
  const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  const buffer=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),s=buffer.getChannelData(0)
  for(let i=0;i<s.length;i++)s[i]=(Math.random()-.5)*(.1+.04*Math.sin(i/s.length*Math.PI*2))
  filter.frequency.value=620;wind.buffer=buffer;wind.loop=true
  wind.connect(filter).connect(master);wind.start()
  return ctx
}
export async function setAudio(on){
  initAudio()
  if(on&&ctx.state==='suspended')await ctx.resume()
  if(!on&&ctx.state==='running')await ctx.suspend()
}
function tone(freq,t,dur,type='sine',vol=.18,slide=0){
  if(!audioReady())return
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.type=type;o.frequency.setValueAtTime(freq,ctx.currentTime+t)
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),ctx.currentTime+t+dur)
  g.gain.setValueAtTime(vol,ctx.currentTime+t)
  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t+dur)
  o.connect(g).connect(master);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+dur+.02)
}
function noise(t,dur,freq,vol=.15){
  if(!audioReady())return
  const src=ctx.createBufferSource(),b=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate),s=b.getChannelData(0)
  for(let i=0;i<s.length;i++)s[i]=(Math.random()-.5)*(1-i/s.length)
  src.buffer=b;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=.9
  const g=ctx.createGain();g.gain.value=vol
  src.connect(f).connect(g).connect(master);src.start(ctx.currentTime+t)
}
export const sfx={
  click:()=>tone(720,0,.05,'triangle',.08),
  step:(onRoad)=>noise(0,.09,onRoad?1800:800,.07),
  door:()=>{noise(0,.3,300,.14);tone(180,0,.28,'triangle',.1,-80)},
  slide:()=>noise(0,.5,500,.1),
  ding:()=>{tone(880,0,.14,'sine',.14);tone(1320,.12,.3,'sine',.12)},
  success:()=>[523,659,784,1046].forEach((f,i)=>tone(f,i*.09,.32,'triangle',.15)),
  fail:()=>{tone(220,0,.25,'sawtooth',.12);tone(165,.18,.4,'sawtooth',.12)},
  pickup:()=>{tone(660,0,.08,'square',.09);tone(990,.07,.15,'square',.1)},
  honk:()=>{tone(392,0,.2,'square',.12);tone(392,.24,.3,'square',.12)},
  splash:()=>noise(0,.45,1200,.16),
  thunk:()=>tone(90,0,.18,'sine',.3,-50),
  rep:()=>noise(0,.08,600,.12),
  lift:()=>tone(180,0,.9,'triangle',.1,120),
  robot:()=>[440,554,330,494].forEach((f,i)=>tone(f,i*.05,.12,'square',.08)),
  projector:()=>{noise(0,.2,2400,.08);tone(1470,.1,.35,'sine',.06)},
  train:()=>{noise(0,1.1,240,.2);tone(300,.2,.9,'sine',.07,-60)},
  keyboard:()=>tone(1600,0,.04,'square',.05),
  bump:(v=1)=>{noise(0,.11,300,Math.min(.22,.05+v*.16));tone(85,0,.17,'sine',Math.min(.32,.1+v*.2),-45)},
  hey:()=>{tone(392,0,.09,'triangle',.12);tone(523,.09,.14,'triangle',.12)},
  alarm:()=>{tone(880,0,.12,'sawtooth',.12);tone(660,.14,.12,'sawtooth',.12);tone(880,.28,.16,'sawtooth',.12)},
  bossHit:()=>{noise(0,.12,420,.18);tone(140,0,.22,'sawtooth',.16,-70)},
  sleep:()=>{tone(340,0,.35,'sine',.1,-120);tone(220,.32,.45,'sine',.09,-80)},
  gavel:()=>{noise(0,.07,900,.2);tone(130,0,.12,'triangle',.22,-60)},
  siren:()=>{tone(540,0,.22,'triangle',.1,260);tone(800,.22,.22,'triangle',.1,-260)},
}
export function setJet(v){
  if(!jet)return
  jet.g.gain.setTargetAtTime(.02+v*.13,ctx.currentTime,.07)
  jet.f.frequency.setTargetAtTime(360+v*820,ctx.currentTime,.07)
}
export function setEngine(mode){
  if(!audioReady())return
  if(engine){engine.stop();engine=null;jet=null}
  if(!mode)return
  if(mode==='jet'){
    const src=ctx.createBufferSource(),b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),s=b.getChannelData(0)
    for(let i=0;i<s.length;i++)s[i]=Math.random()-.5
    src.buffer=b;src.loop=true
    const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=380;f.Q.value=.55
    const g=ctx.createGain();g.gain.value=.02
    src.connect(f).connect(g).connect(master);src.start()
    jet={f,g};engine=src
    return
  }
  const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter()
  o.type=mode==='car'?'sawtooth':'triangle'
  o.frequency.value=mode==='car'?55:110
  f.frequency.value=mode==='car'?300:800;g.gain.value=mode==='car'?.05:.035
  o.connect(f).connect(g).connect(master);o.start()
  engine=o
}
