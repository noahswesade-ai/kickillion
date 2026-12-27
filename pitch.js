import {theme,stages,stride} from './motion.js'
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
  fragmentShader:`uniform vec3 tint;uniform float stars;varying vec3 v;void main(){
  vec3 d=normalize(v);float h=d.y;
  vec3 c=mix(vec3(1.,.75,.53),vec3(.99,.53,.52),smoothstep(.0,.105,h));
  c=mix(c,vec3(.43,.34,.64),smoothstep(.09,.29,h));c=mix(c,vec3(.065,.14,.36),smoothstep(.23,.41,h));
  float s=distance(d,normalize(vec3(.155,.103,-1.)));
  c+=vec3(.68,.35,.08)*exp(-9.*s)+vec3(.5,.4,.27)*(1.-smoothstep(.025,.027,s));
  c=mix(c,tint,.22+.68*stars);
  vec2 cell=floor(d.xy*270.);
  float sparkle=step(.994,fract(sin(dot(cell,vec2(12.99,78.233)))*43758.54));
  c+=stars*sparkle;
  gl_FragColor=vec4(c,1.);}`}),0,0,0)
 sky.renderOrder=-2
 const land=texture(512,512,c=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.fillStyle=['#639726','#78ac32','#82b137','#76a22b'][(i%2)+2*(j%2)];c.fillRect(i*128,j*128,128,128)
  }
  for(let i=0;i<39000;i++){c.fillStyle=rnd()>.5?'#ffffff18':'#06280021';c.fillRect(rnd()*512,rnd()*512,1,3)}
 })
 land.wrapS=land.wrapT=T.RepeatWrapping;land.repeat.set(10,12);land.anisotropy=4
 // Only the turf base is shared across grounds.
 const accents=[0x868370,0x459acf,0xff963b,0xf4384e,0x57ccff,0xd66cff,0x3cffe2,0xa698ff,0xffd048]
 const fogs=[0xffd7b6,0xffcaac,0xe68c74,0x955579,0x233876,0x522981,0x82ceff,0x22145c,0x372369]
 const night=sky.material.uniforms.tint={value:new T.Color()}
 const starLight=sky.material.uniforms.stars={value:0}
 const white=0xfffbea,neon=accents.map(c=>flat(c)),lamp=flat(white)
 const grass=mesh(scene,new T.PlaneGeometry(200,1800),new T.MeshLambertMaterial({map:land}),0,0,-820)
 land.repeat.set(10,80)
 grass.rotation.x=-pi/2

 function flush(){
  const stands=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),batch.length)
  batch.forEach(([c,x,y,z,w,h,d],i)=>{
   stands.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
   stands.setColorAt(i,new T.Color(c))
  })
  stands.computeBoundingBox()
  sections.push(stands)
  scene.add(stands);batch.length=0
 }
 const ringGeo=new T.RingGeometry(2.42,2.5,48),chalk=flat(white)
 const sections=[],fans=[]
 const skins=[0xffbf89,0x985039,0x704030,0xe89c66]
 const boardArt=accents.map((a,i)=>new T.MeshBasicMaterial({map:texture(512,64,c=>{
  c.fillStyle='#101735';c.fillRect(0,0,512,64)
  c.fillStyle='#'+a.toString(16).padStart(6,'0');c.font='bold 41px monospace';c.textAlign='center'
  c.fillText(i%2?'» KICKILLION.IO «':'★ PLAY RARE ★',256,47)
 })}))
 function fan(x,y,z,stage){
  const skin=skins[Math.floor(rnd()*4)]
  box(null,[accents[stage],white,0x26263b,0xffaa74,accents[stage]][Math.floor(rnd()*5)],x,y+.27,z,.43,.55,.42)
  box(null,skin,x,y+.66,z,.31,.31,.31)
  box(null,0x29233a,x,y+.82,z,.33,.09,.33)
  fans.push({x,y,z,skin,phase:rnd()*6})
 }
 const roadColors=[0x776659,0x525060,0x414150,0x242638,0x25234b,0x202449,0x15224a,0x1e1440]
 const palette=[0x998365,0x459acf,0xff963b,0xf4384e,0x15c4aa,0xff8148,0x57ccff,0xd398ff,0xf353ff,0xffcd46,0x92efff,0x50ffc6,0x40baff,0xff9edb,0xff8540,0xceeaff,0x9582ff,0xff6688,0x40ffc5,0xc17bff,0xffb03e,0xffd048]
 for(let n=0;n<stages.length;n++){
  const i=theme(n),mid=-n*stride-1.42,near=mid+12,far=mid-12,len=24
  const w=7+n*.085,rows=n?2+Math.floor(n*.64):0
  const accent=palette[n]
  const outer=w+1.35+rows*.78,roof=2+rows*.64+Math.floor(rows/5)*.8
  const shell= n===0?2.95:3.35+n*.39,trim=n<2?0x8e6951:n<5?0x483a4b:n<10?0x233555:0x151636
  const ring=mesh(scene,ringGeo,chalk,0,.026,mid);ring.rotation.x=-pi/2
  for(const z of [near,mid,far])box(null,white,0,.014,z,w*2,.013,.08)
  const nameplate=new T.MeshBasicMaterial({map:texture(512,64,c=>{
   c.fillStyle='#101635';c.fillRect(0,0,512,64);c.fillStyle='#fff9dc'
   c.font='900 43px monospace';c.textAlign='center';c.fillText(stages[n].toUpperCase(),256,48,490)
  })})
  const sign=mesh(scene,new T.PlaneGeometry(8,1),nameplate,0,3.54,near+5.37)
  if(n>=4){
   const bands=1+Math.floor(n/5)
   for(let b=0;b<bands;b++){
    const y=4.2+b*.37
    box(null,b%2?white:accent,0,y,near+5.24,2*outer+.25,.13,.19)
   }
   for(const side of [-1,1]){
    for(let k=0;k<Math.floor(n/4);k++){
     const x=side*(4.4+k*.68),h=1.26+k*.42
     box(null,accent,x,3.5,near+5.16,.24,h,.21)
     box(null,white,x,3.49+h/2,near+5.16,.24,.13,.21)
    }
    if(n>=8){
     const x=side*(outer-.81),h=shell+1+n*.08
     box(null,trim,x,h/2,near+4.84,1.7,h,1.36)
     box(null,accent,x,h/2,near+5.56,.86,h,.1)
     for(let j=0;j<3;j++)box(null,j===1?white:accent,x,h+j*.35,near+4.84,2-j*.54,.38,1.55-j*.3)
    }
   }
  }
  box(null,trim,0,3.54,near+5.11,8.2,1.05,.48)
  for(const s of [-1,1]){
   box(null,white,s*w,.015,mid,.08,.014,len)
   box(null,n?accent:0x906648,s*(w+.55),.32,mid,.12,.64,len)
   for(let z=near-1;z>far;z-=2.2){
    box(null,n?trim:0x664630,s*(w+.54),.45,z,.12,.9,.13)
    if(n<=1){
     box(null,0x644232,s*(outer+3),1,z,.35,2,.35)
     box(null,0x40752f,s*(outer+3),2.6,z,2,2+rnd()*2,2)
    }
   }
   for(let j=0;j<rows;j++){
    const x=s*(w+1.22+j*.78),h=.5+j*.64+Math.floor(j/5)*.8
    box(null,j%5===4?accent:n===1?0x9a653f:trim,x,h/2,mid,.79,h,len)
    for(let z=near-.55;z>far;z-=1.01)if(n>=3||rnd()>.42)fan(x,h,z,n?i:0)
    if(j%5===4)box(null,accent,x,h-.18,mid,.83,.25,len)
   }
   if(n>=2){
    // Roof load goes to the outer wall. All lights sit on the roof deck.
    box(null,trim,s*(outer-.14),roof/2,mid,.28,roof,len)
    box(null,trim,s*(w+outer)/2,roof,mid,outer-w,.48,len)
    box(null,accent,s*w,roof,mid,.17,.48,len)
    for(let j=0;j<1+Math.floor(n/5);j++)box(null,j%2?white:accent,s*(w+.25+j*.52),roof-.28,mid,.21,.08,len)
    for(let z of [mid-7.5,mid+7.5]){
     const x=s*(w+1.4),h=roof+1.35
     box(null,trim,x,roof+.5,z,.29,.55,.31)
     box(null,0x18182a,x,h,z,2.52,1.22,.3)
     for(let k=-2;k<=2;k++)for(let r=-1;r<=1;r++)box(null,white,x+k*.47,h+r*.36,z+.18,.41,.29,.1)
    }
    for(let j=-1;j<=1;j++){
     const panel=mesh(scene,new T.PlaneGeometry(7.7,.64),boardArt[i],s*(w+.45),.34,mid+j*7.9)
     panel.rotation.y=-s*pi/2
    }
   }
   for(const dir of [-1,1]){
    const end=mid+dir*12
    const front=end+dir*5
    // Five-unit deep tunnel, open only on the axis. End seats face the grass.
    for(let j=0;j<Math.min(8,1+Math.floor(n*.55));j++){
     const h=.55+j*.53,z=end+dir*(.36+j*.53)
     box(null,j%3?trim:accent,s*(w+1.87)/2,h/2,z,w-1.87,h,.54)
     for(let x=2.22;x<w;x+=.82)if(n||rnd()>.6)fan(s*x,h,z,i)
    }
    box(null,trim,s*1.77,1.29,end+dir*2.5,.18,2.58,5)
    box(null,accent,s*1.66,1.14,end+dir*2.5,.05,.13,5)
    box(null,white,s*1.66,2.43,end+dir*2.5,.055,.07,5)
    box(null,trim,s*(outer+1.68)/2,shell/2,front-dir*.16,outer-1.68,shell,.32)
    box(null,trim,s*(outer-.13),shell/2,end+dir*2.5,.26,shell,5)
    box(null,accent,s*1.76,1.33,front+dir*.06,.17,2.66,.14)
    if(s===1){
     box(null,trim,0,2.72,end+dir*2.5,3.54,.28,5)
     box(null,trim,0,(shell+2.6)/2,front-dir*.16,3.37,shell-2.6,.32)
     box(null,accent,0,2.63,front+dir*.06,3.69,.13,.14)
     box(null,accent,0,shell-.11,front+dir*.05,outer*2,.22,.15)
     box(null,0x484455,0,.006,end+dir*2.5,3.34,.014,5)
    }
    for(let x=2.25;x<outer-.35;x+=1.38){
     box(null,n<3?0xb8936f:accent,s*x,shell/2,front+dir*.06,.17,shell,.18)
     if(n>=2&&x+1.25<outer)for(let y=1;y<shell-.5;y+=1.17)
      box(null,(n>5&&rnd()>.55)?0xffdf8d:0x6893ad,s*(x+.68),y,front+dir*.02,1.04,.68,.06)
     if(n>=6)box(null,white,s*x,shell-.15,front+dir*.18,.12,.2,.13)
     if(n>=10)box(null,accent,s*x,shell+.18+.4*sin(x),front-dir*.17,.24,1.1+.8*sin(x),.31)
    }
    if(n>=2){
     const ad=mesh(scene,new T.PlaneGeometry(w-2,.54),boardArt[i],s*(w+1.87)/2,.29,end-dir*.02)
     if(dir===1)ad.rotation.y=pi
    }
   }
    box(null,trim,s*(outer+w)/2,shell/2,far-.37,outer-w,shell,.4)
   if(n>=4){
    for(let j=0;j<Math.floor(n/5)+1;j++){
     const y=2.2+1.18*j
     box(null,accent,s*(outer+w)/2,y,far-.13,outer-w,.19,.23)
     box(null,white,s*(outer+w)/2,y+.15,far-.13,outer-w,.08,.23)
    }
   }
   if(n===21)continue
   const road=mid-26
   if(s===1){
    box(null,roadColors[i],0,.002,road,110,.022,18)
    for(let x=-46;x<46;x+=3)if(Math.abs(x)>2)box(null,0xffdf8a,x,.018,road,1.5,.008,.1)
    for(let j=-5;j<=5;j++)box(null,white,0,.018,road+j*.81,3.2,.009,.32)
    for(const dir of [-1,1]){
     box(null,n<4?0xaba39a:0x777e9b,0,.014,road+dir*6.86,110,.009,4.23)
     box(null,palette[n+1],0,.023,road+dir*4.8,110,.009,.13)
    }
   }
   for(let j=0;j<4;j++){
    const x=s*(4.1+j*4.2),h=2.7+n*.13
    for(const dir of [-1,1]){
     const z=road+dir*5.25
     box(null,trim,x,h/2,z,.13,h,.13)
     box(null,white,x,h,z,.48,.35,.48)
     if(n>=2)box(null,palette[n+1],x+s*.43,h-.8,z,.72,1.33,.1)
    }
   }
   for(let j=0;j<4;j++){
    const x=s*(25+j*5.5),h=3+n*.73+rnd()*(4+n)
    for(const dir of [-1,1]){
     const z=road+dir*8
     box(null,n<2?0xb47054:0x1f2447,x,h/2,z,4,h,4)
     box(null,accent,x,h,z,4.2,.28,4.2)
     for(let y=.8;y<h;y+=1.6)for(let k=-1;k<=1;k++)box(null,rnd()>.4?0xffdb94:accent,x+k,y,z-dir*2.03,.61,.66,.08)
    }
   }
  }
  flush()
 }
 const hands=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),6000)
 hands.frustumCulled=false;hands.count=0;scene.add(hands)
 const bone=new T.Object3D(),skinColor=new T.Color()
 function cheer(t,p){
  let n=0
  if(p.cheer>0)for(const f of fans){
   if(Math.abs(f.z-p.bz)>43||n>=6000)continue
   const wave=p.cheer*(.85+.15*sin(t*12+f.phase))
   for(const s of [-1,1]){
    bone.position.set(f.x+s*.29,f.y+.22+.51*wave,f.z+.04)
    bone.rotation.z=-s*.53;bone.scale.set(.115,.61,.13);bone.updateMatrix()
    hands.setMatrixAt(n,bone.matrix);hands.setColorAt(n++,skinColor.setHex(f.skin))
   }
  }
  hands.count=n
  if(n){hands.instanceMatrix.needsUpdate=true;hands.instanceColor.needsUpdate=true}
 }
 const starShape=new T.Shape()
 for(let i=0;i<10;i++){
  const a=pi/2+i*pi/5,r=i%2?2.45:5.6
  starShape[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)
 }
 const star=mesh(scene,new T.ShapeGeometry(starShape),new T.MeshBasicMaterial({color:0xffe552,fog:false,side:T.DoubleSide}),0,7,-1103)
 star.scale.setScalar(.39)
 const inset=mesh(scene,star.geometry,new T.MeshBasicMaterial({color:0xffae17,fog:false,side:T.DoubleSide}),0,0,-1102.94)
 inset.scale.setScalar(.32)
 const core=mesh(scene,star.geometry,new T.MeshBasicMaterial({color:0xfff9ac,fog:false,side:T.DoubleSide}),0,0,-1102.9)
 core.scale.setScalar(.26)
 const planet=mesh(scene,new T.SphereGeometry(12,24,16),flat(0x9b85ff),-10,15,0)
 const halo=mesh(scene,new T.RingGeometry(15,18,48),flat(0xffcbec),-10,15,0)
 halo.rotation.x=1.28;halo.rotation.y=.28
 function surroundings(t,p){
  const m=Math.max(0,p.distance||0),n=Math.min(21,Math.floor(m/stride)),i=theme(n),next=theme(Math.min(21,n+1))
  const f=Math.min(1,Math.max(0,(m-n*stride-17)/18))
  scene.fog.color.setHex(fogs[i]).lerp(new T.Color(fogs[next]),f)
  scene.fog.density=i<3?.027:.016
  night.value.copy(scene.fog.color)
  starLight.value=[0,0,0,.2,.6,.75,.22,1,1][i]
  star.visible=inset.visible=core.visible=m>=1080;star.position.y=inset.position.y=core.position.y=3.25+.12*sin(t*2)
  planet.visible=halo.visible=i===7
  planet.position.z=halo.position.z=p.center-62
  grass.material.color.setHex([0xffecc5,0xf5ffda,0xffffff,0xafffcc,0x77ffd5,0x95d4ff,0x59fffe,0x9494ff,0xffde77][i])
 }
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
 })
 const panel=mesh(trunk,new T.PlaneGeometry(.7,.74),new T.MeshLambertMaterial({map}),0,.35,side*.196)
 if(side<0)panel.rotation.y=pi
 }
 box(trunk,0x762f24,0,.888,-.276,.14,.044,.017)
 box(trunk,white,0,.902,-.288,.114,.021,.012)
 const legs=[],arms=[]
 for(let s of [-1,1]){
  box(trunk,0x131221,s*.16,1.04,-.274,.05,.083,.01)
  box(trunk,skin,s*.3,.99,.02,.073,.12,.12)
  const arm=group(trunk,s*.445,.64,0);arm.rotation.z=s*.1;arms.push(arm)
  box(arm,trim,0,-.214,0,.21,.046,.366);box(arm,shirt,0,-.089,0,.205,.28,.36);box(arm,skin,0,-.304,0,.194,.16,.265)
  const elbow=arm.userData.elbow=group(arm,0,-.36,0)
  box(elbow,skin,0,-.158,0,.194,.34,.265)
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
 function portrait(out,data,angle,pose=-1){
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
 const {hero:body,trunk:chest,arms:aa,legs:ll}=model
 body.rotation.y=angle
 // Shoulder spread, elbow flex, hip spread, high knee, lean, twist.
 const [spread,bend,feet,knee,lean,tilt]=[
  [[.78,.78],[0,0],.47,0,-.09,0],
  [[2.66,2.66],[0,0],.14,0,-.14,0],
  [[1.63,1.63],[0,0],.17,.43,.13,.19],
  [[1.24,1.24],[1.5,1.5],.25,0,-.1,0],
  [[.38,2.91],[0,.1],.22,1.25,-.16,-.12],
  [[2.26,1.16],[.09,1.93],.38,0,.15,-.22],
  [[.2,.2],[0,0],.15,0,0,0],
  [[2.48,2.48],[.54,.54],.31,0,-.22,0],
  [[0,0],[0,0],.15,0,-.14,0],
  [[0,0],[0,0],.32,0,-.09,.04],
  [[0,0],[0,0],.18,0,.05,0]
 ][pose]||[[.1,.1],[0,0],0,0,0,0]
 body.position.y=-.83*(1-cos(feet))
 chest.rotation.set(lean,0,tilt)
 aa.forEach((a,i)=>{
  const side=i?1:-1
  a.rotation.set(pose===6?1.38:0,0,side*(pose===6?-.78:spread[i]),'ZXY')
  a.userData.elbow.rotation.set(pose===5&&i===1?1.15:0,0,side*bend[i])
  ll[i].rotation.set(i?knee:0,0,side*feet)
 })

 // Local joint coordinates relative to the shirt, so gestures follow the torso.
 const custom=[6,8,9,10].includes(pose)
 if(!model.gestures){
  const rig=group(chest)
  const limbs=[-1,1].map(side=>{
   const upper=box(rig,paint('kit',data.kit),0,0,0,1,1,1)
   const cuff=box(rig,parseInt(findItem('kit',data.kit)[8],16),0,0,0,1,1,1)
   const fore=box(rig,0xe59653,0,0,0,1,1,1)
   const palm=box(rig,0xffb978,0,0,0,.151,.16,.16)
   const finger=box(rig,0xffb978,0,0,0,.065,.19,.075)
   return {side,upper,cuff,fore,palm,finger}
  })
  model.gestures={rig,limbs}
 }
 const {rig,limbs}=model.gestures
 rig.visible=custom
 aa.forEach(a=>a.visible=!custom)
 function segment(obj,a,b,w){
  const delta=b.clone().sub(a)
  obj.position.copy(a).lerp(b,.5)
  obj.scale.set(w,delta.length()+.018,w)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 }
 if(custom)for(const {side:s,upper,cuff,fore,palm,finger} of limbs){
  const v=(x,y,z)=>new T.Vector3(x,y,z),shoulder=v(s*.386,.612,0)
  let elbow,hand
  if(pose===6){
   // Fold both arms tightly, one wrist over the other, gripping the sleeves.
   elbow=v(s*.32,s>0?.27:.22,s>0?-.32:-.46)
   hand=v(-s*.36,s>0?.45:.61,s>0?-.33:-.47)
  }else if(pose===8){
   elbow=v(s*.61,.94,.04);hand=v(s*.54,1.35,.04)
  }else if(pose===9){
   elbow=v(s*.78,.72,-.04);hand=v(s*.39,1.04,-.08)
  }else if(s<0){
   elbow=v(-.32,.37,-.42);hand=v(-.015,.73,-.395)
  }else{
   elbow=v(.52,.3,.04);hand=v(.54,-.055,.035)
  }
  const seam=shoulder.clone().lerp(elbow,.87)
  segment(upper,shoulder,seam,.215);segment(cuff,seam,elbow,.218)
  segment(fore,elbow,hand,.148)
  palm.position.copy(hand)
  finger.visible=pose===8||pose===10&&s<0
  finger.position.copy(hand);finger.position.y+=.15
  if(pose===8)finger.position.x+=s*.048
 }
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
 const target=new T.Vector3(),chase=new T.Vector3()
 const width=()=>Math.min(innerWidth,visualViewport?.width||innerWidth)
 function resize(){
  let w=width(),h=visualViewport?.height||innerHeight
  renderer.setSize(w,h,true);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 resize()
 function draw(t,p){
  const {x,z,run=0,kick=0,angle=0,bx,by,bz,follow=0,level=0,path=[]}=p
  hero.position.set(x,0,z);hero.rotation.y=angle
  const gait=sin(p.stride??t*16)*run
  trunk.position.y=.89+.012*sin(t*3)+.09*Math.abs(gait)
  trunk.rotation.x=-.14*run+.17*kick
  legs[0].rotation.x=gait*.68;legs[1].rotation.x=-gait*.68+kick
  arms[0].rotation.x=-gait*.72+.08*sin(t*2)+kick*.4
  arms[1].rotation.x=-arms[0].rotation.x
  sh.position.set(x-.12,.036,z+.16);sh.scale.set(1,1.22,1)
  ball.position.set(bx,by,bz);ball.rotation.x=bz*3
  bs.position.set(bx,.035,bz);bs.material.opacity=.55/(1+by*.85)
  surroundings(t,p);cheer(t,p)
  for(const section of sections){
   const b=section.boundingBox
   section.visible=b.max.z>bz-125&&b.min.z<bz+25
  }
  const a=p.orbit||0,dist=(p.zoom||1)*Math.max(4.65,2.15/camera.aspect),center=p.center??0
  camera.position.set(sin(a)*dist,1.88,center+cos(a)*dist)
  // Track steep climbs immediately so the ball stays in frame while
  // the horizontal chase camera is still easing in.
  const lift=level>=3?Math.max(0,by-.21)*(1-follow):0
  camera.position.lerp(chase.set(bx+.42,by+.88,bz+2.7),follow)
  camera.position.y+=lift
  const local=(p.distance||0)%stride
  const street=Math.max(0,Math.min(1,(local-17)/5,(35-local)/5))*(1-follow)
  camera.fov=49+street*10
  camera.updateProjectionMatrix()
  target.set(0,1.31+.51*street,center)
  target.lerp(chase.set(bx,by+.15,bz-.6),follow);target.y+=lift;camera.lookAt(target)
  sky.position.copy(camera.position)
  renderFlight(renderer,scene,camera,ball,p,t)
 }
 return {draw,resize,portrait,change}
}
