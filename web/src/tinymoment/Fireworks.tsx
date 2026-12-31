import {useEffect,useRef} from 'react';

// Shell positions are fractional so a live display can enter fullscreen mid-flight.
const launches=[
 [.18,.24,0,1], [.82,.28,.28,.94], [.31,.16,.85,.64],
 [.72,.68,1.4,.83], [.12,.59,1.85,.7], [.88,.17,2.35,.68],
 [.62,.12,2.95,.68], [.26,.38,3.4,1.15], [.84,.47,4,1.12],
 [.49,.16,4.7,.72], [.1,.31,5.15,.84], [.74,.24,5.5,1.03]
];
const gold=['#ffca78','#ffe7ae','#ff939c','#b7cbff','#a4ffea','#e6a8ff'];
const daylight=['#d07a22','#ae4d88','#d44854','#5055aa','#078d92','#a54fbc'];

export default function Fireworks({dark}:{dark:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;
  const g=canvas?.getContext('2d');
  if(!canvas||!g)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const palette=dark?gold:daylight;
  const start=performance.now();
  let frame=0,width=0,height=0;
  const shells=launches.map(([x,y,delay,size],index)=>({
   x,y,delay,size,index,
   sparks:Array.from({length:92},(_,i)=>{
    const angle=i*2.39996+Math.random()*.07;
    const speed=(i%3===0?.53:1)*(.74+Math.random()*.36);
    return {dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed,life:1.18+Math.random()*1.12,phase:Math.random()*6};
   })
  }));
  function paint(){
   if(!g)return;
   const still=reduce.matches;
   const t=still?.85:(performance.now()-start)/1000;
   const scale=Math.min(width,height);
   g.clearRect(0,0,width,height);
   g.globalCompositeOperation=dark?'lighter':'source-over';
   g.lineCap='round';
   for(const shell of shells){
    const cycle=Math.floor((t-shell.delay+.7)/6.4);
    if(cycle<0)continue;
    const age=t-shell.delay-cycle*6.4;
    if(age>2.4||still&&age<.08)continue;
    const x=shell.x*width,y=shell.y*height,radius=scale*.238*shell.size;
    const color=palette[(shell.index+cycle)%palette.length];
    if(age<0){
     const f=Math.max(0,-age/.7),base=y+(height-y)*f*f;
     const trail=g.createLinearGradient(x,base,x,base+scale*.16);
     trail.addColorStop(0,color);trail.addColorStop(1,color+'00');
     g.globalAlpha=.84;g.fillStyle=trail;
     g.fillRect(x-1,base,2,scale*.16);
     continue;
    }
    const glow=g.createRadialGradient(x,y,0,x,y,radius*.9);
    glow.addColorStop(0,color);glow.addColorStop(1,color+'00');
    g.globalAlpha=(dark?.42:.25)*Math.exp(-age*3);
    g.fillStyle=glow;g.fillRect(x-radius,y-radius,radius*2,radius*2);
    const distance=radius*(1-Math.exp(-2.6*age));
    const before=radius*(1-Math.exp(-2.6*Math.max(0,age-.16)));
    const fall=radius*.14*age*age;
    for(const {dx,dy,life,phase} of shell.sparks){
     if(age>=life)continue;
     const headX=x+dx*distance,headY=y+dy*distance+fall;
     const fade=Math.min(1,(life-age)*1.35);
     const flicker=.8+.2*Math.cos(phase+age*17);
     g.strokeStyle=phase<1?palette[0]:color;
     g.globalAlpha=fade*flicker*(dark?.85:.7);
     g.lineWidth=Math.max(1,scale*.0021)*(.7+phase*.075);
     g.beginPath();g.moveTo(x+dx*before,y+dy*before+fall*.76);
     g.lineTo(headX,headY);g.stroke();
     g.fillStyle=dark?'#fff6d4':color;
     g.globalAlpha=fade*flicker;
     g.beginPath();g.arc(headX,headY,g.lineWidth*.8,0,Math.PI*2);g.fill();
    }
   }
   if(!still&&!document.hidden)frame=requestAnimationFrame(paint);
  }
  function resize(){
   if(!canvas||!g)return;
   cancelAnimationFrame(frame);
   const ratio=Math.min(2,window.devicePixelRatio||1);
   width=canvas.clientWidth;height=canvas.clientHeight;
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
   g.setTransform(ratio,0,0,ratio,0,0);paint();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);resize();
  reduce.addEventListener('change',resize);
  document.addEventListener('visibilitychange',resize);
  return ()=>{
   cancelAnimationFrame(frame);observer.disconnect();
   reduce.removeEventListener('change',resize);
   document.removeEventListener('visibilitychange',resize);
  };
 },[dark]);
 return <canvas ref={ref} className="moment-fireworks year-fireworks" aria-hidden="true"/>;
}
