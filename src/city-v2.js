import { createTraffic } from './traffic-v2.js?v=2';
import { saigon } from './saigon-v2.js?places=3';
import * as T from '../vendor/three.module.js';

// Ground coordinates are x,z. Each control point marks a stop on the route.
const stops = [
  [-53,32],[-47,37],[-39,35],[-35,26],[-28,22],
  [-18,26],[-11,35],[0,38],[9,32],
  [14,21],[22,16],[32,19],[41,26],[51,24],[55,15],[51,6],
  [42,3],[32,5],[23,8],[13,10],[2,13],[-9,15],[-19,11],[-22,-6],
  [-33,-5],[-44,-6],[-51,-14],[-49,-24],[-39,-28],[-29,-24],
  [-19,-20],[-10,-26],[-4,-35],[7,-37],[17,-32],[22,-23],
  [32,-20],[41,-25],[45,-34],[54,-37],[59,-45],[50,-48]
];
const colors = ['#43faba','#42ddff','#ba88ff','#ffc45b'];
const river = x => -x*.32+Math.sin(x*.09)*5;
const path = new T.CatmullRomCurve3(stops.map(([x,z])=>new T.Vector3(x,.34,z)));
const point = i => path.getPoint(Math.max(0,Math.min(1,i/(stops.length-1))));
// Rasterize the four districts once in world coordinates. Nearby stops pull
// their shared border towards the river. Sampling on every facade also keeps
// the lighting attached to the city while the camera turns.
function districtMaterial(markers, entries, years) {
  const n=512, size=160, values=new Uint8Array(n*n*4);
  const sites=markers.map(({x,z},i)=>({x,z,region:years.indexOf(entries[i].year)%4,bank:Math.sign(z-river(x))}));
  const distances=new Float32Array(4);
  for(let col=0;col<n;col++){
    const x=((col+.5)/n-.5)*size,water=river(x);
    for(let row=0;row<n;row++){
      const z=((row+.5)/n-.5)*size;
      distances.fill(2500);
      for(const p of sites){
        const dx=x-p.x, dz=z-p.z;
        const crossing=Math.max(0,Math.min(1,(water-z)*p.bank*.32));
        const d=dx*dx+dz*dz+95*crossing;
        if(d<distances[p.region])distances[p.region]=d;
      }
      const offset=4*(row*n+col);
      for(let k=0;k<4;k++)values[offset+k]=Math.round(Math.sqrt(distances[k])*5.1);
    }
  }
  const map=new T.DataTexture(values,n,n);
  map.magFilter=map.minFilter=T.LinearFilter;
  map.needsUpdate=true;
  return new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,
    uniforms:{
      districtMap:{value:map}, selectedDistrict:{value:new T.Vector4()},
      palette:{value:colors.map(c=>new T.Color(c))}
    },
    vertexShader:`
      varying vec3 paint;
      varying vec3 world;
      void main(){
        paint=color;
        world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D districtMap;
      uniform vec4 selectedDistrict;
      uniform vec3 palette[4];
      varying vec3 paint;
      varying vec3 world;
      void main(){
        vec4 d=texture2D(districtMap,world.xz / ${size}.0 + .5)*50.;
        float nearest=min(min(d.x,d.y),min(d.z,d.w));
        vec4 weights=1.-smoothstep(vec4(0.),vec4(2.6),d-nearest);
        float sum=dot(weights,vec4(1.));
        weights/=sum;
        float focus=dot(selectedDistrict,weights);
        float solo=dot(selectedDistrict,vec4(1.));
        vec3 tint=weights.x*palette[0]+weights.y*palette[1]+weights.z*palette[2]+weights.w*palette[3];
        float edge=pow(min(sum-1.,1.),3.);
        float envelope=1.-smoothstep(14.,29.,nearest);
        float gain=mix(.58,1.25*focus,solo)*envelope;
        vec3 base=paint*mix(1.,.2+focus,solo);
        vec3 lit=base*(1.+gain*(tint*2.4-.42));
        lit+=tint*gain*(.027+.018*min(1.,world.y*.24)+.135*edge);
        // Fade the outer streets into night beyond the last populated blocks.
        vec2 uvCity=abs(mat2(.913,-.408,.408,.913)*world.xz);
        float rim=max(uvCity.x,uvCity.y)+.11*min(uvCity.x,uvCity.y);
        float haze=smoothstep(83.,103.,rim+2.3*sin(world.x*.21)+1.8*cos(world.z*.26));
        gl_FragColor=vec4(mix(lit,vec3(.00182,.00750,.02416),haze),1.);
        #include <colorspace_fragment>
      }`
  });
}

