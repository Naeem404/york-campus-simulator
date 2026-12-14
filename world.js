import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import data from './map.json'

export const sites=[
  ['Vari Hall',18,61,-1.86,'Raise your fork!'],
  ['First Student Centre',14,17,-.32,'Play at the Break Room'],
  ['Hot dog stand',52,21,.32,'Grab a hot dog'],
  ['York University Station',200,9,1.25,'Take a campus express'],
  ['Schulich',285,50,1.29,'Pitch a startup'],
  ['Second Student Centre',-33,216,2.86,'Visit the Break Cafe'],
  ['Osgoode Hall',-120,296,2.76,'Make your case'],
  ['Bergeron Centre',-286,235,.04,'Lead the Lassonde chant'],
  ['Stong Pond',-335,274,-2.96,'Call the geese']
]
const {buildings,trees,ground}=data
export const venues=data.directory.map(([id,kind,floors,x,z,angle,dims,mapped])=>{
  const [title,,outline]=buildings[id]
  const name=title||`${kind==='apartments'?'Apartments':'Campus building'} ${id+1}`
  if(name==='York University')floors=4
  return {id,kind,floors,x,z,angle,dims,mapped,name,outline}
})
export const venueNamed=name=>venues.find(v=>v.name===name)
export const library=venueNamed('Scott Library'),central=venueNamed('Central Square'),ross=venueNamed('Ross Building')
export const chapel={...central,name:'Scott Religious Centre',floors:1}
const extraDoor=(name,x,z,angle)=>({...venueNamed(name),x,z,angle,mapped:false})
export const entrances=[...venues,extraDoor('Vari Hall',-30.65,78.55,1.89),extraDoor('York Lanes',115,-29,.305),
  extraDoor('Bergeron Centre for Engineering Excellence',-278.4,209.4,.17),
  extraDoor('Second Student Centre',-27,236.38,-2.842),
  extraDoor('Ignat Kaneff Building - Osgoode Hall Law School',-117,303.51,-2.838),
  extraDoor('Seymour Schulich Building',304.9,44.17,-1.309),
  extraDoor('York University',228.61,-.23,-1.25),extraDoor('First Student Centre',8,6.25,.31)]
export const colleges=buildings.filter(([name])=>name.endsWith(' College')).map(([name,,p])=>[
  name,p.reduce((s,[x])=>s+x,0)/p.length,p.reduce((s,[,z])=>s+z,0)/p.length
])
let seed=110
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const pick=a=>a[Math.floor(rnd()*a.length)]
let dem=data.dem
for(let k=0;k<3;k++)dem=dem.map((h,i)=>(h*4+(dem[i+1]??h)+(dem[i-1]??h)+(dem[i-109]??h)+(dem[i+109]??h))/8)
export function elevation(x,z){
  const u=T.MathUtils.clamp(x/20+62,0,107.99),v=T.MathUtils.clamp(z/20+47,0,87.99)
  const a=Math.floor(u),b=Math.floor(v),i=a+109*b,L=T.MathUtils.lerp
  return L(L(dem[i],dem[i+1],u-a),L(dem[i+109],dem[i+110],u-a),v-b)-196
}
function canvas(w,h=w){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
}
function texture(ctx){
  const t=new T.CanvasTexture(ctx.canvas)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}
