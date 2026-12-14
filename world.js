import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import data from './map.json'

export const sites=[
  ['Vari Hall',18,61,-1.86,'Raise your fork!'],
  ['First Student Centre',14,17,-.32,'Play at the Break Room'],
  ['Hot dog stand',52,21,.32,'Grab a hot dog'],
  ['York University Station',207,7,1.24,'Take a campus express'],
  ['Schulich',293,49,1.35,'Pitch a startup'],
  ['Second Student Centre',-23,221,-2.84,'Visit the Break Cafe'],
  ['Osgoode Hall',-113,296,2.83,'Make your case'],
  ['Bergeron Centre',-287,224,0,'Lead the Lassonde chant'],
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
export const entrances=[...venues,extraDoor('Vari Hall',-21.65,77.24,1.89),extraDoor('York Lanes',115,-29,.305),
  extraDoor('York University',237,22,-1.24),extraDoor('First Student Centre',8,6.25,.31)]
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
function barrier(points,name){
  const X=points.map(p=>p[0]),Z=points.map(p=>p[1])
  const b={points,name,x0:Math.min(...X),x1:Math.max(...X),z0:Math.min(...Z),z1:Math.max(...Z)}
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
    const p=b.points
    for(let i=0,j=p.length-1;i<p.length;j=i++){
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
function landscape(scene){
  const c=canvas(4096),colors={paved:'#d9c7ad',woods:'#929545',road:'#858083',pitch:'#90ae5a',path:'#eed8bb',water:'#51acbe'}
  c.scale(1.6,1.6);c.translate(1280,1280)
  c.fillStyle='#b6b854';c.fillRect(-1280,-1280,2560,2560)
  const path=p=>{c.beginPath();for(const [x,z] of p)c.lineTo(x,z)}
  c.lineJoin='round';c.lineCap='round'
  for(const kind of Object.keys(colors)){
    for(const [t,w,p] of ground){
      if(t!==kind)continue
      path(p);c.fillStyle=c.strokeStyle=colors[t]
      if(!w)c.fill()
      else{c.lineWidth=w;c.stroke()}
      if(t==='water')barrier(p,'Water')
      if(t==='woods'){
        const X=p.map(a=>a[0]),Z=p.map(a=>a[1]),x0=Math.min(...X),z0=Math.min(...Z)
        for(let x=x0;x<Math.max(...X);x+=8)for(let z=z0;z<Math.max(...Z);z+=8)
          if(c.isPointInPath((x+1280)*1.6,(z+1280)*1.6))trees.push([x+rnd()*6,z+rnd()*6])
      }
    }
  }
  path([[-25,50],[35,32],[51,86],[-4,106]]);c.fillStyle='#e9ceb0';c.fill()
  for(let i=0;i<21;i++){
    c.fillStyle='#bfa68d';c.fillRect(-10+i*2,54,0.12,32)
  }
  atlas.drawImage(c.canvas,0,0,2560,2560)
  atlas.translate(1280,1280)
  for(const [name,,p] of buildings){
    barrier(p,name||'Building')
    atlas.beginPath();for(const [x,z] of p)atlas.lineTo(x,z)
    atlas.fillStyle='#ac6854';atlas.fill()
    c.save();c.translate(4,5);path(p);c.fillStyle='#44263a48';c.fill();c.restore()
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
  const mat=new T.MeshLambertMaterial({map:texture(c)})
  for(let x=-1152;x<1024;x+=256)for(let z=-896;z<1024;z+=256){
    const plane=new T.PlaneGeometry(256,256,32,32).rotateX(-Math.PI/2).translate(x,0,z)
    const {position:pos,uv}=plane.attributes
    for(let i=0;i<pos.count;i++){
      pos.setY(i,elevation(pos.getX(i),pos.getZ(i)))
      uv.setXY(i,.5+pos.getX(i)/2560,.5-pos.getZ(i)/2560)
    }
    plane.computeVertexNormals()
    const land=new T.Mesh(plane,mat)
    land.receiveShadow=true;scene.add(land)
  }
}
function facade(type){
  const c=canvas(256,128)
  const fill=(s,...a)=>{c.fillStyle=s;c.fillRect(...a)}
  fill(['#d7a975','#aa6147','#d0c7b7','#55798a','#72a0b4','#9a7359','#e5ba76'][type],0,0,256,128)
  if(type===4){
    for(let x=0;x<256;x+=64)for(let y=0;y<128;y+=64){
      for(const d of [0,64]){
        c.beginPath();c.moveTo(x+d,y+d);c.lineTo(x+64,y);c.lineTo(x,y+64)
        c.fillStyle=pick(['#a7c9d2','#508197','#d9e6eb','#628998','#87b6c7','#334d62']);c.fill();c.strokeStyle='#eff6ff';c.stroke()
      }
    }
  }else{
    const glass=type===3||type===5
    for(let i=0;i<4;i++){
      const x=i*64,w=glass?62:44,h=glass?123:75,y=glass?1:22
      fill('#3b3840',x,y,w,h)
      const g=c.createLinearGradient(0,y,0,y+h)
      g.addColorStop(0,'#87aabd');g.addColorStop(.72,'#425d72');g.addColorStop(1,'#29374a')
      fill(g,x+2,y+5,w-4,h-8)
      fill('#dbe4db99',x+w*.5,y,2,h);fill('#bfc2b9',x,y+h*.72,w,2)
      if(type===5)fill('#e1ac68',x,0,8,128)
    }
    fill('#f1dbbc',0,0,256,5);fill('#44293470',0,5,256,4)
    if(type===6)fill('#fff1d3',0,106,256,5)
  }
  const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
function architecture(scene){
  const mats=Array.from({length:7},(_,i)=>facade(i)),batches=new Map()
  for(const [name,height,p] of buildings){
    const [x,z]=p[0],key=`${Math.floor(x/250)}:${Math.floor(z/250)}`
    if(!batches.has(key))batches.set(key,Array.from({length:8},()=>[]))
    const batch=batches.get(key)
    const type=name.includes('Bergeron')?4:name.includes('Second Student')?5:name==='Vari Hall'?6:
      name==='York University'||name.includes('Schulich')?3:name.includes('Osgoode')||name.includes('Ross')?2:
      name.includes('First Student')?1:pick([0,1,2])
    const h=name==='Ross Building'?30:type===4?20:type===5?17:name==='Pioneer Village'?7:height
    const y=p.reduce((s,[x,z])=>s+elevation(x,z),0)/p.length
    const roof=new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2).translate(0,y+h,0)
    batch[7].push(roof)
    const v=[],uv=[]
    for(let i=0;i<p.length;i++){
      const [a,b]=p[i],[u,w]=p[(i+1)%p.length],width=Math.max(.25,Math.round(Math.hypot(a-u,b-w)/8*4)/4)
      const floors=Math.max(1,Math.round(h/4))
      v.push(a,y-6,b,u,y-6,w,a,y+h,b,u,y-6,w,u,y+h,w,a,y+h,b)
      uv.push(0,-6*floors/h,width,-6*floors/h,0,floors,width,-6*floors/h,width,floors,0,floors)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
    batch[type].push(geo)
  }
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
  const hall=group(-36,82,1.89)
  for(const v of entrances){
    const g=group(v.x,v.z,v.angle)
    box(g,'#223342',0,1.26,.06,2.32,2.72,.22)
    box(g,'#efe1c9',0,2.74,.44,2.8,.13,1.1)
    label(g,v.name,0,3.15,.36,Math.min(7,Math.max(3,v.name.length*.18)),.63,0)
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
  barrier(Array.from({length:36},(_,i)=>[-36+14.8*Math.cos(i*Math.PI/18),82+14.8*Math.sin(i*Math.PI/18)]),'Vari Hall')
  barrier([[55,14.5],[57,14.5],[57,15.5],[55,15.5]],'Hot dog stand')
  tube(hall,'#e5ad66',0,7,0,14.6,16,64)
  for(let j=0;j<10;j++)tube(hall,'#fff0d4',0,1.1+j*1.43,0,14.65,.38,64)
  tube(hall,'#354559',0,16,0,14.9,2.6,64)
  tube(hall,'#1f2837',0,17.6,0,15.1,.65,64)
  part(hall,new T.ConeGeometry(10,3,36),'#588085',0,19.1,0)
  for(let i=-11;i<=11;i++)box(hall,'#96b9c4',Math.sin(i*.114)*14.9,16,Math.cos(i*.114)*14.9,.14,2.4,.14)
  box(hall,'#f8e0bc',0,6,14.5,10,12,1)
  box(hall,'#354856',0,3.98,15.05,5.8,8,.2)
  for(let j=-2;j<=2;j++)box(hall,'#a4b3ba',j*1.4,4,15.2,.1,8,.12)
  for(let j=1;j<5;j++)box(hall,'#a4b3ba',0,j*1.55,15.2,5.8,.1,.12)
  label(hall,'VARI HALL',0,10,15.1,7,1.25,0,'#b49a78')
  const fountain=group(8.3,67.5)
  tube(fountain,'#b99e84',0,0,0,3.2,.72,48)
  tube(fountain,'#5dcadb',0,.37,0,2.91,.06,48)
  tube(fountain,'#705548',0,.43,0,1,.36)
  const jets=[]
  for(let j=0;j<14;j++){
    const m=tube(fountain,'#ddfaff',Math.cos(j*2)*.3,1.8,Math.sin(j*2)*.3,.085,3.3,5)
    m.rotation.z=Math.cos(j)*.1;jets.push(m)
  }
  const cart=group(56,15)
  box(cart,'#b72220',0,.65,0,2,1,.98)
  box(cart,'#ded3bc',0,1.18,0,2.1,.1,1)
  tube(cart,'#362736',0,1.9,0,.038,1.7)
  for(let i=0;i<12;i++)part(cart,new T.ConeGeometry(1.62,.65,1+2,1,true,i*Math.PI/6,Math.PI/6),i%2?'#ffcd46':'#da2626',0,2.68,0)
  for(const s of [-1,1])tube(cart,'#262634',s*.72,.29,.5,.29,.14).rotation.x=Math.PI/2
  label(cart,'HOT DOGS',0,.78,.501,1.82,.49,0)
  const station=group(240,-4,.32)
  const canopy=part(station,new T.SphereGeometry(1,64,16),'#dbe4ec',0,8,0)
  canopy.scale.set(22,1.05,34);canopy.rotation.z=.085
  for(const s of [-1,1])for(const d of [-1,1])box(station,'#e3e2dd',-8,3,s*12+d*1.5,.5,8,.55).rotation.x=d*.42
  for(let i=-10;i<=10;i++){
    const span=32*Math.sqrt(1-(i/11)**2)
    box(station,'#8796a1',i*1.9,6.9+i*.16,0,.16,.16,span*2)
  }
  for(let i=-10;i<=10;i++){
    const x=-12+Math.abs(i)*.36
    box(station,'#7192a5',x,2.85,i*2.1,.17,5.9,2.07)
    box(station,'#e3edf3',x-.15,2.85,i*2.1,.15,5.9,.09)
  }
  label(station,'1    York University',-12.4,4.9,0,15,1.3,-Math.PI/2,'#252b34')
  for(const v of venues.filter(v=>v.name==='Pioneer Village')){
    const pv=group(v.x,v.z,v.angle)
    box(pv,'#a54a2c',0,7,0,17,1.15,10).rotation.z=.13
    for(const s of [-1,1]){
      box(pv,'#ad5131',s*5,3.2,.6,2.1,8,6).rotation.z=s*.24
      box(pv,'#ce3428',s*3.35,3,.45,.35,6,1.4)
    }
    label(pv,'1    Pioneer Village',0,5.45,1.5,8,1,0,'#252b34')
  }
  for(const [text,x,z,a] of [['THE BREAK ROOM',7,7.5,-.31],['BERGERON CENTRE',-286,210,0],['SECOND STUDENT CENTRE',-27,233,2.84],['OSGOODE HALL',-117,302,2.83],['SCHULICH',303,47,-1.9]]){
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
