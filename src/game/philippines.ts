import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {World} from './world'
import {garageBeside} from './garages'

const steel=0xd2d9d6, dark=0x182634, glass=0x305465, yellow=0xffbb1d, wood=0x794127
function builder(){
 const group=new T.Group(), parts:T.BufferGeometry[]=[]
 function part(g:T.BufferGeometry,c:number,x:number,y:number,z:number,rx=0,ry=0,rz=0){
   const geo=g.index?g.toNonIndexed():g
   geo.deleteAttribute('uv')
   geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
   const col=new T.Color(c), a=new Float32Array(geo.getAttribute('position').count*3)
   for(let i=0;i<a.length;i+=3)col.toArray(a,i)
   geo.setAttribute('color',new T.BufferAttribute(a,3));parts.push(geo)
 }
 const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
 function sign(text:string,bg:string,fg:string,x:number,y:number,z:number,w:number,h:number,back=false){
   const cv=document.createElement('canvas');cv.width=512;cv.height=96
   const ctx=cv.getContext('2d')!;ctx.fillStyle=bg;ctx.fillRect(0,0,512,96);ctx.fillStyle=fg;ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(5,5,502,86)
   ctx.font='900 65px Arial';ctx.textAlign='center';ctx.fillText(text,256,71,475)
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
   const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
   label.position.set(x,y,z);if(back)label.rotation.y=Math.PI;group.add(label)
 }
 function wheel(x:number,z:number,r:number){
   for(const [c,radius,width] of [[0x12151b,r,.18],[steel,r*.65,.19],[dark,r*.29,.2]] as const)
     part(new T.CylinderGeometry(radius,radius,width,16),c,x,r,z,0,0,Math.PI/2)
 }
 function finish(){
   const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.69}))
   mesh.castShadow=mesh.receiveShadow=true; group.add(mesh)
   return group
 }
 return {part,box,wheel,sign,finish}
}

function transit(jeep:boolean,alt:boolean){
 const {box,wheel,sign,part,finish}=builder()
 const hue=alt?0x0e929e:0xcd2827
 if(jeep){
   box(dark,0,.42,0,1.61,.22,4.72)
   box(hue,0,.88,.47,1.81,.72,3.9)
   box(glass,0,1.56,.47,1.67,.68,3.78)
   box(steel,0,1.97,.47,1.93,.13,4.12)
   box(hue,0,2.06,.48,1.79,.09,3.91)
   box(steel,0,.91,-1.93,1.14,.72,1.02)
   box(dark,0,.88,-2.45,.86,.57,.025)
   for(let i=-4;i<=4;i++)box(steel,i*.09,.88,-2.475,.042,.53,.03)
   box(steel,0,.43,-2.49,1.94,.14,.16)
   box(steel,0,1.58,-1.43,.045,.66,.04)
   for(const s of [-1,1]){
     for(const z of [-1.68,1.54])wheel(s*.86,z,.38)
     box(hue,s*.747,.8,-1.9,.43,.36,1.05)
     part(new T.CylinderGeometry(.132,.132,.06,16),0xfff1ba,s*.734,.84,-2.44,Math.PI/2)
     for(let i=0;i<7;i++)box(steel,s*.86,1.57,-1.4+i*.626,.083,.73,.065)
     for(const y of [1.22,1.38,1.85])box(steel,s*.907,y,.48,.045,.045,3.9)
     box(yellow,s*.911,.99,.45,.025,.16,3.8)
     box(steel,s*.92,.64,.47,.075,.12,3.92)
     box(0xff382a,s*.766,.83,2.44,.14,.22,.035)
     box(steel,s*.401,1.16,2.455,.048,1.46,.06)
   }
   box(dark,0,1.15,2.434,.73,1.49,.05)
   box(steel,0,.323,2.485,1.35,.1,.28)
   sign('LEGAZPI • DARAGA','#ffe345','#161827',0,1.8,-1.47,1.56,.25,true)
   sign('BICOL EXPRESS','#a72319','white',0,1.96,2.545,1.58,.26)
 }else{
   wheel(-.43,-.91,.298);wheel(-.43,.87,.298);wheel(.694,.48,.272)
   box(dark,-.43,.47,0,.29,.32,1.31)
   box(hue,-.43,.754,-.25,.43,.32,.63)
   box(0x211a18,-.43,.795,.38,.39,.14,.83)
   box(steel,-.43,.65,-.83,.065,.83,.075,.22)
   box(steel,-.43,1,-.69,.67,.05,.05)
   box(0xffeda8,-.43,.921,-.91,.23,.19,.16)
   box(hue,.297,.596,.12,.91,.557,1.58)
   box(glass,.297,1.13,-.53,.85,.6,.06,.38)
   box(hue,.297,1.16,.87,.86,.71,.08)
   box(dark,0,1.68,.055,1.66,.13,1.78)
   for(const x of [-.73,-.136,.729])for(const z of [-.43,.81])box(steel,x,1.17,z,.04,1,.04)
   box(0x2360a2,-.43,1.126,.097,.38,.59,.34,.12)
   part(new T.SphereGeometry(.157,10,8),dark,-.43,1.525,.014)
   for(const s of [-1,1])box(0x9d5839,-.43+s*.186,1.127,-.35,.085,.09,.69,-.32)
   sign('TODA  024','#fff5ca','#152632',.29,1.13,.924,.805,.29)
   box(yellow,.293,.7,-.684,.85,.104,.044)
   box(0xfa362a,.35,.62,.92,.44,.078,.035)
 }
 return finish()
}

