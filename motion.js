export const clamp=u=>Math.max(0,Math.min(u,1))
export function ease(u){u=clamp(u);return u*u*(3-2*u)}
export function ready(center=0){return {center,x:-.64,z:center,bx:.49,by:.21,bz:center-1.42,zoom:1.19}}
// Five route metres per scene unit. The roll after impact is included.
export const metres=[2,50,85,140,380,1000]
export const stages=['Sunday Park','Local Ground','City Stand','Derby Bowl','Harbour End','Beacon Park','Floodlight Arena','Royal Terrace','Champions Dome','Crown Plaza','Diamond Bowl','Aurora Field','Sky Stadium','Cloud Palace','Solar Spire','Lunar Park','Orbit Arena','Nova Dome','Galaxy Ring','Nebula Crown','Zenith Palace','Ultimate Star']
const roads=['Market','Station','Derby','Harbour','Beacon','Lantern','Regent','Champions','Crown','Diamond','Aurora','Sky','Cloud','Solar','Moon','Orbit','Nova','Galaxy','Nebula','Zenith','Starlight']
export const stride=52
export const theme=i=>[0,1,2,3,3,4,4,4,5,5,5,6,6,6,6,7,7,7,7,7,7,8][i]
export function locationName(d){
 const i=Math.max(0,Math.floor(d/stride)),x=d-i*stride
 if(x>17&&x<35)return roads[i]+' '+(i<3?'Street':i<9?'Avenue':'Boulevard')
 if(x>12&&x<=17)return stages[i]+' · Exit'
 if(x>=35&&x<40)return stages[i+1]+' · Tunnel'
 return stages[x>=40?i+1:i]
}
export const travelled=(run,count=run.length)=>run.slice(0,count).reduce((m,l)=>m+(metres[l]||0),0)
// Physical coordinates are independent of score metres. A lofted shot aims at midfield.
export function landing(d,l){
 if(l<0)return d
 if(l<3)return d+[.42,11,19][l]
 const local=d%stride
 return (Math.floor(d/stride)+(local>27?1:0)+l-2)*stride
}
export const route=(run,count=run.length)=>run.slice(0,count).reduce(landing,0)
export function position(p,d){
 p.center-=d;p.bz-=d;p.z-=d
 p.distance=-p.bz-1.42
 return p
}
export const runTimes=[.48,.67,.77,.88,1.17,1.55]
export const flightTimes=[.94,1.58,1.84,2.1,2.84,3.55]
export function shot(level,elapsed,short=false,origin=0){
 const distance=landing(origin,level)-origin,height=[0,.73,1.29,10,16,24][level]
 const duration=flightTimes[level]
 const t=short?elapsed*3:elapsed
 const contact=runTimes[level],land=contact+duration,rest=land+.45,end=rest+1.23
 const u=clamp((t-contact)/duration),arrival=clamp((t-rest)/1.23)
 const progress=clamp(t/contact)
 const run=ease(progress)
 const windup=[0,.05,.1,.14,.26,.4][level]*Math.sin(Math.PI*progress)
 const swing=t-contact
 const p=ready()
 p.zoom=short?1.19:1.19-.26*run+.26*ease(u*2)
 p.origin=origin;p.short=short;p.elapsed=elapsed;p.level=level;p.x+=run*.95-windup*.5;p.z+=windup-run*.78
 p.run=Math.sin(run*Math.PI);p.stride=progress*(2+level)*Math.PI;p.angle=-.48*p.run
 // The toe reaches the ball mid-swing. Follow through past impact without
 // pausing at the apex or resetting the running stride on the hit frame.
 const peak=level?1.12:.64
 const backswing=ease((swing+.34)/.22)
 const extension=ease((swing+.12)/(level?.21:.178))
 p.kick=-.55*backswing+(peak+.55)*extension-peak*ease((swing-(level?.09:.058))/.27)
 const arc=s=>4*s*(1-s)
 const flight=s=>({x:.49+Math.sin(Math.PI*s)*[0,.43,.53,-1.7,2.9,-3][level],y:.21+height*arc(s),z:-1.42-(distance-(level ? .94 : 0))*s})
 // Blend the launch into full flight over the first 100 ms. Keep both
 // the landing time and the exact distance of every shot unchanged.
 const ramp=.1/duration
 const travel=(u<ramp?u*u/(2*ramp):u-ramp/2)/(1-ramp/2)
 const b=flight(level&&level<=2?travel+.22*travel*(1-travel):level?travel:1-(1-travel)**2)
 if(level>=3){
  // If the shot starts beneath a lintel, clear its mouth before climbing.
  const x=origin%stride,d=-b.z-1.42
  const delay=x>3&&x<21?21-x:x>=27&&x<44?44-x:0
  const air=clamp((d-delay)/(distance-.94-delay))
  const peak=height+theme(Math.round((origin+distance)/stride))*.85
  b.y=.21+peak*(1-Math.exp(-air*9))*(1-Math.exp(-(1-air)*9))
  b.x=.49+Math.sin(Math.PI*air)*[0,0,0,-1.7,2.9,-3][level]
 }
 p.bx=b.x;p.by=b.y;p.bz=b.z
 const bounce=clamp((t-land)/.45)
 if(t>=contact)delete p.stride
 if(level===0){
  p.center=b.z+1.42
  const approach=ease((t-contact-.37)/1.2)
  p.x-=.95*approach
  p.z-=(distance-.78)*approach
  p.run+=.3*Math.sin(Math.PI*approach)
  return {pose:p,hit:t>=contact,landed:t>=land,done:t>=land+.7}
 }
 p.cheer=level>=2?ease((t-land+.12)/.3)*(1-ease((t-land-1.6)/1.2)):0
 p.by+=Math.abs(Math.sin(bounce*Math.PI*2))*(level<=2?.19:.42)*(1-bounce)
 p.bz-=(1-(1-bounce)**2)*.94

 p.follow=short?0:level<=2?.48*ease(u/.48)*(1-ease((u-.71+.36*bounce)/.65)):ease(u*5)*(1-ease(bounce))
 p.center=b.z+1.42-.94*ease(bounce)
 // Let the ball separate visibly from the boot before the camera catches up.
 p.center*=ease((t-contact)/.28)
 p.speed=short?0:(level<=2?.62*ease(u*3):ease(u*7))*(1-ease((u-.83)*6))
 if(t>land){
  p.x=-.64-.6*(1-arrival)**2;p.z=p.center+6.6*(1-arrival)**1.35
  p.run=1-ease((arrival-.78)/.22)
 }
 if(level<=2&&t>=contact){
  const jog=ease((t-land-.18)/1.5)
  p.x=.31- .95*jog
  p.z=-.78-(distance-.78)*jog
  p.run=Math.sin(Math.PI*jog)

 }
 return {pose:p,hit:t>=contact,landed:t>=land,done:t>=end}
}
