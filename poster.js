// A travel-poster view looking across the Common toward Vari Hall.
export function paint(canvas){
  const c=canvas.getContext('2d'), W=Math.min(2400,innerWidth*devicePixelRatio)
  canvas.width=W;canvas.height=W*innerHeight/innerWidth
  const H=canvas.height,k=Math.min(W/1100,H/1000),edge=W/k/2
  let seed=432
  const r=()=> (seed=seed*16807%2147483647)/2147483647
  const pick=a=>a[Math.floor(r()*a.length)]
  const rect=(x,y,w,h,s)=>{c.fillStyle=s;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,s,a=0){
    c.fillStyle=s;c.beginPath();c.ellipse(x,y,w,h,a,0,7);c.fill()
  }
  function poly(s,...pts){
    c.fillStyle=s;c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.fill()
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
    return g
  }
  c.scale(W/1600,H/1000)
  rect(0,0,1600,1000,grad(0,580,'#72b9e7','#adddf4','#ffe5b7'))
  for(let i=0;i<36;i++){
    const x=r()*1740-70,y=80+r()*460
    if(y<330&&x>330&&x<1270)continue
    for(let j=0;j<25;j++){
      const t=r()
      oval(x+t*230,y-20*Math.sin(t*3)*r(),r()*145+10,r()*18+2,'#fffcdf80')
    }
  }
  for(let i=0;i<7;i++){
    const x=1190+i*34,y=357-Math.sin(i)*16-i*7,a=5+r()*7
    poly('#38536a',x-a,y-5,x-3,y-4,x,y-1,x+5,y-7,x+a,y-8,x+5,y-5,x,y+2)
  }
  rect(0,655,1600,345,grad(655,345,'#ffe3ac','#edb778','#915344'))
  for(let i=0;i<30;i++){
    const x=r()*1600
    poly('#a0583860',800,655,x,1000,x+2,1000)
    rect(0,660+i*i*.6,1600,1,'#a5684855')
  }
  c.setTransform(k,0,0,k,W/2,H*.65-650*k)
  // Ross, recessed glazed links and limestone bands.
  const glass=grad(480,180,'#75a4b7','#284562','#61899a','#222f47')
  rect(-420,435,840,220,'#98786b')
  rect(-205,417,410,40,'#a68671')
  for(let i=-17;i<17;i++){
    rect(i*24,444,21,165,glass)
    rect(i*24-2,440,4,158,'#edd1a0')
  }
  for(let j=0;j<6;j++){
    rect(-420,430+j*31,840,8,'#f9d8a4')
    rect(-420,438+j*31,840,4,'#714f4c')
  }
  for(const dir of [-1,1]){
    c.save();c.scale(dir,1)
    rect(92,484,220,166,glass)
    for(let i=0;i<12;i++)rect(106+i*14,480,2,170,'#bcada0')
    for(let i=0;i<4;i++)rect(97,484+i*48,185,6,'#443a41')
    poly('#9a5e3e',173,466,225,451,225,650,173,650)
    rect(215,451,370,199,dir===1?'#e7a75e':'#f3bc70')
    rect(215,449,370,5,'#fff0c4')
    for(let j=0;j<4;j++)for(let i=0;i<11;i++){
      rect(231+i*33,467+j*44,17,27,'#fff2c5')
      rect(230+i*33,466+j*44,16,26,'#364660')
      rect(232+i*33,470+j*44,13,16,'#7392a0')
    }
    rect(188,500,228,150,'#e6a863')
    for(let j=0;j<6;j++)rect(188,500+j*19,228,5,'#ffe2af')
    rect(188,588,230,62,'#84635c')
    for(let i=0;i<13;i++)rect(191+i*17,595,15,55,glass)
    for(let i=0;i<5;i++){
      rect(188+i*54,586,10,64,'#f8daac');rect(198+i*54,586,5,64,'#af7254')
    }
    poly('#9e50302e',189,510,397,603,411,650,188,650)
    c.restore()
  }
  // Vari's round drum, clerestory, skylight and entrance.
  poly('#527478',-68,432,-28,413,0,410,32,414,70,432)
  poly('#9cb5a9',-67,432,-20,414,0,411,-16,431)
  const drum=c.createLinearGradient(-130,0,130,0)
  ;['#b47445','#ffda8d','#f6bc70','#d58a46','#9b563b'].forEach((s,i)=>drum.addColorStop(i/4,s))
  for(let i=0;i<260;i++){
    const x=i-130,y=426+18*(1-Math.sqrt(1-(x/130)**2))
    rect(x,y,1.3,650-y,drum)
    rect(x,y,1.3,39,'#263545')
    rect(x,y+9,1.3,25,Math.floor(Math.asin(x/130)*9)%2?'#587889':'#7898a3')
    if(Math.abs(Math.sin(Math.asin(x/130)*29))<.22)rect(x,y+8,1.4,29,'#25344b')
    for(let j=0;j<9;j++)rect(x,y+47+j*17,1.3,5,'#ffedd694')
  }
  rect(-48,494,96,156,'#af7551');rect(-48,497,92,153,'#ffdfae')
  rect(-28,542,56,108,glass)
  for(let j=0;j<6;j++)rect(-28,544+j*20,56,2,'#b2b8ad')
  for(let i=-1;i<=1;i++)rect(i*14,543,2,107,'#a5b1ad')
  c.textAlign='center';c.fillStyle='#835738';c.font='bold 12px serif';c.fillText('VARI HALL',0,525)
  for(let i=0;i<4;i++)rect(-190-i*9,650+4*i,380+18*i,4,i%2?'#ac7561':'#ffe7be')
  const palettes=[['#812b22','#b6391c','#e95719','#ff9023','#ffba34'],['#95402a','#d96514','#fa9416','#ffba18','#ffe267'],['#661e25','#9e2021','#d7371c','#f8581c','#ff872f']]
  function tree(x,y,s,p){
    c.save();c.translate(x,y);c.scale(s,s)
    oval(2,1,69,4,'#84452b80')
    poly('#572f2b',-7,0,-4,-84,-31,-132,0,-99,15,-154,5,-89,34,-125,5,-67,9,0)
    for(let j=0;j<42;j++){
      const a=j*2.4,d=61*Math.sqrt(r()),u=Math.cos(a)*d,v=-145+Math.sin(a)*d*1.2
      const tone=Math.max(0,Math.min(3,Math.floor((-v-62-u*.42)/39+r())))
      oval(u,v,23,23,p[tone])
      for(let l=0;l<100;l++){
        const b=r()*6.28,f=r()*30,dx=f*Math.cos(b),dy=f*Math.sin(b)
        oval(u+dx,v+dy,1+r()*5,1+r()*3,p[Math.min(4,tone+(dy+dx*.4<0?1:0))],b)
      }
    }
    c.restore()
  }
  for(let d of [-1,1]){
    for(let i=0;i<10;i++)tree(d*(300+i*64),660,.5+r()*.49,pick(palettes))
    tree(d*edge*.63,691,1.12,palettes[d+1])
    tree(d*edge*.84,727,1.74,palettes[1])
    tree(d*edge*.975,805,2.48,palettes[d+1])
    poly('#74413155',d*edge,702,d*edge*.24,735,d*edge,755)
    for(let j=0;j<3;j++){
      const x=d*(219+j*74),y=667+10*j
      rect(x-2,y-104,4,104,'#383441')
      oval(x,y-106,7,9,'#fff6cf');rect(x-6,y-99,12,4,'#453544')
      rect(x-29*d,y-93,d*26,45,'#b4222b')
      c.fillStyle='white';c.font='bold 19px serif';c.fillText('Y',x-16*d,y-63)
    }
  }
  oval(0,727,336,31,'#a4614b')
  oval(0,720,336,30,'#ffe4b6')
  oval(0,720,317,24,'#669ba6')
  for(let j=0;j<280;j++){
    const a=r()*6.28,t=Math.sqrt(r())
    oval(t*Math.cos(a)*297,720+t*Math.sin(a)*22,2+r()*21,.6,pick(['#ffefbd','#9cd3d9','#487b8e']))
  }
  oval(0,711,74,9,'#485261')
  oval(0,706,74,8,'#ffe1ba')
  for(let i=0;i<100;i++){
    const x=r()*16-8,h=60+r()*54
    poly('#effaff88',x-4,705,x-2,705-h,x+3,705)
    for(let j=0;j<20;j++){
      const t=r()
      oval(x+x*t*6,705-h+120*t*t,1.2,r()*3,'#fffdf4be')
    }
  }
  function student(x,y,s){
    const top=pick(['#ad2225','#335278','#264449','#fff4dc','#d58232'])
    c.save();c.translate(x,y);c.scale(s,s)
    oval(16,0,26,2,'#73332966')
    poly('#273045',-6,-25,6,-25,9,0,4,0,0,-18,-6,0,-11,0)
    oval(0,-45,5,6,'#6b3b2d')
    oval(-1,-48,5.5,4,'#35272c')
    poly(top,-8,-38,0,-41,7,-38,10,-21,-9,-21)
    rect(-7,-36,12,14,'#382f37');rect(-6,-30,10,6,'#69473d')
    c.restore()
  }
  for(let i=0;i<18;i++)student((i%2?1:-1)*(80+r()*382),665+r()*29,.45+r()*.4)
  for(let d of [-1,1]){
    student(edge*.63*d,794,2.15);student(edge*.63*d+39,791,1.93)
  }
  c.setTransform(W/1600,0,0,H/1000,0,0)
  for(let i=0;i<1800;i++){
    const x=r()*1600,y=685+r()*315
    if(Math.abs(800-x)<310&&y<756)continue
    oval(x,y,r()*9,1+r()*2,pick(['#a53920','#da5925','#ffad23','#ffdd68','#843b29']),r()-.5)
  }
  rect(0,780,1600,220,grad(780,220,'#4e243000','#392331a8'))
  // Overhanging branches frame the open sky.
  for(let d of [-1,1]){
    c.save();c.translate(d===1?0:1600,0);c.scale(d,1)
    poly('#52272a',0,0,390,0,218,59,0,243)
    for(let j=0;j<65;j++){
      const x=r()*475,y=(1-x/480)**2*r()*390-28
      const p=pick(palettes),n=Math.floor(r()*3)
      oval(x,y,54,46,p[n])
      for(let i=0;i<170;i++){
        const a=r()*6.28,f=r()*69,u=x+Math.cos(a)*f,v=y+Math.sin(a)*f
        oval(u,v,r()*11+1,r()*6+2,p[n+(v>y?1:0)],a)
      }
    }
    c.restore()
  }
  const img=c.getImageData(0,0,W,H)
  for(let i=0;i<img.data.length;i+=4){
    const noise=(r()-.5)*13
    for(let j=0;j<3;j++)img.data[i+j]+=noise
  }
  c.putImageData(img,0,0)
}
