// Time is expressed as progress through a chapter. Both directions use the same curves.
window.shotAt=u=>{
 const fade=(a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)}
 const section=u<.56?0:u<1.86?1:u<2.95?2:3
 const city=fade(1.85,2.077),family=fade(2.865,3.105)
 const levels=[
  1-fade(.115,.416),fade(.62,.875)*(1-fade(1.308,1.567)),
  fade(2.01,2.225)*(1-fade(2.711,2.936)),fade(3.024,3.25)
 ]
 const details=[1-fade(.054,.32),fade(.737,.974),fade(2.126,2.346),fade(3.122,3.358)]
 const actions=[1-fade(.025,.25),fade(.815,1.015),fade(2.204,2.41),fade(3.198,3.405)]
 const offsets=[-36*(1-levels[0]),32*(1-fade(.62,.875))-28*fade(1.308,1.567),32*(1-fade(2.01,2.225))-25*fade(2.711,2.936),34*(1-levels[3])]
 return {section,city,family,levels,details,actions,offsets,cityScale:1.005+.08*fade(1.79,3.2),familyScale:1.063-.058*fade(2.77,3.96)}
}