export function createCity(canvas, entries) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.1,600);
  scene.background = new T.Color(0x06152b);
  const years = [...new Set(entries.map(e=>e.year))];
  const tone = year=> colors[years.indexOf(year)%colors.length];
  const pos = index=>point(index*(stops.length-1)/Math.max(1,entries.length-1));
  const markers = entries.map((_,i)=>pos(i));
  const tracks = years.map(year=>{
    const first=entries.findIndex(e=>e.year===year), last=entries.findLastIndex(e=>e.year===year);
    const start=first===0?0:first-.5, end=last===entries.length-1?last:last+.5;
    return {year, first, last, points:Array.from({length:Math.ceil((end-start)*14)+1},(_,i)=>pos(start+i/14))};
  });
  const districts=districtMaterial(markers,entries,years);
  function illuminate(year){
    const selectedDistrict=districts.uniforms.selectedDistrict.value;
    selectedDistrict.set(0,0,0,0);
    if(year)selectedDistrict.setComponent(years.indexOf(year)%4,1);
  }
  let seed=1044;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const rgb=new Map();
  function color(c){
    if(!rgb.has(c))rgb.set(c,new T.Color(c));
    return rgb.get(c);
  }
  // Batch the architecture, streets and lit windows in a single vertex-coloured mesh.
  let vertices=[], shades=[];
  function face(a,b,c,d,paint,light=1){
    const {r,g,b:blue}=color(paint);
    vertices.push(...a,...b,...c,...a,...c,...d);
    for(let i=0;i<6;i++)shades.push(r*light,g*light,blue*light);
  }
  function geometry(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));

    vertices=[];shades=[];
    return geo;
  }
  function flush(){
    scene.add(new T.Mesh(geometry(),districts));
  }
  const grid=.42;
  function local(x,z,angle=grid){
    const c=Math.cos(angle),s=Math.sin(angle);
    return (u,h,v)=>[x+u*c-v*s,h,z+v*c+u*s];
  }
  function slab(at,w,d,h,paint,y=0,u=0,v=0,top=1.6){
    const a=u-w/2,b=u+w/2,l=v-d/2,r=v+d/2,t=y+h;
    const A=at(a,t,l),B=at(b,t,l),C=at(b,t,r),D=at(a,t,r);
    face(A,B,C,D,paint,top);
    if(h<=0)return;
    face(A,B,at(b,y,l),at(a,y,l),paint,.55);
    face(B,C,at(b,y,r),at(b,y,l),paint,.58);
    face(C,D,at(a,y,r),at(b,y,r),paint,1);
    face(D,A,at(a,y,l),at(a,y,r),paint,.76);
  }
  function drum(at,r,h,paint,y=0,rt=r,n=12,u=0,v=0){
    const p=(i,r,y)=>at(u+r*Math.cos(i*2*Math.PI/n),y,v+r*Math.sin(i*2*Math.PI/n));
    for(let i=0;i<n;i++){
      const a=p(i,rt,y+h),b=p(i+1,rt,y+h);
      face(p(i,r,y),p(i+1,r,y),b,a,paint,.8+.4*Math.sin(i*2*Math.PI/n));
      if(rt)face(a,b,at(u,y+h,v),a,paint,1.4);
    }
  }
  const origin=local(0,0,0);
  const line=(x,z,X,Z,w,y,paint,h=0)=>slab(local((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)),Math.hypot(X-x,Z-z)+.04,w,h,paint,y,0,0,1);
  function ribbon(points,w,y,c){
    let left,right;
    for(let i=0;i<points.length;i++){
      const {x,z}=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const k=w*.5/Math.hypot(b.x-a.x,b.z-a.z),dx=(b.z-a.z)*k,dz=(a.x-b.x)*k;
      const l=[x+dx,y,z+dz],r=[x-dx,y,z-dz];
      if(i)face(left,right,r,l,c);
      left=l;right=r;
    }
  }
  const lights=[], traffic=[];
  function light(x,y,z,c,size){lights.push([new T.Vector3(x,y,z),c,size]);}
  const bank=(offset)=>Array.from({length:241},(_,i)=>({x:i-120,z:river(i-120)+offset}));
  slab(origin,260,260,0,0x0c2036,-.2);
  // Street network on a rotated grid. Clip at both quays.
  const coord=local(0,0);
  const city=saigon({coord,local,grid,slab,face,drum,tree,light,rand,pick,flush});
  for(let i=-13;i<=13;i++)for(const axis of [0,1]){
    const xy=t=>axis?coord(i*8,0,t):coord(t,0,i*8);
    const [x,,z]=xy(-108),[X,,Z]=xy(108);
    const main=i%3===0;
    line(x,z,X,Z,main?2:1.16,-.16,0x26435f);
    line(x,z,X,Z,main?1.77:1,-.14,0x081323);
    if(main){
      for(let j=-100;j<100;j+=2){
        const [a,,b]=xy(j),[c,,d]=xy(j+1);
        line(a,b,c,d,.065,-.11,0x567493);
      }
      for(let j=-91;j<95;j+=4){
        const [a,,b]=xy(j);
        if(Math.abs(b-river(a))<8)continue;
        slab(local(a,b),.14,.14,.04,pick([0xffac54,0xffdf93,0x7ed1ff]),-.06);
      }
      traffic.push({xy,blocked:t=>axis?city.reserved(i*8,t,.58):city.reserved(t,i*8,.58)});
    }
  }
  ribbon(bank(0),16,-.08,0x172f46);
  ribbon(bank(0),12.9,-.06,0x37618b);
  ribbon(bank(0),12.4,-.04,0x073258);
  ribbon(bank(0),10,-.025,0x06294c);
  for(const side of [-1,1]){
    ribbon(bank(side*6.18),.12,-.01,0x2884ac);
    ribbon(bank(side*7.22),1.1,0,0x0a172e);
    for(let x=-92;x<92;x+=2.4){
      const z=river(x)+side*6.35;
      slab(local(x,z),.16,.16,.18,0xffca7c);
      if(Math.abs(x)<65)light(x,.2,z,'#ffaf54',.88);
    }
  }
  // Reflected strips of light along the river.
  for(let x=-89;x<90;x+=3.6){
    const k=Math.sin(x*8);
    for(let j=0;j<10;j++){
      const u=x+Math.cos(j*35)*.23;
      const v=river(u)-5.8+j*(.31+.11*k);
      slab(local(u,v,-.12),.4+.21*Math.sin(j*12),.095,0,j<3?0x7190a4:j<6?0x316e94:0x1f517d,.04);
    }
  }
  for(let i=0;i<1550;i++){
    const x=rand()*180-90,z=river(x)+rand()*10.8-5.4;
    slab(local(x,z,-.2),rand()*1.45+.12,.026+rand()*.05,0,pick([0x18537a,0x10436b,0x1c6182,0x0a3c6b]),.025);
  }
  // Low-poly tree canopies, waterfront parks and city blocks.
  function tree(x,z,k=1){
    const at=local(x,z);
    slab(at,.18,.18,.78,0x162741);
    const r=(.43+rand()*.4)*k,c=pick([0x127067,0x0f524f,0x0e6761,0x0f8176]);
    drum(at,r*.64,r*.85,c,.45,r,6);drum(at,r,r*.78,c,.45+r*.85,r*.32,6);
  }
  const landmarks=[[-45,26,5],[-6,25,5],[36,12,5],[4,-24,5],[10,-11,5],[-35,-16,4],[31,38,5],[59,-35,5],[-58,-4,4],[-47,8,5],[42,-3,3],[20,34,6]];
  const route=path.getPoints(520);
  function clear(x,z,r){
    if(Math.abs(z-river(x))<8.2+r*1.1)return false;
    if(landmarks.some(([a,b,d])=>Math.hypot(x-a,z-b)<r+d))return false;
    return !route.some(p=>Math.abs(x-p.x)<r+1.8&&Math.hypot(x-p.x,z-p.z)<r+1.8);
  }
  // Dark blue glass with alternating office lights on all four facades.
  function block(x,z,w,d,h,angle,accent=null,base=0){
    const at=local(x,z,angle), c=pick([0x1a3659,0x183659,0x112f51,0x163754,0x20426a,0x1b3052,0x202f50]);
    slab(at,w,d,h,c,base);
    const top=base+h;
    slab(at,w+.08,d+.08,.12,accent||0x305277,top);
    slab(at,w*.84,d*.84,.07,0x152941,top+.12);
    slab(at,w*.38,d*.36,.28,0x294564,top+.18,-.12,0);
    const palette=pick([[0xffbc67,0xffda9d,0x925546],[0x72baff,0x9cdef9,0x396eba],[0x349ddd,0x4087d7,0x55dcea]]);
    const far=Math.abs(x)>73||Math.abs(z)>63;
    if(far)return;
    for(const side of [-1,1])for(const axis of [0,1]){
      const width=axis?d:w, off=(axis?w:d)*.5+.014;
      const P=(u,y)=>axis?at(side*off,y,u):at(u,y,side*off);
      const columns=Math.max(2,Math.floor(width/.41)),step=width/columns;
      for(let y=base+.4;y<top-.25;y+=accent?.51:.65){
        if(accent&&rand()>.52){
          face(P(-width*.45,y),P(width*.45,y),P(width*.45,y+.1),P(-width*.45,y+.1),accent,.65);
        }else for(let k=0;k<columns;k++){
          if(rand()>.46)continue;
          const u=-width/2+step*(k+.23),v=u+step*.56;
          face(P(u,y),P(v,y),P(v,y+.21),P(u,y+.21),pick(palette),.48+rand()*.52);
        }
      }
    }
  }
  // Swap the market-facing lots with two garden lots in the office district.
  // Keep the original random draws so the surrounding blocks stay unchanged.
  const offices=side=>coord(-28+side*1.56,0,-28-side*1.56);
  // One parcel between the avenue at v=0 and the side street at v=8.
  const parcel=(u,y,v)=>coord(-36+u,y,v);
  const market=(u,y,v)=>parcel(u*.74,y*.82,3+v*.74);
  const marketForecourt=(u,y,v)=>parcel(u*.73,y,6.16+v*.69);
  const [marketX,,marketZ]=parcel(0,0,3.8);
  slab(parcel,6.58,6.22,.15,0x334b59,-.17,0,4.2);
  function marketSquare(){
    const at=marketForecourt;
    slab(at,6.08,3.16,.17,0x314c61,-.16);
    slab(at,5.9,3.02,.024,0x547187,.012);
    for(let i=-3;i<=3;i++)slab(at,.024,3.02,.01,0x38546e,.037,i*.68);
    for(let j=-2;j<=2;j++)slab(at,5.9,.024,.01,0x38546e,.037,0,j*.64);
    drum(at,.91,.025,0xbca374,.049,.91,24);
    drum(at,.82,.018,0x214865,.075,.82,24);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,h=.096;
      const tip=at(.72*Math.cos(a),h,.72*Math.sin(a));
      face(at(0,h,0),at(.28*Math.cos(a-.4),h,.28*Math.sin(a-.4)),tip,
        at(.28*Math.cos(a+.4),h,.28*Math.sin(a+.4)),j%2?0x7fbbce:0xf6c779);
    }
    for(const side of [-1,1]){
      slab(at,.98,2.86,.16,0x9fafac,.04,side*2.42);
      slab(at,.82,2.68,.04,0x12574f,.2,side*2.42);
      for(const end of [-1,1]){
        slab(at,.34,.83,.18,0x293e54,.04,side*1.68,end*.76);
        slab(at,.38,.9,.06,0xd58c54,.22,side*1.68,end*.76);
        const x=side*1.28,z=end*1.3;
        slab(at,.12,.12,.43,0x18354e,.04,x,z);
        slab(at,.15,.15,.13,0xffdc93,.47,x,z);
        const [u,,v]=at(x,0,z);
        light(u,.6,v,'#ffd084',.66);
      }
    }
  }
  marketSquare();
  // Split the outer districts into tiles for camera frustum culling when zoomed.
  flush();
  for(let row=-13;row<13;row+=5)for(let col=-13;col<13;col+=5){
    for(let i=row;i<Math.min(row+5,13);i++)for(let j=col;j<Math.min(col+5,13);j++){
      const [x,,z]=coord(i*8+4,0,j*8+4);
      if(city.reserved(i*8+4,j*8+4))continue;
      const radius=Math.max(Math.abs(x),Math.abs(z));
      const edge=radius>72;
      if((edge||rand()<(radius>46?.51:.21))&&clear(x,z,4)){
        city.neighbourhood(x,z,edge);
        continue;
      }
      if(edge&&Math.abs(z-river(x))>9){
        for(let k=0;k<4;k++){
          const u=x+rand()*5-2.5,v=z+rand()*5-2.5;
          if(clear(u,v,1))tree(u,v,1.32);
        }
        continue;
      }
      const park=rand()<.16, busy=rand()<.29;
      if(clear(x,z,4.5) && rand()<.145){
        const at=local(x,z);
        slab(at,6,6,.12,0x244160);
        if(rand()<.65){
          for(let k=-1;k<=1;k++){
            const [u,,v]=at(k*1.82,0,0);
            block(u,v,1.5,5.15,2.2+rand(),grid,0x437aa0);
          }
        }else{
          const floors=3+Math.floor(rand()*6),r=1.5+rand()*.84;
          drum(at,r,floors*.67,0x234164,0,r,12);
          for(let k=1;k<=floors;k++)drum(at,r+.04,.14,0x5696c3,k*.67,r+.04,12);
          drum(at,r*.8,.25,0x1b2c4f,floors*.67+.14,r*.8,12);
        }
        continue;
      }
      if(clear(x,z,4.1))slab(local(x,z),6.25,6.25,.13,park?0x0b393f:0x102641,-.19);
      for(let a of [-1,1])for(let b of [-1,1]){
        const [u,,v]=coord(i*8+4+a*1.56,0,j*8+4+b*1.56);
        if(!clear(u,v,1.82)) {
          if(i===-5&&j===0&&b===-1){
            if(clear(u,v,.65)){
              const [tx,,tz]=coord(-36+a*2.6,0,-2);
              tree(tx,tz,.85);
            }
          }else if(clear(u,v,.65))tree(u,v,.85);
          continue;
        }
        if(park||rand()<.19){
          for(let q=0;q<4;q++){
            const dx=rand()*1.8-.9,dz=rand()*1.8-.9;
            if(i===-4&&j===-4&&a===-b){
              const [tx,,tz]=marketForecourt(a*2.42+dx*.12,0,(q-1.5)*.69+dz*.09);
              tree(tx,tz,.48);
            }else tree(u+dx,v+dz);
          }
        }else{
          let h=1+rand()*2.6+(busy?rand()*4.9:0);
          if(route.some(p=>Math.abs(p.x-u)<2.8&&v>p.z&&v-p.z<h*1.4+1))h=Math.min(2.35,h);
          const [bx,,bz]=i===-5&&j===0&&b===1?offices(a):[u,0,v];
          block(bx,bz,1.65+rand()*.94,1.5+rand()*1.2,h,grid);
        }
      }
    }
    if(vertices.length)flush();
  }
  // A campus, market clock tower, science plaza, arena and riverside skyline.
  function drawMarket(at){

    slab(at,8,5,.22,0x33516b);
    for(let i=-1;i<=1;i++){
      slab(at,2.25,4,1.55,0xb29073,.2,i*2.3);
      slab(at,2.36,4.2,.38,0xb14447,1.75,i*2.3);
      slab(at,1.65,4.2,.32,0xe07554,2.13,i*2.3);
      for(let j=-1;j<=1;j++)slab(at,.26,.1,.8,0xffd183,.6,i*2.3+j*.6,2.04);
    }
    slab(at,1.7,1.6,3.98,0xe7aa68,0,0,1.8);
    slab(at,1.94,1.87,.3,0xf0674f,3.96,0,1.8);
    drum(at,1.23,1.12,0xde5142,4.26,0,4,0,1.8);
    slab(at,.9,.08,.95,0xfff2c7,2.57,0,2.63);
    slab(at,.09,.08,.36,0x593838,3,0,2.69);
    slab(at,.26,.08,.08,0x593838,3,.1,2.69);
    for(let s of [-1,1])tree(at(s*3.7,0,2.4)[0],at(s*3.7,0,2.4)[2]);
  }
  drawMarket(market);
  const uni=local(-45,26,-.22);
  slab(uni,9,5,.22,0x4d6e86);
  slab(uni,8,3.1,2.4,0x215072,.22);
  for(let y=0;y<3;y++)slab(uni,8.35,3.3,.15,0xc1ddf8,.92+y*.82);
  for(let i=-4;i<=4;i++)slab(uni,.32,.32,2.68,0xc0d4df,.2,i*.89,1.77);
  slab(uni,8.6,3.84,.26,0x4cd8b9,2.85);
  slab(uni,7.9,3.33,.35,0x187489,3.12);
  slab(uni,3.5,3.8,.6,0x4c94a7,3.45);
  slab(uni,3.75,3.95,.16,0x8fffea,4.05);
  for(let i=1;i<5;i++)slab(uni,3.55+i*.3,.31,.55-i*.1,0x789eb3,0,0,1.98+.3*i);
  // Lakeside garden at the bend and a public park beyond the arena.
  for(const [x,z] of [[-47,8],[20,34]]){
    const park=local(x,z,grid);
    drum(park,4.7,.11,0x125355,0,4.7,22);
    drum(park,3.52,.1,0x4f9985,.11,3.52,22);
    drum(park,3.25,.14,0x0f5b56,.19,3.25,22);
    drum(park,2.5,.09,0x37b9c1,.33,2.5,20);
    drum(park,2.29,.09,0x10799f,.42,2.29,20);
    drum(park,.85,1.4,0x93e8fd,.51,.15,8);
    for(let i=0;i<18;i++){
      const a=i*2.4;
      tree(x+Math.cos(a)*4.22,z+Math.sin(a)*4.22,1.12);
    }
  }
  function stadium(x,z,c){
    const at=local(x,z);
    for(let i=0;i<3;i++){
      drum(at,3.3+i*.28,.67,0x294672,i*.77,3.58+i*.28,20);
      drum(at,3.58+i*.28,.1,c,i*.77+.67,3.58+i*.28,20);
    }
    drum(at,3.57,.12,0x162e50,2.31,3.48,20);
    drum(at,2.72,.1,c,2.43,2.72,20);
    drum(at,2.53,.07,0x102139,2.53,2.53,20);
    slab(at,3.4,2.1,.07,0x6553a7,2.6);
    slab(at,3.29,1.99,.05,0x2f2968,2.67);
    slab(at,.09,1.99,.04,0x9f85f4,2.72);
    drum(at,.53,.04,0xab8cff,2.76,.53,14);drum(at,.45,.03,0x2f2968,2.8,.45,14);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      slab(local(x+Math.sin(a)*3.67,z+Math.cos(a)*3.67,a),.18,.23,2.55,0x375574);
    }
  }
  stadium(36,12,0xc483ff);{
    const plaza=local(-6,25);
    drum(plaza,4,.24,0x1e466c,0,4,24);
    drum(plaza,3.75,.12,0x64ddff,.24,3.75,24);
    drum(plaza,3.53,.25,0x11335a,.36,3.53,24);
    for(let i=-1;i<=1;i++){
      const [x,,z]=plaza(2*i,0,0);
      block(x,z,1.68,3.7,5.5-Math.abs(i)*1.65,grid,0x5bcfff,.61);
    }
  }
  // Stepped Landmark 81 silhouette.
  function spire(x,z,h,c){
    const at=local(x,z);
    slab(at,6,5,.6,0x27445b);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const [u,,v]=at(a*1.52,0,b*1.52),height=h*(1-.23*(Math.abs(a)+Math.abs(b))-.04*b);
      block(u,v,1.46,1.46,height,grid,c);
      slab(at,.08,.09,height,c,0,a*1.52+.71,b*1.52+.74);
    }
    slab(at,.32,.32,3,c,h);slab(at,.11,.11,2,0xe1fbff,h+3);
    light(x,h+5,z,'#7ceaff',3.3);
  }
  spire(10,-11,13,0x58ceff);
  for(let i=-1;i<=1;i++){
    const x=60+2.2*i,z=-35+i*1.5;
    block(x,z,2,2.65,7+3*i,grid,0xffc674);
  }
  function bitexco(x,z){
    const at=local(x,z);
    for(let i=0;i<18;i++){
      const r=1.4+Math.sin(i*.21)*.55;
      drum(at,r,.65,0x21436d,i*.73,r,12);
      drum(at,r,.08,i%3===0?0xffb861:0x539bcd,i*.73+.65,r,12);
    }
    drum(at,1.75,.22,0xf8cb81,9.2,1.75,24,1.88,0);
    drum(at,1.5,.06,0x355573,9.43,1.5,24,1.88,0);
    light(x,13,z,'#ffac55',2);
  }
  bitexco(31,38);
  for(let i=-1;i<=1;i++)block(4+i*2.65,-24+i,2.4,3.5,6-Math.abs(i)*2,.32,0xffb756);
  // Cable-stayed bridges with twin pylons.
  function bridge(x,z,ang,length,paint){
    const at=local(x,z,ang);
    slab(at,3.25,length,.22,0x304863,.04);
    slab(at,2.94,length,0,0x12273e,.27);
    for(let side of [-1,1]){
      const u=side*1.51;
      slab(at,.12,length,.16,paint,.27,u);
      for(let end of [-1,1]){
        const v=end*3.9;
        slab(at,.33,.45,5.85,0xa8d9ff,0,u,v);
        slab(at,.36,.49,.3,paint,5.85,u,v);
        for(let dir of [-1,1])for(let k=1;k<=5;k++){
          const lo=v+dir*k*.76;
          face(at(u,5.8,v),at(u,5.68,v),at(u,.45,lo),at(u,.45,lo+.07*dir),paint);
        }
      }
    }
  }
  bridge(-20.5,2.5,-.175,17.5,0x82ceff);
  bridge(38,river(38),-.44,14.5,0xffb356);
  line(40.9,river(38)+6.2,42,3,2.8,.19,0x233e5c);
  line(40.9,river(38)+6.2,42,3,2.48,.20,0x0f2037);
  bridge(-65,river(-65),-.22,17,0x5da8d3);
  ribbon(route,3.1,.285,0x385572);ribbon(route,2.89,.30,0x0a192b);
  ribbon(route,2.23,.305,0x172c48);
  ribbon(route,.18,.32,0x9bb8d3);
  for(let i=0;i<markers.length;i++){
    const {x,z}=markers[i],at=local(x,z);
    drum(at,.88,.14,0x071429,.33,.88,20);
    drum(at,.73,.08,tone(entries[i].year),.47,.73,20);
    drum(at,.55,.07,0x13243b,.55,.55,20);
  }
  flush();
  city.build();
  const move=createTraffic({T,scene,traffic,path,river,grid,coord,local,slab,face,drum,geometry});
  const places=city.sites.map(({name,x,z,w,d})=>({name,x,z,w,d}));
  places.push({name:'Chợ Bến Thành',x:marketX,z:marketZ,w:8,d:8},
    {name:'Landmark 81',x:10,z:-11,w:12,d:24},
    {name:'Bitexco Financial Tower',x:31,z:38,w:12,d:20},
    {name:'Cầu Ba Son',x:-20.5,z:2.5,w:12,d:19});
  return {renderer,scene,camera,illuminate,tracks,markers,pos,tone,years,lights,move,places};
}
