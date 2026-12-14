import * as T from 'three'
import {box,tube,part} from './world.js'

export const colors={
  Hoodie:['#be202c','#213956','#f2e6cb','#31786a','#e79724','#79486d'],
  Hair:['#2d2021','#603525','#e5b061','#ac562a','#282633'],
  Skin:['#f6caa7','#dfa072','#b46d45','#79432e','#4c2c22']
}
export function student(style){
  const root=new T.Group(),body=new T.Group(),bike=new T.Group()
  const {Hoodie:shirt,Hair:hair,Skin:skin}=style
  root.add(body,bike)
  const jeans='#243449',dark='#20222e',white='#fff9e9'
  box(body,shirt,0,1,0,.51,.63,.32)
  box(body,skin,0,1.56,0,.42,.42,.41)
  box(body,hair,0,1.78,0,.48,.17,.47)
  box(body,hair,0,1.59,.16,.48,.31,.19)
  box(body,hair,-.13,1.69,-.21,.19,.13,.08)
  box(body,shirt,0,1.34,.09,.55,.13,.38)
  box(body,'#162839',0,1.02,.235,.41,.49,.21)
  box(body,'#304961',0,.94,.36,.34,.19,.09)
  box(body,'#d7985b',0,1.15,.348,.09,.09,.02).rotation.z=.785
  const legs=[],arms=[]
  for(const s of [-1,1]){
    box(body,dark,s*.09,1.56,-.211,.036,.053,.015)
    box(body,skin,s*.225,1.52,0,.052,.11,.09)
    box(body,jeans,s*.18,1.16,-.15,.066,.32,.06)
    const leg=new T.Group(),arm=new T.Group()
    body.add(leg,arm);legs.push(leg);arms.push(arm)
    leg.position.set(s*.137,.73,0);arm.position.set(s*.326,1.24,0)
    box(leg,jeans,0,-.31,0,.204,.63,.25)
    box(leg,white,0,-.65,-.03,.218,.16,.33)
    box(arm,shirt,0,-.22,0,.166,.54,.25)
    box(arm,skin,0,-.54,0,.135,.13,.16)
    part(bike,new T.TorusGeometry(.34,.045,6,28),dark,0,.38,s*.55).rotation.y=Math.PI/2
    tube(bike,'#c7202c',0,.56,s*.28,.044,.72).rotation.x=-s*.93
  }
  const fork=new T.Group();arms[1].add(fork);fork.position.y=-.54
  box(fork,'#dbdedf',0,-.25,0,.04,.64,.05)
  box(fork,'#dbdedf',0,-.56,0,.28,.1,.05)
  for(let i=0;i<4;i++)box(fork,'#eeeeee',i*.08-.12,-.72,0,.035,.29,.05)
  tube(bike,'#be202c',0,.7,0,.05,1.05).rotation.x=Math.PI/2
  tube(bike,dark,0,.73,-.55,.04,.78)
  box(bike,dark,0,1.11,-.55,.8,.05,.06)
  const shadow=part(root,new T.CircleGeometry(.41,20),'#312031',0,.045,0)
  shadow.rotation.x=-Math.PI/2;shadow.material.transparent=true;shadow.material.opacity=.33;shadow.castShadow=false
  root.pose=(phase,walking,riding,holding,jump)=>{
    shadow.position.y=.045-jump
    bike.visible=riding;fork.visible=holding
    body.position.y=riding?.18:walking?.04*Math.abs(Math.sin(phase)):0
    for(let i=0;i<2;i++){
      const swing=walking?Math.cos(phase+Math.PI*i):0
      legs[i].rotation.x=riding?.52+swing*.34:swing*.65
      arms[i].rotation.x=holding&&i===1?2.85:riding?1.05:-swing*.56
      arms[i].rotation.z=holding&&i===1?.32:0
    }
  }
  root.pose(0,false,false,false,0)
  return root
}