const barriers=new Map()
function barrier(points,name,holes=[]){
  const X=points.map(p=>p[0]),Z=points.map(p=>p[1])
  const b={rings:[points,...holes],name,x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z)}
  for(let i=Math.floor((b.x0-2)/40);i<=Math.floor((b.x1+2)/40);i++)
    for(let j=Math.floor((b.z0-2)/40);j<=Math.floor((b.z1+2)/40);j++){
      const key=i*100+j
      if(!barriers.has(key))barriers.set(key,[])
      barriers.get(key).push(b)
    }
}
export function blocked(x,z,pad=.36,cam=false){
  if(x<-1155||x>845||z<-858||z>745)return 'Campus edge'
  for(const b of barriers.get(Math.floor(x/40)*100+Math.floor(z/40))||[]){
    if(x<b.x0-pad||x>b.x1+pad||z<b.z0-pad||z>b.z1+pad||cam&&b.name==='Water')continue
    let inside=false
    for(const p of b.rings)for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,h]=p[i],[u,v]=p[j],dx=u-a,dz=v-h
      if((h>z)!==(v>z)&&x<a+dx*(z-h)/dz)inside=!inside
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-h)*dz)/(dx*dx+dz*dz||1)))
      if((a+t*dx-x)**2+(h+t*dz-z)**2<pad*pad)return b.name
    }
    if(inside)return b.name
  }
}
const autumn=['#ec6222','#f3981b','#d6381b','#ffbc22','#e74618','#a7a229','#af301f']
export const atlas=canvas(2560)
const streets=ground.filter(([t,,,,,,name])=>t==='road'&&name)
export function streetAt(x,z){
  let best=Infinity,name=''
  for(const [ ,width,p,,,,street] of streets)for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[u,v]=p[i],dx=u-a,dz=v-b
    const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
    const d=(x-a-t*dx)**2+(z-b-t*dz)**2
    if(d<best&&d<(width/2+2)**2){best=d;name=street}
  }
  return name
}
export function buildingAt(x,z,range=26){
  let best=range*range,name='',inside
  for(const [n,,p] of buildings){
    if(!n)continue
    let hit=false
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,b]=p[i],[u,v]=p[j],dx=u-a,dz=v-b
      if((b>z)!==(v>z)&&x<a+dx*(z-b)/dz)hit=!hit
      const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1),d=(a+t*dx-x)**2+(b+t*dz-z)**2
      if(d<best){best=d;name=n}
    }
    if(hit)inside=n
  }
  return inside||name&&`Near ${name}`
}
function landscape(scene){
  const c=canvas(4096),colors={paved:'#aaa59f',woods:'#929545',pitch:'#90ae5a',path:'#ded7c9',road:'#66676b',water:'#51acbe'}
  c.scale(1.6,1.6);c.translate(1280,1280)
  c.fillStyle='#b6b854';c.fillRect(-1280,-1280,2560,2560)
  const path=p=>{c.beginPath();for(const [x,z] of p)c.lineTo(x,z)}
  c.lineJoin='round';c.lineCap='round'
  path([[-25,50],[35,32],[51,86],[-4,106]]);c.fillStyle='#d9c8b5';c.fill()
  for(const v of entrances){
    if(!/Bergeron|Student Centre|Osgoode|Schulich|Scott Library|York Lanes|^York University$/.test(v.name))continue
    c.save();c.translate(v.x,v.z);c.rotate(-v.angle)
    c.fillStyle='#c7c2b7'
    if(v.name==='York University'&&v.dims[1]>50){
      c.beginPath();c.ellipse(0,0,31,19,0,0,7);c.fill()
    }else{
      c.fillRect(-6,-1,12,7);c.fillRect(-2,5,4,7)
    }
    c.restore()
  }
  for(const kind of Object.keys(colors)){
    if(kind==='road')for(const [t,w,p] of ground){
      if(t==='road'){path(p);c.strokeStyle='#c4bfb5';c.lineWidth=w+.95;c.stroke()}
    }
    for(const [t,w,p,road,lanes,one,,surface] of ground){
      if(t!==kind)continue
      path(p);c.fillStyle=c.strokeStyle=colors[t]
      if(!w)c.fill()
      else{
        if(road==='cycleway')c.strokeStyle='#70958a'
        if(surface==='asphalt'&&t==='path')c.strokeStyle='#a09c96'
        c.lineWidth=w;c.stroke()
        if(road==='steps'||(t==='road'&&lanes>1)){
          c.save();c.lineCap='butt'
          if(road==='steps'){c.strokeStyle='#9c948a';c.setLineDash([.38,.45]);c.stroke()}
          else{
            c.lineWidth=.31
            for(let lane=1;lane<lanes;lane++){
              const centre=!one&&lane===Math.ceil(lanes/2)
              c.strokeStyle=centre?'#e9bd62':'#e5e3d8'
              c.setLineDash(centre?[]:[3,5])
              const offset=w*(lane/lanes-.5)
              path(p.map(([x,z],i)=>{
                const [a,b]=p[Math.max(0,i-1)],[u,v]=p[Math.min(p.length-1,i+1)]
                const k=offset/(Math.hypot(u-a,v-b)||1)
                return [x-(v-b)*k,z+(u-a)*k]
              }))
              c.stroke()
            }
          }
          c.restore()
        }
      }
      if(t==='water')barrier(p,'Water')
      if(t==='woods'){
        const X=p.map(a=>a[0]),Z=p.map(a=>a[1]),x0=Math.min(...X),z0=Math.min(...Z)
        for(let x=x0;x<Math.max(...X);x+=8)for(let z=z0;z<Math.max(...Z);z+=8)
          if(c.isPointInPath((x+1280)*1.6,(z+1280)*1.6))trees.push([x+rnd()*6,z+rnd()*6])
      }
    }
  }
  for(const [kind,x,z,angle,w] of data.fixtures){
    if(kind!=='crossing')continue
    c.save();c.translate(x,z);c.rotate(angle);c.fillStyle='#f6f3e7'
    for(let i=.25;i<w-.5;i+=1)c.fillRect(-1.65,i-w/2,3.3,.52)
    c.restore()
  }
  atlas.drawImage(c.canvas,0,0,2560,2560)
  atlas.translate(1280,1280)
  for(const [name,,p,,,,holes] of buildings){
    barrier(p,name||'Building',holes)
    for(const ctx of [atlas,c]){
      ctx.save();if(ctx===c)ctx.translate(4,5)
      ctx.beginPath()
      for(const ring of [p,...holes]){
        ctx.moveTo(...ring[0]);for(const [x,z] of ring)ctx.lineTo(x,z);ctx.closePath()
      }
      ctx.fillStyle=ctx===atlas?'#ac6854':'#44263a48';ctx.fill('evenodd');ctx.restore()
    }
  }
  atlas.textAlign='center';atlas.textBaseline='middle'
  const labelled=new Set()
  for(const [name,,p] of buildings){
    if(!name||labelled.has(name))continue
    const X=p.map(a=>a[0]),Z=p.map(a=>a[1]),w=Math.max(...X)-Math.min(...X),d=Math.max(...Z)-Math.min(...Z)
    if(Math.min(w,d)<16&&Math.max(w,d)<34)continue
    labelled.add(name)
    const short=({'Ignat Kaneff Building - Osgoode Hall Law School':'Osgoode Hall','Bergeron Centre for Engineering Excellence':'Bergeron Centre','Second Student Centre':'Student Centre 2','First Student Centre':'Student Centre','Rob and Cheryl McEwen Graduate Study and Research Building':'McEwen','Health, Nursing and Environmental Studies':'Health Nursing ES','Lorna R. Marsden Honour Court & Welcome Centre':'Marsden Centre','The Joan and Martin Goldfarb Gallery of York University':'Goldfarb Gallery','York University Plant Growth Facility':'Plant Growth','Stephan E. Quinlan Building':'Quinlan','Victor Phillip Dahdaleh Building':'Dahdaleh','Bennett Centre for Student Services':'Bennett Centre','Farquharson Life Sciences':'Farquharson','Steacie Science & Engineering Library':'Steacie Library','Petrie Science & Engineering':'Petrie','Toronto Track & Field Centre':'Track & Field','Allan I. Carswell Astronomical Observatory':'Observatory','Neuroscience Laboratory and Research Building':'Neuroscience','The Pond Road Residence':'Pond Residence','Skennen’kó:wa Gamig':'Skennen’kó:wa','Executive Learning Centre':'Executive Learning'}[name]||name)
    atlas.font='600 8.6px sans-serif'
    const cx=(Math.min(...X)+Math.max(...X))/2,cz=(Math.min(...Z)+Math.max(...Z))/2
    atlas.strokeStyle='#f4ecd8';atlas.lineWidth=2.6;atlas.strokeText(short,cx,cz)
    atlas.fillStyle='#2d2016';atlas.fillText(short,cx,cz)
  }
  atlas.font='600 8.2px sans-serif'
  const seenStreets=new Set()
  for(const [t,w,p,,,,name] of ground){
    if(!name||(t!=='road'&&t!=='path'))continue
    if(seenStreets.has(name))continue
    let longest=0,mid=null,angle=0
    for(let i=1;i<p.length;i++){
      const [a,b]=p[i-1],[u,v]=p[i],l=Math.hypot(u-a,v-b)
      if(l>longest){longest=l;mid=[(a+u)/2,(b+v)/2];angle=Math.atan2(v-b,u-a)}
    }
    if(!mid||longest<55)continue
    seenStreets.add(name)
    atlas.save();atlas.translate(...mid)
    if(Math.abs(angle)>Math.PI/2)angle+=Math.PI
    atlas.rotate(angle)
    atlas.strokeStyle='#3f3b32';atlas.lineWidth=2.4;atlas.strokeText(name,0,-w/2-3.6)
    atlas.fillStyle='#f7efdb';atlas.fillText(name,0,-w/2-3.6)
    atlas.restore()
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(blocked(x,z,1)||sites.some(([,u,v])=>Math.hypot(x-u,z-v)<6)){
      trees.splice(i,1);continue
    }
    c.fillStyle='#46263a45';c.beginPath();c.ellipse(x+2,z+3,4,2.7,.8,0,7);c.fill()
    for(let i=0;i<36;i++){c.fillStyle=pick(autumn);c.fillRect(x+rnd()*10-5,z+rnd()*10-5,.45,.26)}
  }
  for(let i=0;i<80000;i++){
    c.fillStyle=rnd()<.5?'#60263312':'#fffad41c';c.fillRect(rnd()*1650-900,rnd()*1250-600,1+rnd()*4,1.5)
  }
  const grain=canvas(256)
  grain.fillStyle='#fafafa';grain.fillRect(0,0,256,256)
  for(let i=0;i<25000;i++){
    grain.fillStyle=i%2?'#66666655':'#ffffff99'
    grain.fillRect(rnd()*256,rnd()*256,1.5,1.5)
  }
  const aoMap=new T.CanvasTexture(grain.canvas)
  aoMap.wrapS=aoMap.wrapT=T.RepeatWrapping;aoMap.repeat.set(32,32);aoMap.channel=1
  const mat=new T.MeshLambertMaterial({map:texture(c),aoMap})
  for(let x=-1152;x<1024;x+=256)for(let z=-896;z<1024;z+=256){
    const plane=new T.PlaneGeometry(256,256,32,32).rotateX(-Math.PI/2).translate(x,0,z)
    const {position:pos,uv}=plane.attributes
    plane.setAttribute('uv1',uv.clone())
    for(let i=0;i<pos.count;i++){
      pos.setY(i,elevation(pos.getX(i),pos.getZ(i)))
      uv.setXY(i,.5+pos.getX(i)/2560,.5-pos.getZ(i)/2560)
    }
    plane.computeVertexNormals()
    const land=new T.Mesh(plane,mat)
    land.receiveShadow=true;scene.add(land)
  }
}
function detailing(scene){
  const chunks=new Map(),dummy=new T.Object3D(),color=new T.Color()
  function add(x,y,z,w,h,d,angle,tint){
    const key=`${Math.floor(x/130)}:${Math.floor(z/130)}`
    if(!chunks.has(key))chunks.set(key,[])
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=angle;dummy.updateMatrix()
    chunks.get(key).push([dummy.matrix.clone(),tint])
  }
  for(const [kind,x,z] of data.fixtures){
    if(kind==='crossing'||blocked(x,z,0))continue
    const y=elevation(x,z),metal='#3c4850'
    const draw=(a,b,c,w,h,d,tint)=>add(x+a,y+b,z+c,w,h,d,0,tint)
    if(kind==='street_lamp'||kind==='bus_stop'){
      const bus=kind==='bus_stop',h=bus?2.8:5.6
      draw(0,h/2,0,.11,h,.11,metal)
      draw(0,.25,0,.24,.55,.24,metal)
      draw(0,h,0,bus?.46:.72,bus?.75:.16,.36,bus?'#b51b31':metal)
      draw(0,h-.18,0,bus?.48:.58,.19,.37,'#fff6d7')
    }else if(kind==='bench'){
      for(const s of [-1,1])draw(s*.68,.22,0,.11,.44,.53,metal)
      for(let i=0;i<4;i++)draw(0,.47,i*.14-.2,1.85,.08,.12,'#985c39')
      draw(0,.76,-.27,1.85,.34,.08,'#ad7047')
    }else if(kind==='bicycle_parking'){
      for(let i=-1;i<=1;i++){
        for(const s of [-1,1])draw(i*.62,.39,s*.36,.055,.78,.055,metal)
        draw(i*.62,.78,0,.055,.055,.78,metal)
      }
    }else{
      draw(0,.47,0,.56,.94,.56,metal)
      draw(0,.94,0,.6,.13,.6,kind==='recycling'?'#297697':'#232a30')
    }
  }
  return {add,finish(){
    const geo=new T.BoxGeometry(),mat=new T.MeshLambertMaterial()
    for(const items of chunks.values()){
      const mesh=new T.InstancedMesh(geo,mat,items.length)
      items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))})
      mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
    }
  }}
}
function facade(type){
  const c=type===4?canvas(1024,512):canvas(256,128)
  const fill=(s,...a)=>{c.fillStyle=s;c.fillRect(...a)}
  fill(['#c3a07e','#914d39','#b7b3a9','#55798a','#72a0b4','#9a7359','#dbb675','#3e464c','#cab89b','#8b442c','#aa9f91','#9a948b'][type],0,0,256,128)
  if([0,1,6].includes(type))for(let y=0;y<128;y+=4){
    fill('#fff3db40',0,y,256,.7)
    for(let x=y%8?0:6;x<256;x+=12)fill('#fff3db40',x,y,.65,4)
  }
  if(type===10||type===11){
    fill(type===10?'#2a3239':'#726f69',0,22,256,82)
    for(let x=0;x<256;x+=16)fill('#ffffff2a',x,22,1,82)
  }else if(type===4){
    for(let y=0;y<512;y+=64)for(let x=(y/64%2)*32-128;x<1024;x+=64){
      for(const d of [0,64]){
        c.beginPath();c.moveTo(x+32+d/2,y+d);c.lineTo(x+d/2,y+64-d);c.lineTo(x+64+d/2,y+64-d);c.closePath()
        const g=c.createLinearGradient(x,y,x+22,y+64)
        g.addColorStop(0,pick(['#aac7d7','#618896','#dbe6eb','#648eab','#91bacc','#354e68']))
        g.addColorStop(1,pick(['#708e9e','#294761','#c5d1db','#46708c','#91aec0']))
        c.fillStyle=g;c.fill();c.strokeStyle='#dbe4ec';c.stroke()
      }
    }
  }else{
    const glass=[3,5,7].includes(type)
    for(let i=0;i<4;i++){
      const x=i*64,w=glass?62:type===8?64:44,h=glass?123:type===8?62:75,y=glass?1:22
      fill('#3b3840',x,y,w,h)
      const g=c.createLinearGradient(0,y,0,y+h)
      g.addColorStop(0,'#87aabd');g.addColorStop(.72,'#425d72');g.addColorStop(1,'#29374a')
      fill(g,x+2,y+5,w-4,h-8)
      fill('#dbe4db99',x+w*.5,y,2,h);fill('#bfc2b9',x,y+h*.72,w,2)
      if(type===8)fill('#635544',x,19,5,70)
      if(type===9)fill('#713d2d',x,0,14,128)
      if(type===7)fill('#bac3c5',x,0,3,128)
    }
    fill('#f1dbbc',0,0,256,5);fill('#44293470',0,5,256,4)
    if(type===6)fill('#fff1d3',0,106,256,5)
  }
  const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping
  if(type===4)map.repeat.set(.25,.25)
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
function finishFor(name,kind,material){
  if(name.includes('Bergeron'))return 4
  if(name.includes('Second Student'))return 5
  if(name==='Vari Hall')return 6
  if(name.includes('Schulich'))return 8
  if(name==='Pioneer Village')return 9
  if(kind==='parking'||name.includes('Parking Garage'))return 10
  if(kind==='garage'||kind==='industrial')return 11
  if(name==='York University'||material==='glass'||/Kaneff Tower|Life Sciences Building|McEwen|Continuing Studies/.test(name))return 3
  if(/Ross Building|Scott Library|Central Square|Osgoode|Curtis Lecture/.test(name))return 7
  if(material==='brick'||/Student Centre|York Lanes|College|Residence|House|Barn/.test(name))return 1
  if(material==='concrete'||kind==='university'||kind==='apartments')return 2
  return 0
}
function architecture(scene){
  const detail=detailing(scene)
  const mats=Array.from({length:12},(_,i)=>facade(i)),batches=new Map()
  const bases=buildings.map(([,,p])=>p.reduce((s,[x,z])=>s+elevation(x,z),0)/p.length)
  function volume(p,y,h,low,type,floors,holes=[],trim=false){
    const [x,z]=p[0],key=`${Math.floor(x/250)}:${Math.floor(z/250)}`
    if(!batches.has(key))batches.set(key,Array.from({length:13},()=>[]))
    const batch=batches.get(key)
    const points=ring=>ring.map(([x,z])=>new T.Vector2(x,-z))
    const shape=new T.Shape(points(p))
    shape.holes=holes.map(r=>new T.Path(points(r)))
    const roof=new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,y+h,0)
    batch[12].push(roof)
    const v=[],uv=[]
    for(const ring of [p,...holes])for(let i=0;i<ring.length;i++){
      const [a,b]=ring[i],[u,w]=ring[(i+1)%ring.length],len=Math.hypot(a-u,b-w)
      const bays=Math.max(1,Math.round(len/(type===7?3.45:type===4?2.8:2.25))),width=bays/4
      const bottom=low*floors/h
      v.push(a,y+low,b,u,y+low,w,a,y+h,b,u,y+low,w,u,y+h,w,a,y+h,b)
      uv.push(0,bottom,width,bottom,0,floors,width,bottom,width,floors,0,floors)
      if(!trim||len<.5)continue
      const angle=-Math.atan2(w-b,u-a)
      const band=(level,height,depth,c)=>detail.add((a+u)/2,y+level,(b+w)/2,len+.06,height,depth,angle,c)
      band(h,.34,.52,type===4?'#dce6ea':'#b8b4a9')
      if(type===7||type===8||type===6||type===10){
        for(let j=1;j<=floors;j++)band(j*h/floors-.36,type===7?.93:.48,type===7?.98:.7,type===8?'#c7b392':'#b5b2a9')
      }
      if(type===4)band(4.05,.65,.85,'#3c4b58')
      if(type===5||type===7||type===6||type===3){
        for(let j=0;j<bays;j++){
          const t=j/bays,cedar=type===5,grid=type===7
          detail.add(a+t*(u-a),y+h*(cedar?.71:.5),b+t*(w-b),cedar?.19:grid?.48:type===6?.29:.085,h*(cedar?.5:1),cedar?1.45:grid?.92:.32,angle,cedar?'#cb8e4b':grid?'#c3bdb1':type===6?'#c9bba6':'#72828c')
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
    batch[type].push(geo)
  }
  const heights=buildings.map(([name,height])=>({'Ross Building':30,'Second Student Centre':17,'Bergeron Centre for Engineering Excellence':20,'Pioneer Village':7,'Kaneff Tower':10.8,'York Lanes':7.2}[name]||height))
  buildings.forEach(([name,,p,kind,material,floors,holes],i)=>{
    const type=finishFor(name,kind,material),h=heights[i]
    if(name==='Kaneff Tower')floors=3
    if(name==='Pioneer Village')floors=1
    if(type===4){
      volume(p,bases[i],4,-6,3,1,holes)
      volume(p,bases[i],h,4,4,5,holes,true)
    }else volume(p,bases[i],h,-6,type,floors,holes,!!name)
  })
  for(const [p,h,low,material,canopy,id] of data.parts){
    const [name,, ,kind]=buildings[id]||[]
    if(!canopy&&(name==='Ross Building'||name==='Vari Hall'||h<=(heights[id]||0)))continue
    const y=bases[id]??elevation(...p[0])
    const bottom=canopy?low:Math.max(low||-5,heights[id]||-5)
    volume(p,y,h,bottom,canopy?11:finishFor(name||'',kind,material),Math.max(1,Math.round(h/3.6)))
    if(canopy)for(const [x,z] of p)detail.add(x,y+low/2,z,.18,low,.18,0,'#525d60')
  }
  detail.finish()
  mats.push(new T.MeshLambertMaterial({color:0x92837c,side:T.DoubleSide}))
  for(const batch of batches.values())batch.forEach((arr,i)=>{
    if(!arr.length)return
    const mesh=new T.Mesh(mergeGeometries(arr),mats[i]);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
  })
}
function forest(scene){
  const dummy=new T.Object3D(),color=new T.Color()
  const chunks=new Map()
  for(const [x,z] of trees){
    const id=`${Math.floor(x/145)}:${Math.floor(z/145)}`
    if(!chunks.has(id))chunks.set(id,[])
    chunks.get(id).push([x,z])
  }
  const bark=new T.CylinderGeometry(.12,.32,1,6),crown=new T.DodecahedronGeometry(1)
  const wood=new T.MeshLambertMaterial({color:'#624032'}),leaf=new T.MeshLambertMaterial({flatShading:true})
  for(const pts of chunks.values()){
    const stems=new T.InstancedMesh(bark,wood,pts.length),tops=new T.InstancedMesh(crown,leaf,pts.length*6)
    pts.forEach(([x,z],i)=>{
      const y=elevation(x,z),s=.65+rnd()*.76
      dummy.position.set(x,y+2*s-.3,z);dummy.scale.set(s,s*5,s);dummy.rotation.set(0,0,0);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix)
      const base=pick(autumn)
      for(let j=0;j<6;j++){
        const a=j*1.26,top=j===5
        dummy.position.set(x+(top?0:Math.cos(a)*1.65*s),y+s*(top?8:5+rnd()*1.4),z+(top?0:Math.sin(a)*1.65*s))
        dummy.rotation.set(rnd(),a,rnd());dummy.scale.set(2.3*s,2.8*s,2.2*s);dummy.updateMatrix()
        tops.setMatrixAt(i*6+j,dummy.matrix);tops.setColorAt(i*6+j,color.set(base).offsetHSL(rnd()*.038,0,top?.1:rnd()*.09-.06))
      }
    })
    tops.castShadow=stems.castShadow=true;scene.add(tops,stems)
  }
}
export function part(parent,geo,color,x,y,z){
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({color}))
  m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
}
export const box=(p,c,x,y,z,w,h,d)=>part(p,new T.BoxGeometry(w,h,d),c,x,y,z)
export const tube=(p,c,x,y,z,r,h,n=24)=>part(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)
function label(parent,text,x,y,z,w,h,angle,color='#ab202a'){
  const c=canvas(1024,160)
  c.fillStyle=color;c.fillRect(0,0,1024,160)
  c.fillStyle='white';c.font='600 82px sans-serif';c.textAlign='center';c.fillText(text,512,110,950)
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(c),side:T.DoubleSide}))
  m.position.set(x,y,z);m.rotation.y=angle;parent.add(m)
}
function landmarks(scene){
  const group=(x,z,a=0)=>{
    const g=new T.Group();g.position.set(x,elevation(x,z),z);g.rotation.y=a;scene.add(g);return g
  }
  const hall=group(-44.05,82.98,1.89)
  hall.scale.set(.93,1,.93)
  for(const v of entrances){
    const g=group(v.x,v.z,v.angle)
    const principal=/Bergeron|Student Centre|Osgoode|Schulich|Scott Library|York Lanes/.test(v.name)
    if(principal){
      const trim=v.name.includes('Second')?'#ad7946':'#414951'
      box(g,trim,0,3.7,1.35,8.6,.28,3.45)
      box(g,'#ede7d9',0,3.54,1.35,8.3,.08,3.3)
      for(const s of [-1,1]){
        box(g,trim,s*3.73,1.6,2.6,.19,4,.19)
        box(g,'#345366',s*2.25,1.52,.12,2.15,3.54,.22)
        for(let i=1;i<=3;i++)box(g,'#b0b8b7',s*1.1*i,1.6,.26,.08,3.52,.08)
        box(g,'#e3e3db',s*2.25,2.55,.26,2.2,.1,.09)
      }
    }
    box(g,'#223342',0,1.26,.06,2.32,2.72,.22)
    box(g,'#efe1c9',0,2.74,.44,2.8,.13,1.1)
    label(g,v.name,0,principal?3.72:3.15,principal?3.1:.36,Math.min(7,Math.max(3,v.name.length*.18)),.63,0)
    const door=new T.Group()
    door.position.set(-1.04,0,.21);g.add(door)
    box(door,'#547486',1.04,1.26,0,2.08,2.5,.08)
    box(door,'#e9d1a2',1.9,1.12,.08,.055,.6,.09)
    v.door=door;v.group=g
  }
  const roofHeight=ross.outline.reduce((sum,[x,z])=>sum+elevation(x,z),0)/ross.outline.length+30
  ross.roofHeight=roofHeight
  for(let i=0;i<ross.outline.length;i++){
    const [x,z]=ross.outline[i],[u,v]=ross.outline[(i+1)%ross.outline.length]
    box(scene,'#d8c5ae',(x+u)/2,roofHeight+.44,(z+v)/2,Math.hypot(u-x,v-z),.9,.24).rotation.y=-Math.atan2(v-z,u-x)
  }
  const hut=group(-100,108,.31);hut.position.y=roofHeight
  box(hut,'#d1bda5',0,1.6,0,5,3.2,4)
  box(hut,'#324656',0,1.23,2.05,1.9,2.46,.16)
  label(hut,'ROSS   /   LIFT',0,2.8,2.11,2.9,.46,0)
  const rotunda=data.parts.find(([,h,,,,id])=>h===18&&buildings[id]?.[0]==='Vari Hall')
  if(rotunda)barrier(rotunda[0],'Vari Hall')
  barrier([[55,14.5],[57,14.5],[57,15.5],[55,15.5]],'Hot dog stand')
  tube(hall,'#dcb474',0,7,0,14.6,16,64)
  for(let j=0;j<10;j++)tube(hall,'#b8b2a4',0,1.1+j*1.43,0,14.65,.32,64)
  tube(hall,'#354559',0,16,0,14.9,2.6,64)
  tube(hall,'#1f2837',0,17.6,0,15.1,.65,64)
  part(hall,new T.ConeGeometry(14.9,5,48),'#407776',0,20.4,0)
  for(let i=-11;i<=11;i++)box(hall,'#96b9c4',Math.sin(i*.114)*14.9,16,Math.cos(i*.114)*14.9,.14,2.4,.14)
  box(hall,'#f8e0bc',0,6,14.5,10,12,1)
  box(hall,'#354856',0,3.98,15.05,5.8,8,.2)
  for(let j=-2;j<=2;j++)box(hall,'#a4b3ba',j*1.4,4,15.2,.1,8,.12)
  for(let j=1;j<5;j++)box(hall,'#a4b3ba',0,j*1.55,15.2,5.8,.1,.12)
  label(hall,'VARI HALL',0,10,15.1,7,1.25,0,'#9e8969')
  for(const s of [-1,1]){
    box(hall,'#bcb6ab',s*4.7,5.5,15,.72,11.5,1.33)
    box(hall,'#726d63',s*4.7,.48,15,.92,1,1.5)
  }
  box(hall,'#beb9ae',0,8.32,15.5,10.7,.4,1.96)
  const paving=canvas(1024)
  paving.fillStyle='#bda995';paving.fillRect(0,0,1024,1024)
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){
    paving.fillStyle=i%8&&j%8?pick(['#d9c7b4','#dacbbb','#d3c3b1']):'#aa9381'
    paving.fillRect(i*32,j*32,31,31)
  }
  const slab=new T.PlaneGeometry(56,40,56,40).rotateX(-Math.PI/2).rotateY(.31).translate(-2,0,70)
  const pos=slab.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,elevation(pos.getX(i),pos.getZ(i))+.035)
  const plaza=new T.Mesh(slab,new T.MeshLambertMaterial({map:texture(paving)}))
  plaza.receiveShadow=true;scene.add(plaza)
  const fountain=group(8.3,67.5)
  tube(fountain,'#b99e84',0,0,0,3.2,.72,48)
  tube(fountain,'#5dcadb',0,.37,0,2.91,.06,48)
  tube(fountain,'#705548',0,.43,0,1,.36)
  const jets=[]
  for(let j=0;j<14;j++){
    const a=j*Math.PI/7
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(0,.55,0),new T.Vector3(Math.cos(a)*.48,4+j%3,Math.sin(a)*.48),new T.Vector3(Math.cos(a)*2.4,.35,Math.sin(a)*2.4))
    jets.push(part(fountain,new T.TubeGeometry(curve,18,.045,5,false),'#b6eafa',0,0,0))
  }
  const cart=group(56,15)
  box(cart,'#b72220',0,.65,0,2,1,.98)
  box(cart,'#ded3bc',0,1.18,0,2.1,.1,1)
  tube(cart,'#362736',0,1.9,0,.038,1.7)
  for(let i=0;i<12;i++)part(cart,new T.ConeGeometry(1.62,.65,1+2,1,true,i*Math.PI/6,Math.PI/6),i%2?'#ffcd46':'#da2626',0,2.68,0)
  for(const s of [-1,1])tube(cart,'#262634',s*.72,.29,.5,.29,.14).rotation.x=Math.PI/2
  label(cart,'HOT DOGS',0,.78,.501,1.82,.49,0)
  const station=group(240,-4,.32)
  const shell=new T.SphereGeometry(1,88,32)
  const vertices=shell.attributes.position
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),z=vertices.getZ(i)
    vertices.setXYZ(i,22*x-8*z*z,8.35+vertices.getY(i)*.84-2.7*z*z-1.3*x+1.1*x*x,34*z)
  }
  shell.computeVertexNormals()
  part(station,shell,'#d6e2eb',0,0,0)
  box(station,'#c3ccd2',9.5,3.6,-16,.55,7.6,.55).rotation.x=-.42
  box(station,'#b32230',-13,2.1,9.5,.6,4.2,.6)
  label(station,'TTC',-13.32,3.4,9.5,1.8,.55,-Math.PI/2,'#b32230')
  for(const s of [-1,1])for(const d of [-1,1]){
    box(station,'#e3e2dd',-15,3.7,s*12+d*1.63,.46,8.7,.52).rotation.x=d*.42
  }
  for(let i=-8;i<=8;i++)for(const s of [-1,1]){
    const z=i*3
    box(station,'#8796a1',-14,8.35-.0023*z*z,z,.16,.23,12).rotation.set(.07*z/12,s*.73,0,'YXZ')
  }
  for(let i=-10;i<=10;i++){
    const x=-12+Math.abs(i)*.36
    if(Math.abs(i)<2)continue
    const h=8.5-.015*i*i
    const pane=box(station,'#7192a5',x,h/2-.1,i*2.1,.17,h,2.07)
    pane.material.transparent=true;pane.material.opacity=.65
    box(station,'#e3edf3',x-.15,h/2-.1,i*2.1,.15,h,.09)
  }
  label(station,'1    York University',-12.4,4.35,0,12,1.1,-Math.PI/2,'#252b34')
  for(const v of venues.filter(v=>v.name==='Pioneer Village')){
    const pv=group(v.x,v.z,v.angle)
    box(pv,'#a54a2c',0,7,0,17,1.15,10).rotation.z=.13
    for(const s of [-1,1]){
      box(pv,'#ad5131',s*5,3.2,.6,2.1,8,6).rotation.z=s*.24
      box(pv,'#ce3428',s*3.35,3,.45,.35,6,1.4)
    }
    label(pv,'1    Pioneer Village',0,5.45,1.5,8,1,0,'#252b34')
  }
  for(const [text,x,z,a] of [['THE BREAK ROOM',7,7.5,-.31]]){
    const g=group(x,z,a)
    box(g,'#45414a',0,1.2,0,.16,2.5,.18);label(g,text,0,2.5,.11,6,.95,0,text.startsWith('THE')?'#51264a':'#b32230')
  }
  for(const [x,z] of [[-4,62],[0,77],[18,76],[12,52],[-16,65],[-10,87]]){
    const pole=group(x,z,1.89)
    tube(pole,'#40363a',0,2.6,0,.072,5.2,8)
    part(pole,new T.SphereGeometry(.22,8,6),'#fff7d5',0,5.27,0)
    box(pole,'#ae1820',.56,3.7,0,1,1.85,.04)
    label(pole,'Y',.56,3.7,.025,.83,.9,0)
  }
  for(const [x,z] of [[-343,281],[-340,283],[-346,284],[-337,282]]){
    const goose=group(x,z,rnd()*6)
    part(goose,new T.SphereGeometry(.26,10,6),'#7d6450',0,.25,0).scale.set(1,.8,1.7)
    tube(goose,'#212031',0,.51,.32,.064,.53,8)
    tube(goose,'#212031',0,.81,.38,.114,.17,8)
    box(goose,'#fff6ea',0,.78,.41,.23,.064,.09)
    box(goose,'#352434',0,.8,.54,.09,.05,.16)
  }
  return jets
}
function pedestrians(scene){
  const routes=[[-12,59,0,85],[-13,81,0,59],[5,73,18,86],[13,53,-6,61],[21,56,26,69],[1,13,27,6],[36,29,68,20]]
  for(const [type,,pts] of ground){
    if(type!=='path')continue
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[u,v]=pts[i],d=Math.hypot(x-u,z-v)
      if(d<16||d>75||rnd()>.24||blocked((x+u)/2,(z+v)/2))continue
      routes.push([x,z,u,v])
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),routes.length*5)
  mesh.frustumCulled=false;scene.add(mesh)
  const dummy=new T.Object3D(),color=new T.Color()
  const students=routes.map(([x,z,u,v])=>({x,z,dx:u-x,dz:v-z,d:Math.hypot(u-x,v-z),shirt:pick(['#981f2a','#f3e1b8','#34496f','#227366','#c5841f']),skin:pick(['#ac7651','#f1ba86','#865849'])}))
  return (p,t)=>{
    let n=0
    for(const [i,s] of students.entries()){
      if(Math.hypot(p.x-s.x,p.z-s.z)>125)continue
      const f=(t*1.36/s.d+i*.31)%2,b=1-Math.abs(1-f)
      const x=s.x+s.dx*b,z=s.z+s.dz*b,y=elevation(x,z)
      if(blocked(x,z))continue
      const a=Math.atan2(s.dx,s.dz)+(f>1?Math.PI:0)
      function block(col,h,w,l,d,offset=0,angle=0){
        dummy.rotation.set(angle,a,0,'YXZ')
        dummy.scale.set(w,l,d)
        dummy.position.set(x+Math.cos(a)*offset-Math.sin(a)*angle*.29,y+h,z-Math.sin(a)*offset-Math.cos(a)*angle*.29)
        dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);mesh.setColorAt(n++,color.set(col))
      }
      block(s.shirt,1,.6,.74,.34)
      block(s.skin,1.55,.4,.4,.39)
      block('#322328',1.73,.43,.16,.44)
      for(const side of [-1,1])block('#293143',.34,.2,.69,.24,side*.13,side*.55*Math.cos(6*t+i))
    }
    mesh.count=n;mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
}
export function makeWorld(scene){
  landscape(scene);architecture(scene);forest(scene)
  const jets=landmarks(scene)
  const sun=new T.DirectionalLight('#ffdfad',2.25),sky=new T.HemisphereLight('#fffaff','#ffd6bb',1.62)
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:5,far:210})
  sun.shadow.normalBias=.07;scene.add(sun,sky,sun.target)
  scene.fog=new T.FogExp2('#ffe9ce',.0045)
  const skyMap=canvas(2048,1024),g=skyMap.createLinearGradient(0,240,0,520)
  g.addColorStop(0,'#388add');g.addColorStop(.7,'#99d5ff');g.addColorStop(1,'#ffe9ce')
  skyMap.fillStyle=g;skyMap.fillRect(0,0,2048,1024)
  for(let j=0;j<50;j++){
    const x=rnd()*2048,y=260+rnd()*230
    for(let k=0;k<18;k++){
      skyMap.fillStyle='#fff9ed73';skyMap.beginPath();skyMap.ellipse(x+100*rnd(),y-rnd()*12,10+rnd()*40,2+rnd()*10,0,0,7);skyMap.fill()
    }
  }
  const dome=new T.Mesh(new T.SphereGeometry(470,48,32),new T.MeshBasicMaterial({map:texture(skyMap),side:T.BackSide,fog:false}))
  scene.add(dome)
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(.14,.09),new T.MeshBasicMaterial({side:T.DoubleSide}),180)
  const dummy=new T.Object3D()
  for(let i=0;i<180;i++)leaves.setColorAt(i,new T.Color(pick(autumn)))
  scene.add(leaves)
  const staticMeshes=scene.children.filter(m=>m.isMesh&&m!==leaves&&m!==dome)
  for(const m of staticMeshes){
    if(m.isInstancedMesh)m.computeBoundingSphere()
    else m.geometry.computeBoundingSphere()
  }
  const walk=pedestrians(scene)
  return (p,t,evening)=>{
    walk(p,t)
    for(const m of staticMeshes){
      const sphere=m.boundingSphere??m.geometry.boundingSphere
      m.visible=(sphere.center.x+m.position.x-p.x)**2+(sphere.center.z+m.position.z-p.z)**2<(sphere.radius+(m.isInstancedMesh?245:395))**2
    }
    for(const v of entrances)v.group.visible=(p.x-v.x)**2+(p.z-v.z)**2<85**2
    dome.position.copy(p);dome.rotation.y=t*.003
    dome.material.color.set(evening?'#ffa97c':'#ffffff')
    scene.fog.color.set(evening?'#ffab83':'#ffe9ce')
    sky.intensity=evening?1:1.62;sun.color.set(evening?'#ff9759':'#ffdfad')
    sun.position.copy(p).add(new T.Vector3(64,evening?29:78,36));sun.target.position.copy(p)
    jets.forEach((m,i)=>m.scale.y=.85+.32*Math.sin(t*4+i*4))
    leaves.position.copy(p)
    for(let i=0;i<180;i++){
      dummy.position.set((i*71.34+t*1.36)%26-13,10-(i*3.91+t*1.2)%11,(i*3.11)%26-13+Math.sin(t+i))
      dummy.rotation.set(i+t*2,t+i,i*3+t);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)
    }
    leaves.instanceMatrix.needsUpdate=true
  }
}
