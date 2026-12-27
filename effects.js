import * as T from 'three'
// Sample only the outer part of the view for acceleration blur. The wake is
// clipped against the projected ball and curves away from its trailing edge.
export function effects(){
 const buffer=new T.WebGLRenderTarget(1,1,{depthBuffer:true})
 const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={frame:{value:buffer.texture},origin:{value:new T.Vector2()},radius:{value:0},clock:{value:0},aspect:{value:1},power:{value:0},tier:{value:1}}
 const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D frame;
 uniform vec2 origin;
 uniform float radius,clock,aspect,power,tier;
 varying vec2 v;
 void main(){
  vec2 rel=v-origin;
  vec2 p=rel*vec2(aspect,1.);
  float r=length(p);
  float intense=pow(max((tier-1.)/3.,0.),2.);
  float outer=smoothstep(.22,.6,length(rel))*power*intense;
  vec3 c=texture2D(frame,v).rgb;
  if(outer>.002){
   for(int i=1;i<9;i++){
    c+=texture2D(frame,v-rel*(float(i)*.024*outer)).rgb;
   }
   c/=9.;
   float ray=sin(floor(atan(p.y,p.x)*105.)*83.14);
   c+=vec3(.65,.39,.2)*outer*step(.91,ray)*pow(max(0.,sin(48.*r-clock*25.+ray*63.)),5.);
  }
  if(r>radius*1.04){
   float side=tier==2.||tier==4.?1.:-1.;
   vec2 axis=normalize(vec2(.38*side,-1.));
   float along=dot(p,axis);
   float len=radius*(1.+tier*1.18)*power;
   float f=clamp((along-radius*.7)/max(.001,len),0.,1.);
   float bend=side*.16*along*f+radius*.12*f*sin(20.*f-clock*14.);
   float lateral=abs(dot(p,vec2(-axis.y,axis.x))+bend)/radius;
   float w=max(.001,(1.-f)*(.73+.14*sin(clock*23.-21.*f)+.09*sin(36.*f+clock*17.)));
   float mask=smoothstep(.45,1.,along/radius)*(1.-f)*power;
   vec3 tint=tier<1.5?vec3(.04,.74,1.):tier<2.5?vec3(.05,.35,1.):tier<3.5?vec3(1.,.045,.008):vec3(1.,.48,.018);
   c+=tint*mask*exp(-lateral*1.8)*1.3;
   c=mix(c,tint,mask*(1.-smoothstep(w*.72,w,lateral)));
   c+=vec3(1.,.94,.69)*mask*(1.-smoothstep(.0,.48*w,lateral))*2.;
   if(tier>=3.){
    float fleck=sin(floor((along+clock*.61)*86.)*8.15+floor(lateral*21.)*128.);
    c+=tint*mask*step(.963,fleck)*step(lateral,1.8)*2.;
   }
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 const point=new T.Vector3()
 // Draw through the complete flight pipeline once before play. A zero-power
 // pass shows the unchanged scene while Three allocates and links both passes.
 let prepared=false
 return (renderer,scene,camera,ball,p,t)=>{
  const {width,height}=renderer.domElement
  if(!width||!height)return
  if(!p.speed&&prepared&&width===buffer.width&&height===buffer.height){
   renderer.render(scene,camera);return
  }
  if(buffer.width!==width||buffer.height!==height)buffer.setSize(width,height)
  renderer.setRenderTarget(buffer);renderer.render(scene,camera);renderer.setRenderTarget(null)
  point.copy(ball.position).project(camera)
  u.origin.value.set(point.x*.5+.5,point.y*.5+.5)
  u.radius.value=.201/(2*Math.tan(camera.fov*Math.PI/360)*camera.position.distanceTo(ball.position))
  u.aspect.value=camera.aspect;u.clock.value=t;u.tier.value=[0,1,1.6,2,3,4][p.level];u.power.value=p.speed||0
  renderer.render(post,lens)
  prepared=true
 }
}
