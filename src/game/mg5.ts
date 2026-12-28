import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function fitMG5(shell:T.Object3D,frame:T.Group,paint:T.MeshStandardMaterial,owned:Set<T.Material>,nose:number) {
  frame.updateWorldMatrix(true,true)
  const inverse = frame.matrixWorld.clone().invert()
  const point = new T.Vector3()
  shell.traverse(part=>{
    if(!(part instanceof T.Mesh))return
    const matrix=inverse.clone().multiply(part.matrixWorld)
    const back=matrix.clone().invert()
    const geo=part.geometry
    const pos=geo.getAttribute('position')
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(matrix)
      const rear=-nose*point.z
      const upper=T.MathUtils.smoothstep(point.y,.69,1.25)
      const trunk=T.MathUtils.smoothstep(rear,.9,2.1)
      point.y+=upper*.119+trunk*T.MathUtils.smoothstep(point.y,.42,.95)*.098
      point.z-=nose*(upper*.10+trunk*.10)
      point.x*=1+.04*T.MathUtils.smoothstep(point.y,.42,.84)
      point.applyMatrix4(back)
      pos.setXYZ(i,point.x,point.y,point.z)
    }
    pos.needsUpdate=true
    geo.computeBoundingBox()
    geo.computeBoundingSphere()
  })
  const chrome=new T.MeshStandardMaterial({color:0xe2e6ea,metalness:.45,roughness:.3})
  const dark=new T.MeshStandardMaterial({color:0x10151a})
  const red=new T.MeshStandardMaterial({color:0x9c0b1a,emissive:0x59040b})
  for(const m of [chrome,dark,red])owned.add(m)
  const piece=(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material,r=.005)=>{
    const obj=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),m)
    obj.position.set(x,y,-nose*z)
    frame.add(obj)
    return obj
  }
  piece(0,.76,2.16,1.49,.43,.32,paint,.105)
  piece(0,.48,2.14,1.55,.29,.36,paint,.1)
  piece(0,.34,2.23,1.22,.13,.19,dark,.05)
  piece(0,.825,2.325,1.35,.025,.02,chrome)
  for(const side of [-1,1]){
    piece(side*.555,.804,2.29,.43,.143,.104,red,.039)
    piece(side*.538,.807,2.345,.34,.016,.012,chrome)
    piece(side*.747,1.095,.22,.039,.47,.067,dark).rotation.z=side*.32
    for(const z of [-.53,.81])piece(side*.799,.894,z,.048,.028,.135,chrome)
  }
  piece(0,.574,-2.211,.92,.37,.125,dark,.045)
  for(let i=0;i<5;i++)piece(0,.443+i*.066,-2.281,.61+i*.072,.014,.02,chrome)
  function lettering(text:string,y:number,z:number,w:number,h:number,badge=false){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=badge?512:160
    const c=canvas.getContext('2d')!
    c.fillStyle='#f3f4ed';c.fillRect(0,0,512,canvas.height)
    c.fillStyle='#192029';c.fillRect(6,6,500,canvas.height-12)
    if(!badge){c.fillStyle='#f3f4ed';c.fillRect(12,12,488,136);c.fillStyle='#151b25'}
    else c.fillStyle='#eef1f2'
    c.font=badge?'bold 260px Arial':'italic 900 123px Arial'
    c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,canvas.height*.54,450)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshBasicMaterial({map})
    owned.add(mat)
    const plate=new T.Mesh(badge?new T.CircleGeometry(w/2,8):new T.PlaneGeometry(w,h),mat)
    plate.position.set(0,y,-nose*z)
    if(plate.position.z<0)plate.rotation.y=Math.PI
    frame.add(plate)
  }
  lettering('MG5',.682,2.332,.463,.14)
  lettering('MG',.898,2.338,.104,.104,true)
  lettering('MG',.645,-2.306,.126,.126,true)
}
