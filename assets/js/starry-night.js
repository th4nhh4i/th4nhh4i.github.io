// Vincent van Gogh, The Starry Night (1889), public domain.
// https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg
// Paths follow the brushwork of the 1280 by 1014 reproduction.
(() => {
  const canvas = document.querySelector('.starry-night canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const flows = [
    ['M0 141 C87 391 272 307 395 223 S762 147 788 291 C805 414 660 439 643 353 Q639 330 650 324',45,550],
    ['M0 240 C130 430 272 347 416 251 S709 244 702 326 Q694 371 651 354',33,400],
    ['M0 314 C135 496 297 359 423 280 Q520 207 584 257',29,280],
    ['M307 500 C389 445 475 412 516 336 C552 272 597 298 608 348 C635 463 760 449 839 402 C939 340 985 473 918 517 Q851 563 837 490 Q837 464 860 474',27,460],
    ['M530 314 C484 481 662 527 786 440 S988 520 877 531',34,260],
    ['M8 99 C195 94 362 138 534 122 S775 41 849 2',18,205],
    ['M830 -20 C814 171 960 96 985 244 S1193 377 1280 311',22,190],
    ['M760 136 C876 175 769 344 914 346 S1030 445 1280 362',19,220],
    ['M308 604 C510 775 652 522 886 582 S1114 435 1280 412',29,200]
  ];
  const tau = 2*Math.PI;
  const strokes = [];
  for (const [d,width,count] of flows) {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);
    const length = Math.floor(path.getTotalLength());
    const line = Array.from({length},(_,i)=>path.getPointAtLength(i));
    for (let i=0;i<count;i++) {
      const side = (Math.random()-.5)*width*2;
      const speed = 22 + Math.random()*36;
      strokes.push({line,side,speed,offset:Math.random()*length,
        size:4+Math.random()*16,weight:.65+Math.random()*2.1,
        color:['#c0eeff','#f3f5c9','#70c7ff','#09246a'][i%4]});
    }
  }
  const stars = [[1158,174,147],[902,236,60],[785,93,66],[304,180,47],[416,330,34],[450,540,90],[138,46,66],[170,485,38],[59,461,25],[530,63,34],[444,41,45]];
  const sky = new Path2D('M0 0H1280V690H351L310 498L280 302L251 237L265 89L248 49L230 151L237 285L212 412L189 315L194 499L137 690H0Z');
  function paint(seconds) {
    const w=canvas.width,h=canvas.height;
    const scale=Math.max(w/1280,h/1014);
    ctx.setTransform(scale,0,0,scale,(w-1280*scale)*.95,(h-1014*scale)*.15);
    ctx.clearRect(0,0,1280,1014);
    ctx.save();
    ctx.clip(sky);
    ctx.lineCap='round';
    for (const {line,side,speed,offset,size,weight,color} of strokes) {
      const n=line.length;
      const u=(offset+seconds*speed)%n;
      const a=line[Math.floor(u)],b=line[Math.min(n-1,Math.floor(u)+2)];
      const angle=Math.atan2(b.y-a.y,b.x-a.x);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const x=a.x-side*dy,y=a.y+side*dx;
      ctx.globalAlpha=.34*Math.min(1,u/38,(n-u)/38)*(.65+.35*Math.sin(seconds*2+offset));
      ctx.strokeStyle=color;ctx.lineWidth=weight;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx*size,y+dy*size);ctx.stroke();
    }
    ctx.globalCompositeOperation='screen';
    stars.forEach(([x,y,r],i)=>{
      const pulse=.5+.5*Math.sin(seconds*(1.45+i*.09)+i*7);
      const light=ctx.createRadialGradient(x,y,0,x,y,r*1.25);
      light.addColorStop(0,'#ffec81');light.addColorStop(.5,'#ffbf47a0');light.addColorStop(1,'#ffe15d00');
      ctx.globalAlpha=.15+.47*pulse;ctx.fillStyle=light;
      ctx.fillRect(x-r*1.25,y-r*1.25,r*2.5,r*2.5);
      ctx.strokeStyle='#fff3a1';
      for(let j=0;j<95;j++){
        const angle=seconds*(.19+j%9*.043)+j*2.4;
        ctx.globalAlpha=.12+.33*(.5+.5*Math.sin(j+seconds*2));
        ctx.lineWidth=1+j%3;
        ctx.beginPath();ctx.arc(x,y,r*(.55+(j%31)/59),angle,angle+.04+j%6*.025);ctx.stroke();
      }
    });
    ctx.restore();
  }
  let visible=false, frame=0, last=0, elapsed=0;
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function tick(now){
    if(now-last>=1000/30){
      elapsed+=Math.min(90,now-last)/1000;
      last=now;paint(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    const enabled=!reduced.matches&&!root.classList.contains('motion-reduced');
    canvas.hidden=!enabled;
    cancelAnimationFrame(frame);
    if(visible&&enabled&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,2,2200/Math.max(canvas.clientWidth,1));
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas.parentElement);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();
