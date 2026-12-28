import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function fitMG5(shell:T.Object3D,frame:T.Group,paint:T.MeshStandardMaterial,owned:Set<T.Material>,tails:T.MeshStandardMaterial[],heads:T.MeshStandardMaterial[]){
 shell.visible=false
 function finish(color:number,metalness=.24,roughness=.34){
   const m=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
   owned.add(m);return m
 }
 const bright=finish(0xd9e0e5,.64,.2),black=finish(0x10141c),glass=finish(0x203548,.36,.14),rim=finish(0x600912),tail=finish(0xd6101b),head=finish(0xe1f3ff)
 tail.emissive.set(0xff1507);head.emissive.set(0xffffff);tails.push(tail);heads.push(head)
 function add(g:T.BufferGeometry,m:T.Material){
   const obj=new T.Mesh(g,m);obj.castShadow=true;obj.receiveShadow=true;frame.add(obj);return obj
 }
 function box(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=.006){
   const obj=add(new RoundedBoxGeometry(w,h,d,2,r),m);obj.position.set(x,y,z);return obj
 }
 function loft(rows:number[][],m:T.Material){
   const v:number[]=[],idx:number[]=[],count=rows[0]!.length/3
   rows.forEach((row,k)=>{
     v.push(...row)
     if(k)for(let i=0;i<count-1;i++){
       const a=(k-1)*count+i,b=a+count
       idx.push(a,b,a+1,b,b+1,a+1)
     }
   })
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals()
   add(geo,m)
 }
 const sections:number[][]=[]
 for(let j=0;j<=132;j++){
   const z=-2.30+j*4.601/132
   const end=T.MathUtils.smoothstep(Math.abs(z),1.92,2.31)
   const f=T.MathUtils.smoothstep(-z,1,2.31)
   const w=.909-.111*end-.024*Math.exp(-z*z)
   const h=.975+.057*Math.tanh(z)-.133*f-.023*end
   const dz=Math.abs(z)-1.34
   const sill=Math.abs(dz)<.363?.29+Math.sqrt(.363**2-dz**2):.18+.066*end
   const side=[w-.046,sill,z,w-.009,Math.max(sill+.012,.37),z,w,.67,z,w-.009,h-.096,z,w-.033,h-.034,z,w-.095,h-.012,z,w*.62,h+.012,z]
   const opp:number[]=[]
   for(let i=side.length-3;i>=0;i-=3)opp.push(-side[i]!,side[i+1]!,z)
   sections.push([...opp,0,h+.014,z,...side])
 }
 loft(sections,paint)
 for(const side of [-1,1]){
   const end=side>0?2.267:-2.265
   box(paint,0,side>0?.603:.507,end,1.62,side>0?.784:.57,.123,.055)
   box(black,0,.267,end+side*.062,1.37,.123,.054,.027)
 }
 const profile=[[-1.26,.929,.816],[-1.18,.978,.799],[-.562,1.397,.694],[-.427,1.448,.683],[-.17,1.48,.678],[.39,1.486,.676],[.707,1.444,.683],[.84,1.401,.69],[1.55,1.059,.789],[1.69,1.019,.792]]
 function cab([z=0,y=0,w=0]:number[]){
   const base=.936+.059*Math.tanh(z)
   return [-.846,base,z,-w,y-.055,z,-w+.071,y-.017,z,0,y,z,w-.071,y-.017,z,w,y-.055,z,.846,base,z]
 }
 loft(profile.map(cab),glass)
 loft(profile.slice(2,8).map(p=>cab(p).slice(3,-3).map((v,i)=>i%3===1?v+.009:v)),paint)
 function strip(m:T.Material,a:number[],b:number[],width:number){
   const p=new T.Vector3(...a),q=new T.Vector3(...b),centre=p.clone().lerp(q,.5)
   const obj=box(m,centre.x,centre.y,centre.z,width,width,p.distanceTo(q)+.012)
   obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q.sub(p).normalize())
 }
 for(const s of [-1,1]){
   for(const [i,j] of [[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]] as const){
     const edge=(k:number)=>{const [z,y,w]=profile[k]!;return [s*w!,y!-.048,z!]}
     strip(paint,edge(i),edge(j),.055)
   }
   strip(black,[s*.85,.944,.127],[s*.69,1.427,.174],.073)
   strip(paint,[s*.833,.992,1.32],[s*.705,1.351,.849],.13)
   strip(bright,[s*.855,.896,-1.14],[s*.855,.997,1.522],.017)
   box(black,s*.897,1.012,-.89,.19,.071,.116)
   box(paint,s*.98,1.049,-.907,.191,.105,.148,.04)
   for(const z of [-.044,1.062])box(paint,s*.886,.842+.045*z,z,.044,.046,.193,.02)
   box(rim,s*.559,.817,2.321,.493,.154,.046,.022).rotation.z=s*.083
   box(tail,s*.559,.856,2.348,.451,.052,.026,.012).rotation.z=s*.084
   box(bright,s*.546,.797,2.349,.349,.018,.017).rotation.z=s*.084
   box(tail,s*.829,.85,2.127,.062,.089,.343,.02).rotation.y=-s*.305
   box(tail,s*.624,.373,2.338,.213,.029,.019)
   box(black,s*.611,.692,-2.324,.36,.143,.047,.02).rotation.z=s*.137
   box(head,s*.611,.703,-2.35,.325,.086,.017).rotation.z=s*.137
   box(black,s*.644,.378,-2.33,.217,.094,.026)
   strip(bright,[s*.497,.742,-2.354],[s*.29,.359,-2.354],.021)
 }
 box(paint,0,.423,2.303,1.655,.149,.128,.062)
 box(rim,0,.527,2.335,1.046,.012,.009)
 for(const s of [-1,1]){
   strip(rim,[s*.522,.527,2.337],[s*.637,.579,2.337],.013)
   strip(rim,[s*.637,.579,2.337],[s*.672,.749,2.337],.013)
   box(bright,s*.538,.704,2.34,.124,.016,.011)
   box(tail,s*.646,.39,2.37,.164,.023,.012)
 }
 box(bright,0,.85,2.342,.719,.018,.023)
 box(black,0,.336,2.319,1.09,.081,.049)
 for(let i=0;i<6;i++){
   box(black,0,.389+i*.064,-2.326,.574+.071*i,.067,.025)
   box(bright,0,.414+i*.064,-2.345,.565+.071*i,.011,.016)
 }
 function badge(z:number,y:number,plate=false){
   const c=document.createElement('canvas');c.width=512;c.height=plate?154:512
   const ctx=c.getContext('2d')!
   ctx.fillStyle='#eaf0f3';ctx.fillRect(0,0,512,c.height);ctx.fillStyle='#172029'
   ctx.font=plate?'italic 900 119px Arial':'bold 244px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(plate?'MG5':'MG',256,c.height*.54,420)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const m=new T.MeshBasicMaterial({map});owned.add(m)
   const o=add(plate?new T.PlaneGeometry(.457,.14):new T.CircleGeometry(.063,8,Math.PI/8),m)
   o.position.set(0,y,z);if(z<0)o.rotation.y=Math.PI
 }
 badge(2.36,.91);badge(2.34,.658,true);badge(-2.362,.671);badge(-2.358,.459,true)
}