function building(shop:boolean,index:number){
 const {box,sign,finish}=builder()
 const wall=[0xf2ba6a,0x81cfc6,0xcf9053,0xe9d5a7][index]!
 const roof=[0x9f392d,0x217a94,0x59727c,0x328464][index]!
 const floor=shop?.23:1.07
 for(const x of [-2.34,0,2.34])for(const z of [-1.9,1.9])box(wood,x,floor-1.5,z,.2,3.3,.2)
 box(wall,0,1.31+floor,0,5,2.62,4)
 box(wood,0,floor,0,5.17,.18,4.15)
 for(const side of [-1,1]){
   box(roof,0,3.047+floor,side*1.27,5.94,.118,2.81,side*.374)
   for(let j=-8;j<=8;j++)box(roof,j*.34,3.118+floor,side*1.27,.05,.056,2.81,side*.374)
   box(dark,side*2.51,1.52+floor,0,.04,.94,1.48)
   for(const z of [-.66,0,.66])box(wood,side*2.543,1.52+floor,z,.055,1,.05)
 }
 box(wood,1.58,1+floor,2.026,1.01,2.02,.11)
 box(dark,-.72,1.45+floor,2.02,2.86,1.24,.09)
 if(shop){
   box(roof,0,2.63,2.72,5.6,.095,1.86,.23)
   for(const x of [-2.38,2.38])box(wood,x,.97,3.42,.115,2.93,.115)
   box(0xed4934,-.72,.73,2.36,3.13,.94,.61)
   box(steel,-.72,1.224,2.36,3.27,.09,.78)
   for(let i=0;i<13;i++){
     const x=-2+i*.211,c=[0xffc324,0xdc3827,0x35a77c,0x3574c8][i%4]!
     box(c,x,1.428,2.28,.126,.308,.132)
     box(c,x,2.069,2.18,.169,.333,.043)
   }
   sign(index?'TITA LUZ • SARI-SARI':'NENA’S SARI-SARI STORE','#bd271c','#fff6d3',0,2.831,3.582,5.23,.781)
   sign('Y E L O   •   L O A D','#164985','white',-.72,.77,2.679,2.79,.478)
 }else{
   for(let i=0;i<5;i++)box(wood,-2.09+i*.68,2.51,2.094,.055,1.3,.055)
   box(wood,0,1.05,2.62,5.28,.17,1.33)
   for(let i=0;i<6;i++)box(wood,1.55,1-i*.186,3.4+i*.28,1.19,.142,.32)
   for(let i=0;i<11;i++)box(wood,-2.44+i*.314,1.56,3.175,.07,.95,.07)
   box(wood,-.87,2.02,3.17,3.33,.085,.103)
 }
 return finish()
}
function dispose(group:T.Group){
 group.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
}
export class Barangays {
 group=new T.Group()
 homes=Array.from({length:16},(_,i)=>building(i%4===0,i%4===0?(i/4)%2:i%4))
 last=''
 constructor(){this.group.add(...this.homes)}
 update(world:World,s:number){
   this.group.visible=world.settings.landscape==='jungle'
   if(!this.group.visible)return
   const block=Math.floor(s/32),key=world.course+'/'+block
   if(this.last===key)return
   this.last=key
   this.homes.forEach((home,i)=>{
     const n=block-5+((i-block+5)%16+16)%16
     const at=n*32+Math.sin(n*9)*4, road=world.road(at)
     const side=n%2===0?1:-1,dist=world.roadway.halfWidth+6.3+Math.cos(n)
     const x=road.x+side*dist*Math.cos(road.yaw),along=at+side*dist*Math.sin(road.yaw)
     const y=world.height(x,along)
     home.visible=y>.35&&Math.abs(y-road.y)<3.2&&!garageBeside(world,at)
     home.position.set(x,y,-along)
     home.rotation.y=road.yaw-side*Math.PI/2
   })
 }
 dispose(){dispose(this.group)}
}
export class LocalTransit {
 templates=[transit(true,false),transit(false,false),transit(true,true),transit(false,true)]
 pool:T.Group[]=[]
 start(){for(const item of this.pool)if(item)item.visible=false}
 show(parent:T.Group,slot:number,type:number,matrix:T.Matrix4){
   let item=this.pool[slot]
   if(!item || item.userData.type!==type){
     item?.removeFromParent()
     item=this.templates[type]!.clone()
     item.userData.type=type;item.matrixAutoUpdate=false
     parent.add(item);this.pool[slot]=item
   }
   item.visible=true;item.matrix.copy(matrix);item.matrixWorldNeedsUpdate=true
 }
 dispose(){this.templates.forEach(dispose)}
}
