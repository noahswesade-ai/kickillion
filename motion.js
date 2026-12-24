export const clamp=u=>Math.max(0,Math.min(u,1))
export function ease(u){u=clamp(u);return u*u*(3-2*u)}
export function ready(center=0){return {center,x:-.64,z:center,bx:.49,by:.21,bz:center-1.42,zoom:1.19}}
export const lengths=[1.35,9,29,60,106]
export const runTimes=[.48,.67,.88,1.17,1.55]
export const flightTimes=[.94,1.16,1.39,1.95,3.55]
export function shot(level,elapsed,short=false){
 const distance=lengths[level],height=[0,1.25,5.6,12,22][level]
 const duration=flightTimes[level]
 const t=short?elapsed*3:elapsed
 const contact=runTimes[level],land=contact+duration,rest=land+.45,end=rest+1.23
 const u=clamp((t-contact)/duration),arrival=clamp((t-rest)/1.23)
 const progress=clamp(t/contact)
 const run=ease(progress)
 const windup=[0,.05,.14,.26,.4][level]*Math.sin(Math.PI*progress)
 const swing=t-contact
 const p=ready()
 p.zoom=short?1.19:1.19-.26*run+.26*ease(u*2)
 p.level=level;p.x+=run*.95-windup*.5;p.z+=windup-run*.78
 p.run=Math.sin(run*Math.PI);p.stride=progress*(2+level)*Math.PI;p.angle=-.48*p.run
 p.kick=(level?1.12:.64)*(ease((swing+.15)/.15)-ease((swing-.03)/.28))-.55*Math.sin(Math.PI*clamp((swing+.34)/.23))
 const arc=s=>4*s*(1-s)
 const flight=s=>({x:.49+Math.sin(Math.PI*s)*[0,1.15,-1.7,2.9,-3][level],y:.21+height*arc(s),z:-1.42-distance*s})
 const b=flight(level?u:1-(1-u)**2)
 p.bx=b.x;p.by=b.y;p.bz=b.z
 const bounce=clamp((t-land)/.45)
 if(t>=contact)delete p.stride
 if(level===0){
  p.center=-distance*ease(u)
  const approach=ease((t-contact-.37)/1.2)
  p.x-=.95*approach;p.z-=(distance-.78)*approach
  p.run+=.3*Math.sin(Math.PI*approach)
  return {pose:p,hit:t>=contact,landed:t>=land,done:t>=land+.7}
 }
 p.by+=Math.abs(Math.sin(bounce*Math.PI*2))*.42*(1-bounce)
 p.bz-=ease(bounce)*.94
 p.follow=short?0:ease(u*5)*(1-ease(bounce))
 p.center=(-distance-.94)*ease(u)
 p.speed=short?0:ease(u*7)*(1-ease((u-.83)*6))
 if(t>land){
  p.x=-.64-2*(1-arrival)**2;p.z=p.center+6.6*(1-arrival)**1.35
  p.run=1-ease((arrival-.78)/.22)
 }
 return {pose:p,hit:t>=contact,landed:t>=land,done:t>=end}
}
