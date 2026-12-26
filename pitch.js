import {paint,findItem,motif} from './career.js'
import {effects} from './effects.js'
import * as T from 'three'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
export function pitch(canvas,profile){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.04,290)
 scene.fog=new T.FogExp2(0xffc7ad,.009)
 scene.add(new T.HemisphereLight(0xfff2ea,0xffd0b1,1.8))
 const light=new T.DirectionalLight(0xffdfb5,2.1)
 light.position.set(6,5,-3);scene.add(light)
 function group(parent=scene,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 const cube=new T.BoxGeometry(),mats=new Map(),batch=[]
 function mesh(parent,geo,color,x,y,z){
  if(!mats.has(color))mats.set(color,color.isMaterial?color:new T.MeshLambertMaterial({color}))
  const m=new T.Mesh(geo,mats.get(color));m.position.set(x,y,z);parent.add(m);return m
 }
 function box(p,c,x,y,z,w,h,d){
  if(!p){batch.push([c,x,y,z,w,h,d]);return}
  const m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m
 }
 const flat=color=>new T.MeshBasicMaterial({color})
 function texture(w,h,paint){
  const can=document.createElement('canvas');can.width=w;can.height=h;paint(can.getContext('2d'))
  const t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;return t
 }
 let seed=123456
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const sky=mesh(scene,new T.SphereGeometry(246,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;void main(){
  vec3 d=normalize(v);float h=d.y;
  vec3 c=mix(vec3(1.,.75,.53),vec3(.99,.53,.52),smoothstep(.0,.105,h));
  c=mix(c,vec3(.43,.34,.64),smoothstep(.09,.29,h));c=mix(c,vec3(.065,.14,.36),smoothstep(.23,.41,h));
  float s=distance(d,normalize(vec3(.155,.103,-1.)));
  c+=vec3(.68,.35,.08)*exp(-9.*s)+vec3(.5,.4,.27)*(1.-smoothstep(.025,.027,s));
  gl_FragColor=vec4(c,1.);}`}),0,0,0)
 sky.renderOrder=-2
 const land=texture(512,512,c=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.fillStyle=['#639726','#78ac32','#82b137','#76a22b'][(i%2)+2*(j%2)];c.fillRect(i*128,j*128,128,128)
  }
  for(let i=0;i<39000;i++){c.fillStyle=rnd()>.5?'#ffffff18':'#06280021';c.fillRect(rnd()*512,rnd()*512,1,3)}
 })
 land.wrapS=land.wrapT=T.RepeatWrapping;land.repeat.set(10,12);land.anisotropy=4
 const grass=mesh(scene,new T.PlaneGeometry(200,240),new T.MeshLambertMaterial({map:land}),0,0,-80)
 grass.rotation.x=-pi/2
 const white=0xfffbea
 function field(z){
  for(const s of [-1,1]){
   box(null,white,s*8,.014,z-8,.09,.015,24)
   box(null,white,0,.014,z-8+12*s,16,.015,.1)
   box(null,white,s*4,.014,z-17,.1,.015,6)
  }
  box(null,white,0,.013,z-14,8,.014,.1)
  box(null,white,0,.014,z-8,16,.015,.08)
  const ring=mesh(scene,new T.RingGeometry(2.42,2.5,64),flat(white),0,.025,z-8);ring.rotation.x=-pi/2
  for(let i=-12;i<=12;i++)box(null,i%12===0?white:0xbab9bd,i*.2,1,z-20,i%12===0?.1:.013,2,.03)
  for(let j=1;j<=10;j++)box(null,white,0,j*.2,z-20,4.9,j===10?.12:.014,.04)
 }
 field(0);field(-84)
 for(const side of [-1,1]){
  for(let j=0;j<16;j++)box(null,0x29354a,side*9,1.38,4-2*j,.07,2.8,.07)
  for(let j=0;j<18;j++)box(null,0x344c50,side*9,j*.16,-11,.02,.018,30)
 }
 const glow=flat(0xfff5c5)
 function tower(x,z,h){
  box(null,0x232e48,x,h/2,z,.17,h,.17)
  box(null,0x24213d,x,h,z,2.8,1.3,.25)
  for(let i=-2;i<=2;i++)for(let j of [-1,1])box(null,glow,x+i*.53,h+j*.28,z+.15,.43,.45,.08)
 }
 for(let x of [-1,1]){tower(x*6,-15,7.3);tower(x*11,-57,9);tower(x*12,-100,9)}
 const tree=new T.DodecahedronGeometry(1,0)
 for(let j=0;j<48;j++){
  const a=j*pi/24
  let m=mesh(scene,new T.ConeGeometry(13+rnd()*14,12+rnd()*28,6),j%2?0x665c8a:0x566793,sin(a)*138,-3,cos(a)*138-50)
  m.rotation.y=rnd()*3
 }
 for(let i=0;i<440;i++){
  const x=(rnd()>.5?1:-1)*(10+rnd()*74),z=18-rnd()*173
  if(Math.abs(x)<20 && z> -48 && z< -21)continue
  const h=2+rnd()*5+Math.abs(x)*.065
  box(null,[0xecaa7f,0xe8c694,0xffdcc2,0xdf8560,0xe8b6a2][i%5],x,h/2,z,4,h,4)
  box(null,0x9b4935,x,h,z,4.3,.42,4.3)
  for(let j=-1;j<2;j++)box(null,i%3?0xffde80:0x47374e,x+j*1.16,h-1.1,z+2,.5,.75,.05)
  if(i%3===0)mesh(scene,tree,0x396434,x,1.2,z+3.4).scale.set(1.6,2.5,1.6)
 }
 // A visible destination on the ridge, with stacked grandstands and floodlights
 for(let i=0;i<64;i++){
  const a=i*pi/32,x=sin(a)*19,z=cos(a)*11-139
  box(null,0x4c4460,x,4,z,2.1,8,2)
  for(let j=0;j<3;j++)box(null,j===2?glow:0xff9a52,x,5+j*1.5,z,1.8,.64,2.15)
  box(null,white,x,9,z,2.5,.65,2.65)
 }
 for(let i=0;i<4;i++)tower(i*10-15,-129,12)
 for(let x=-46;x<=46;x+=3){
  if(Math.abs(x)<5)continue
  box(null,0xac6446,x,3,-47,2.7,6,2)
  box(null,0x9b5039,x,6.45,-47,3,1,2.4)
 }
 box(null,0x6a3641,0,7.1,-47,90,.5,2.5)
 const train=group(scene,0,8,-47)
 for(let i=-2;i<=2;i++){
  box(train,0xffad22,4*i,0,0,3.94,1.55,1.6)
  box(train,0x202c48,4*i,.13,0,3.55,.65,1.63)
 }
 const houses=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),batch.length)
 batch.forEach(([c,x,y,z,w,h,d],i)=>{
  houses.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  houses.setColorAt(i,new T.Color(c.isMaterial?0xfff5b0:c))
 });scene.add(houses)
function player(parent,profile){
 const hero=group(parent),trunk=group(hero,0,.89,0)
 const skin=0xe59653,hair=paint('hair',profile.hair),shirt=paint('kit',profile.kit),shorts=0x142344
 const kit=findItem('kit',profile.kit),cut=findItem('hair',profile.hair),shoe=findItem('boots',profile.boots)
 const trim=parseInt(kit[8],16),edge=parseInt(shoe[8],16)
 box(trunk,shirt,0,.35,0,.7,.74,.39)
 box(trunk,shorts,0,-.045,0,.68,.19,.38)
 box(trunk,skin,0,1.025,0,.59,.56,.54)
 const style=cut[7],highlight=parseInt(cut[8],16)
 box(trunk,hair,0,1.27,0,.625,.132,.57)
 if([4,8,9].includes(style)){
  for(let i=0;i<7;i++){
   const h=.14+(.32-Math.abs(i-3)*.07)*(i%2?.78:1)
   for(const x of style===8?[-.16,.16]:[0]){
    box(trunk,hair,x,1.32+h/2,(i-3)*.09,.135,h,.105)
    box(trunk,highlight,x,1.32+h,(i-3)*.09,.139,.05,.106)
   }
  }
  if(style===9)box(trunk,hair,0,1.08,.287,.15,.39,.09)
 }else{
  box(trunk,hair,0,1.15,.115,.615,style===1?.14:.3,.36)
  if(style===2)box(trunk,hair,-.06,1.4,-.14,.55,.2,.39)
  if(style===3)for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)box(trunk,hair,i*.145,1.34+.055*((i+j)&1),j*.22,.19,.23,.245)
  if(style===5)for(let i=-2;i<=2;i++){box(trunk,hair,i*.12,1.1,.318,.08,.56,.11);box(trunk,highlight,i*.12,.86,.318,.085,.06,.12)}
  if(style===6)box(trunk,hair,0,1.44,0,.65,.31,.59)
  if(style===7)box(trunk,hair,0,1.05,.29,.61,.62,.15)
 }
 box(trunk,trim,0,.7,0,.36,.065,.406)
 for(const side of [-1,1]){
 const map=texture(64,64,c=>{
 c.fillStyle='#'+kit[4];c.fillRect(0,0,64,64);c.fillStyle='#'+kit[8]
 for(let x=0;x<16;x++)for(let y=0;y<16;y++)if(motif(kit[7],x,y))c.fillRect(x*4,y*4,4,4)
 if(kit[2]>35){c.fillStyle='#ffffff45';for(let i=0;i<64;i+=8)c.fillRect(i,0,1,64)}
 if(kit[2]>70){c.fillStyle='#ffdc78';c.fillRect(0,60,64,3);c.fillRect(0,0,3,64);c.fillRect(61,0,3,64)}
 })
 const panel=mesh(trunk,new T.PlaneGeometry(.7,.74),new T.MeshLambertMaterial({map}),0,.35,side*.196)
 if(side<0)panel.rotation.y=pi
 }
 const legs=[],arms=[]
 for(let s of [-1,1]){
  box(trunk,0x131221,s*.16,1.04,-.274,.05,.083,.01)
  box(trunk,skin,s*.3,.99,.02,.073,.12,.12)
  const arm=group(trunk,s*.445,.64,0);arm.rotation.z=s*.1;arms.push(arm)
  box(arm,trim,0,-.214,0,.21,.046,.366);box(arm,shirt,0,-.089,0,.205,.28,.36);box(arm,skin,0,-.455,0,.194,.46,.265)
  const leg=group(hero,s*.183,.845,0);legs.push(leg)
  box(leg,shorts,0,-.134,0,.313,.279,.36);box(leg,skin,0,-.38,0,.228,.25,.256)
  box(leg,trim,0,-.526,0,.235,.05,.255)
  box(leg,edge,0,-.834,-.065,.283,.047,.43)
  for(let i=0;i<1+shoe[7]%4;i++){
   const mark=box(leg,edge,0,-.754,.088-i*.075,.283,.115,.043)
   mark.rotation.x=(shoe[7]%3-1)*.52
  }
  if(shoe[7]>3)box(leg,edge,0,-.73,-.235,.276,.106,.1)
  if(shoe[7]>6)box(leg,0xffdb74,0,-.69,.097,.281,.09,.115)
  box(leg,white,0,-.61,0,.23,.27,.25);box(leg,paint('boots',profile.boots),0,-.758,-.065,.271,.175,.42)
 }
 const print=texture(512,512,c=>{
  c.shadowColor='#081326';c.shadowBlur=14;c.shadowOffsetY=6;c.fillStyle='#fff9dc' ;c.textAlign='center';c.font='900 83px Arial';c.fillText(profile.name,256,100,488)
  c.font='900 397px Arial';c.fillText(String(profile.num),246,456,462)
 })
 mesh(trunk,new T.PlaneGeometry(.61,.65),new T.MeshBasicMaterial({map:print,transparent:true}),0,.36,.198)
 return {hero,trunk,legs,arms}
 }
 let {hero,trunk,legs,arms}=player(scene,profile)
 function remove(g){
 g.removeFromParent()
 g.traverse(o=>{if(o.geometry&&o.geometry!==cube){o.geometry.dispose();o.material.map.dispose();mats.delete(o.material);o.material.dispose()}})
 }
 function change(){remove(hero);({hero,trunk,legs,arms}=player(scene,profile))}
 let studio,model,modelKey
 function portrait(out,data,angle){
 if(!studio){studio=new T.WebGLRenderer({alpha:true,antialias:false});studio.setSize(240,304,false)}
 const key=JSON.stringify([data.kit,data.hair,data.boots,data.name,data.num])
 if(key!==modelKey){
  if(model)remove(model.hero)
  const room=new T.Scene(),eye=new T.OrthographicCamera(-1.22,1.22,1.545,-1.545,.01,20)
  eye.position.set(0,1.68,6);eye.lookAt(0,1.31,0)
  const sun=new T.DirectionalLight(0xfff8ea,2.1);sun.position.set(3,5,4)
  room.add(new T.HemisphereLight(0xfff5ec,0xbecbff,1.65),sun)
  model={...player(room,data),room,eye};modelKey=key
 }
 model.hero.rotation.y=angle
 studio.render(model.room,model.eye)
 const ctx=out.getContext('2d')
 ctx.clearRect(0,0,out.width,out.height)
 ctx.drawImage(studio.domElement,0,0)
 }
 const ball=group()
 // One solid opaque surface. Project the twelve pentagons onto the sphere.
 const poles=new T.IcosahedronGeometry(1).attributes.position
 const axes=[]
 for(let i=0;i<poles.count;i++){
  const v=new T.Vector3().fromBufferAttribute(poles,i)
  if(!axes.some(a=>a.distanceTo(v)<.001))axes.push(v)
 }
 const skinBall=new T.MeshStandardMaterial({roughness:.72})
 skinBall.onBeforeCompile=shader=>{
  shader.uniforms.poles={value:axes}
  shader.vertexShader='varying vec3 ballDir;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nballDir=position;')
  shader.fragmentShader='varying vec3 ballDir;uniform vec3 poles[12];\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec3 nBall=normalize(ballDir);
   float nearDot=-2.,nextDot=-2.;
   for(int i=0;i<12;i++){
    float d=dot(nBall,poles[i]);
    nextDot=max(nextDot,min(d,nearDot));nearDot=max(d,nearDot);
   }
   float face=smoothstep(.299,.315,nearDot-nextDot);
   float stitch=1.-smoothstep(.0,.012,nearDot-nextDot);
   diffuseColor=vec4(mix(vec3(.99,.96,.89),vec3(.008,.013,.028),max(face,stitch*.48)),1.);
  `)
 }
 mesh(ball,new T.SphereGeometry(.20,40,28),skinBall,0,0,0)
 function shadow(radius){
  const m=mesh(scene,new T.CircleGeometry(radius,24),new T.MeshBasicMaterial({color:0x091b30,transparent:true,opacity:.38}),0,.036,0)
  m.rotation.x=-pi/2;return m
 }
 const sh=shadow(.54),bs=shadow(.19)
 const renderFlight=effects()
 const width=()=>Math.min(innerWidth,visualViewport?.width||innerWidth)
 function resize(){
  let w=width(),h=visualViewport?.height||innerHeight
  renderer.setSize(w,h,true);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 resize()
 function draw(t,p){
  const {x,z,run=0,kick=0,angle=0,bx,by,bz,follow=0,level=0,path=[]}=p
  hero.position.set(x,0,z);hero.rotation.y=angle
  const stride=sin(p.stride??t*16)*run
  trunk.position.y=.89+.012*sin(t*3)+.09*Math.abs(stride)
  trunk.rotation.x=-.14*run+.17*kick
  legs[0].rotation.x=stride*.68;legs[1].rotation.x=-stride*.68+kick
  arms[0].rotation.x=-stride*.72+.08*sin(t*2)+kick*.4
  arms[1].rotation.x=-arms[0].rotation.x
  sh.position.set(x-.12,.036,z+.16);sh.scale.set(1,1.22,1)
  ball.position.set(bx,by,bz);ball.rotation.x=bz*3
  bs.position.set(bx,.035,bz);bs.material.opacity=.55/(1+by*.85)
  train.position.x=36-(t*4)%72
  const a=p.orbit||0,dist=(p.zoom||1)*Math.max(4.65,2.15/camera.aspect),center=p.center??0
  camera.position.set(sin(a)*dist,1.88,center+cos(a)*dist)
  camera.position.lerp(new T.Vector3(bx+.42,by+.88,bz+2.7),follow)
  let target=new T.Vector3(0,1.31,center)
  target.lerp(new T.Vector3(bx,by+.15,bz-.6),follow);camera.lookAt(target)
  sky.position.copy(camera.position)
  renderFlight(renderer,scene,camera,ball,p,t)
 }
 return {draw,resize,portrait,change}
}
