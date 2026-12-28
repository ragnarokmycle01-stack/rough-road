const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(58,1,.08,1400),R=new T.WebGLRenderer({antialias:true,alpha:true})
document.body.append(R.domElement)
onresize=()=>{R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};onresize()
S.fog=new T.FogExp2(0xffefd5,.006)
S.add(new T.HemisphereLight(0xfffaff,0xc2b7ac,1.65))
let sun=new T.DirectionalLight(0xffefd5,2);sun.position.set(-50,70,35);S.add(sun)
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,16,10),materials={}
function mesh(p,g,c,x,y,z,w=1,h=1,d=1){
 let m=new T.Mesh(g,materials[c]??=new T.MeshStandardMaterial({color:c,roughness:.62,flatShading:true,side:T.DoubleSide}))
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
}
const box=(p,c,...a)=>mesh(p,cube,c,...a),group=(p)=>{let g=new T.Group;p.add(g);return g}
const car=group(S),red=0xd71424,dark=0x15202a,chrome=0xd4d9da
function shell(rows,color){
 let v=[],idx=[]
 rows.forEach(([y,w,f,b],i)=>{
 for(let [x,z] of [[-w+.16,f],[w-.16,f],[w,f+.28],[w,b-.22],[w-.15,b],[.35,b+.04],[-.35,b+.04],[-w+.15,b],[-w,b-.22],[-w,f+.28]])v.push(x,y,z)
 if(i)for(let j=0;j<10;j++){let a=(i-1)*10+j,b=(i-1)*10+(j+1)%10;idx.push(a,b,a+10,b,b+10,a+10)}
 })
 let n=v.length/3-10;for(let j=1;j<9;j++)idx.push(n,n+j,n+j+1)
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();mesh(car,g,color,0,0,0)
}
shell([[.19,.82,-2.23,2.19],[.39,.9,-2.3,2.27],[.79,.91,-2.28,2.21],[.97,.87,-2.1,2.16],[1.03,.83,-1.4,2.09]],red)
shell([[1.02,.82,-1.38,1.77],[1.42,.69,-.55,.95],[1.46,.66,-.43,.83]],0x233442)
shell([[1.44,.7,-.56,.94],[1.5,.63,-.42,.8]],red)
for(let s of [-1,1]){
 for(let z of [-1.42,1.4])for(let [r,x,c] of [[.335,.805,0x16171c],[.217,.91,chrome],[.17,.92,dark]])mesh(car,new T.CylinderGeometry(r,r,x<.9?.24:.02,24),c,s*x,.335,z).rotation.z=1.571
 box(car,red,s*.95,1.1,-.87,.23,.12,.19)
 box(car,dark,s*.757,1.24,.14,.06,.46,.09).rotation.z=s*.3
 box(car,red,s*.76,1.23,1.22,.095,.93,.14).rotation.x=-1.09
 box(car,0x650e19,s*.584,.835,2.207,.48,.16,.07)
 box(car,0xff4235,s*.59,.875,2.25,.45,.046,.018)
 box(car,chrome,s*.49,.825,2.25,.23,.024,.02)
 box(car,chrome,s*.61,.81,-2.25,.43,.115,.11)
}
box(car,dark,0,.25,2.24,1.36,.11,.08)
box(car,chrome,0,.86,2.27,1.32,.021,.02)
box(car,dark,0,.61,-2.28,.87,.44,.06)
for(let i=0;i<5;i++)box(car,chrome,0,.46+i*.075,-2.318,.72+i*.06,.018,.015)
let plate=document.createElement('canvas');plate.width=256;plate.height=80;let ctx=plate.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,256,80);ctx.fillStyle='#131d26';ctx.font='italic 900 68px Arial';ctx.fillText('MG5',53,65)
let label=mesh(car,new T.PlaneGeometry(.5,.16),chrome,0,.69,2.286);label.material=new T.MeshBasicMaterial({map:new T.CanvasTexture(plate)})
mesh(car,new T.CircleGeometry(.052,8),chrome,0,.94,2.25)
mesh(car,round,0x282b30,0,.004,0,1.13,.014,2.6)
const road=t=>13*Math.sin(t/48)+20*Math.sin(t/105)
let land=group(S),sector=-1
function terrain(k){
 sector=k
 for(let o of land.children)o.geometry.dispose()
 land.clear()
 for(let [l,r,y,c] of [[-160,-6,-.6,0x10aebe],[-6.6,80,-.05,0x8bb645],[-6,6,-.025,0xb9ac8b],[-4.6,4.6,0,0x454954],[-4.32,-4.2,.01,0xffffff],[4.2,4.32,.01,0xffffff],[-.06,.06,.012,0xffca39]]){
 let v=[]
 for(let t=k-20;t<k+340;t+=2){
 let a=road(t),b=road(t+2)
 v.push(a+l,y,-t,a+r,y,-t,b+l,y,-t-2,b+l,y,-t-2,a+r,y,-t,b+r,y,-t-2)
 }
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();mesh(land,g,c,0,0,0)
 }
}
const view=group(S)
for(let i=-5;i<=5;i++){
 let m=mesh(view,new T.ConeGeometry(i===0?141:99,i===0?125:42+17*Math.cos(i*4),32),i===0?0x597580:0x72a499,i*73+47,0,-316+10*Math.sin(i))
 m.material.fog=false
}
for(let i=0;i<32;i++){let m=mesh(view,round,0xfff7e7,Math.sin(i*12)*213,35+12*Math.sin(i),-205,24,4+i%6,10);m.material.fog=false}
let orb=mesh(view,round,0xffebac,-82,57,-260,16,16,16);orb.material=new T.MeshBasicMaterial({color:0xffefae})
const items=[]
for(let i=0;i<32;i++){
 let g=group(S),s=i%3?1:-1
 items.push([g,s])
 box(g,0xfaf6e6,s*5,.39,0,.18,.8,.18)
 box(g,0x222934,s*5,.59,0,.19,.17,.19)
 if(i%4===1){
 box(g,[0xefa655,0x54b8ad,0xffe0ae][i%3],13,1.6,0,6,3.2,5)
 box(g,dark,9.98,1.4,0,.1,2.8,2)
 for(let a of [-1,1])box(g,0xb64b38,13,3.7,a*1.58,7,.18,3.6).rotation.x=a*.34
 }
 let palm=group(g);palm.position.x=s*(6.7+.6*Math.cos(i));palm.scale.setScalar(.8+.27*Math.sin(i*71))
 mesh(palm,new T.CylinderGeometry(.12,.29,8,7),0x886142,0,4,0).rotation.z=.11
 for(let j=0;j<9;j++){
 let branch=group(palm);branch.position.set(-.44,8,0);branch.rotation.y=j*2.4
 mesh(branch,round,[0x357735,0x79aa27,0x236440][j%3],1.42,.05,0,1.97,.13,.48).rotation.z=.45*Math.cos(j)
 }
 if(s>0)mesh(g,round,0x51883b,29,0,0,13,6+5*Math.cos(i),14)
}
let keys={},v=0,x=2,t=0,active=false,last=0
function run(a){active=a;info.hidden=a;pause.textContent=a?'Ⅱ':'▶';go.textContent=t?'Resume drive →':'Start drive →';keys={}}
go.onclick=()=>run(true);pause.onclick=()=>run(!active);reset.onclick=()=>{x=2;v=t=0;run(false)}
function press(k){if(!active&&'wasd'.includes(k)&&k.length===1)run(true);keys[k]=true}
const key=e=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}[e.key]||e.key.toLowerCase())
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)run(!active)}else press(key(e))}
onkeyup=e=>keys[key(e)]=false
onblur=()=>run(false)
for(let b of pad.children){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.k)};b.onlostpointercapture=()=>keys[b.dataset.k]=false}
function frame(ms){
 let dt=Math.min(.05,(ms-last)/1000);last=ms
 let steer=(keys.d?1:0)-(keys.a?1:0)
 if(active){
 v=Math.min(42,Math.max(0,v+dt*(keys.s?-15:keys.w?6:-1.8)))
 x=Math.min(4.65,Math.max(-4.65,x+steer*dt*Math.min(v*.65,5)))
 if(Math.abs(x)>4)v*=Math.exp(-dt*2)
 t+=v*dt
 }
 let k=Math.floor(t/60)*60;if(k!==sector)terrain(k)
 let a=road(t),yaw=-Math.atan((road(t+1)-road(t-1))/2)
 car.position.set(a+x,0,-t);car.rotation.y=yaw-steer*Math.min(.13,v*.02)
 let dist=C.aspect<.85?10:7
 C.position.set(a+x+dist*Math.sin(yaw),3.05,-t+dist*Math.cos(yaw))
 C.lookAt(road(t+9)+x,.83,-t-9)
 view.position.set(a,0,-t)
 items.forEach(([g,s],i)=>{let u=i*8+Math.ceil((t-15-i*8)/256)*256;g.position.set(road(u),0,-u)})
 speed.textContent=Math.round(v*3.6);trip.textContent=(t/1000).toFixed(2)
 R.render(S,C);requestAnimationFrame(frame)
}
frame(0)

