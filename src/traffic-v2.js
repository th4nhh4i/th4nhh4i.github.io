// Vehicles face local +X. Bake each design once and only update the poses.
export function createTraffic({T,scene,traffic,path,river,grid,coord,local,slab,face,drum,geometry}){
  const at=local(0,0,0), sides=[-1,1], batches=[];
  const ink=0x081525, glass=0x164364, ice=0x89d8fa, white=0xe8f6ff, amber=0xffb02b;
  const box=(x,y,z,l,h,w,c)=>slab(at,l,w,h,c,y,x,z,1.12);
  const pose=new T.Object3D();
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  function model(max,build){
    build();
    const mesh=new T.InstancedMesh(geometry(),material,max);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;
    scene.add(mesh);batches.push(mesh);
    return (x,y,z,a,k=1,height=k)=>{
      pose.position.set(x,y,z);
      pose.rotation.y=-a;
      pose.scale.set(k,height,k);
      pose.updateMatrix();
      mesh.setMatrixAt(mesh.count++,pose.matrix);
    };
  }
  function wheels(length,width,r){
    for(const s of sides)for(const end of sides){
      const x=end*length/2,z=s*width/2;
      const wheel=(u,h,v)=>[x+u,r+v,z+s*h];
      drum(wheel,r,.046,ink,0,r,10);
      drum(wheel,r*.53,.012,0x7995af,.046,r*.53,8);
    }
  }
  function lights(l,w,y){
    for(const s of sides){
      box(l/2,y,s*w*.32,.045,.085,.13,0xfff4b6);
      box(-l/2,y,s*w*.32,.045,.082,.13,0xff3937);
    }
  }
  function sedan(c,taxi=false){
    wheels(.91,.56,.125);
    box(0,.09,0,1.44,.21,.62,c);
    box(0,.065,0,1.47,.06,.61,ink);
    box(-.055,.3,0,.95,.17,.55,glass);
    box(-.065,.47,0,.65,.05,.55,c);
    for(const s of sides){
      box(-.07,.29,s*.279,.05,.2,.03,ink);
      box(.21,.32,s*.326,.08,.06,.09,c);
      if(taxi)box(0,.19,s*.313,1.26,.05,.018,0x0c6884);
    }
    box(.35,.46,0,.1,.015,.5,0x558caa);
    if(taxi)box(-.05,.52,0,.15,.092,.34,amber);
    lights(1.44,.62,.22);
  }
  function bus(){
    wheels(1.81,.66,.155);
    box(0,.11,0,2.67,.36,.72,0x0ca596);
    box(0,.42,0,2.68,.066,.73,0xffdc71);
    box(0,.48,0,2.66,.34,.715,glass);
    for(const s of sides)for(let j=-3;j<=3;j++)box(j*.36,.48,s*.36,.046,.34,.026,ink);
    box(0,.82,0,2.71,.075,.75,white);
    box(-.46,.895,0,.91,.083,.5,0x88b0c8);
    for(let j=0;j<5;j++)box(-.72+j*.13,.98,0,.053,.015,.38,glass);
    box(1.338,.69,0,.02,.08,.51,amber);
    lights(2.67,.72,.29);
  }
  function scooter(){
    wheels(.7,.01,.136);
    box(0,.15,0,.74,.16,.23,0xed5538);
    box(.34,.23,0,.1,.3,.24,0xf15a41);
    box(.4,.4,0,.04,.09,.12,0xfff9c1);
    box(-.38,.235,0,.05,.06,.13,0xff3333);
    box(-.05,.3,0,.24,.31,.25,0x1e8ecb);
    box(.17,.47,0,.32,.08,.34,0x1b6aa4);
    drum(at,.155,.18,white,.6,.12,9,.01,0);
    box(.149,.63,0,.04,.073,.21,ink);
  }
  const cars=[()=>sedan(0xff6248),()=>sedan(white,true),scooter,bus,()=>sedan(0x5798fc)];
  const fleet=cars.map(build=>model(traffic.length+10,build));
  fleet[5]=fleet[2];

  // Tapered bow, waterline, guard rails and navigation lights.
  function vessel(cargo){
    const l=cargo?4.3:3.55,w=cargo?1.22:1.07,end=l/2;
    box(-.24,.06,0,l-.48,.29,w,0x16436b);
    box(-.24,.35,0,l-.48,.062,w,white);
    for(const s of sides){
      const a=end-.48,b=w*.5*s;
      face(at(a,.06,b),at(end,.1,0),at(end,.41,0),at(a,.41,b),0x236da0);
      face(at(a,.41,b),at(end,.41,0),at(a,.41,0),at(a,.41,0),white);
      box(-.24,.15,b,l-.46,.065,.032,cargo?0xed6543:amber);
      box(-.24,.412,b,l-.5,.065,.035,ice);
      box(a,.48,b,.08,.07,.08,s>0?0x38ffc0:0xff5656);
    }
    if(cargo){
      for(let i=0;i<3;i++)for(const s of sides){
        const x=-.72+i*.91,z=s*.267;
        const c=[0xe0583d,0x3390cb,amber,0x26ad99][i+(s>0?1:0)];
        box(x,.42,z,.87,.45,.48,c);
        for(let j=-2;j<=2;j++)box(x+j*.15,.87,z,.037,.018,.42,c);
      }
      box(-1.68,.41,0,.68,.56,.91,white);
      box(-1.68,.97,0,.73,.23,.94,glass);
      box(-1.68,1.2,0,.8,.06,1,0xff7857);
      box(-1.72,1.26,0,.045,.35,.045,white);
    }else{
      box(-.26,.41,0,2.68,.23,.87,amber);
      box(-.26,.64,0,2.65,.32,.83,glass);
      for(const s of sides)for(let j=-4;j<=4;j++){
        box(j*.287-.26,.68,s*.42,.22,.21,.025,j%3?0xffdf8a:ice);
      }
      box(-.26,.96,0,2.77,.09,.96,0xffcb46);
      box(-.4,1.05,0,1.56,.035,.58,0x347f9b);
      box(.7,1.05,0,.32,.05,.56,white);
    }
  }
  const firstBoat=batches.length;
  const ships=[model(6,()=>vessel(false)),model(6,()=>vessel(true))];
  const foam=model(60,()=>box(0,0,0,.53,.008,.072,0x66c4de));
  const train=model(6,()=>{
    box(0,0,0,4.16,.24,1.1,ink);
    box(0,.2,0,4.28,.98,1.18,white);
    box(0,.31,0,4.3,.18,1.2,0x167be2);
    box(0,.63,0,4.31,.42,1.19,glass);
    for(const s of sides){
      for(let j=-3;j<=3;j++)box(j*.54,.69,s*.601,.42,.28,.02,ice);
      for(const j of sides)box(j*1.36,.25,s*.609,.39,.86,.026,0x307bc7);
      box(2.15,.48,s*.4,.06,.12,.15,0xffffbf);
      box(-2.15,.48,s*.4,.06,.12,.15,0xff5244);
    }
    box(0,1.18,0,4.28,.1,1.21,0x9bcafa);
    for(const s of sides)box(s*.98,1.28,0,1.03,.11,.76,0x486582);
  });
  const bridges=[[-20.5,2.5,-.175],[38,river(38),-.44],[-65,river(-65),-.22]];
  // The diorama has very little vertical clearance. Mask only the part of
  // the hull inside each deck, so a boat keeps its shape at the crossing.
  const waterMaterial=material.clone();
  const decks=bridges.map(([x,z,a])=>new T.Vector4(x,z,Math.cos(a),Math.sin(a)));
  waterMaterial.onBeforeCompile=shader=>{
    shader.uniforms.decks={value:decks};
    shader.vertexShader='varying vec2 waterPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nwaterPosition=(instanceMatrix * vec4(transformed,1.)).xz;');
    shader.fragmentShader='varying vec2 waterPosition; uniform vec4 decks[3];\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      'for(int j=0;j<3;j++){if(abs(dot(waterPosition-decks[j].xy,decks[j].zw))<1.63) discard;}');
  };
  for(const mesh of batches.slice(firstBoat,firstBoat+2))mesh.material=waterMaterial;
  const distance=path.getLength();
  const centerPoint=new T.Vector3(),tangent=new T.Vector3();
  const wrap=(v,length)=>v-length*Math.floor(v/length)-length/2;
  return function move(t){
    for(const mesh of batches)mesh.count=0;
    traffic.forEach(({xy,blocked},i)=>{
      for(let j=0;j<2;j++){
        const dir=j?-1:1,kind=(i*5+j*2)%fleet.length;
        const s=wrap(t*(kind===3?3:3.4+i%4*.65)*dir+i*31+j*77,160);
        const [x,,z]=xy(s),[X,,Z]=xy(s+dir);
        const u=x-(Z-z)*.435,v=z+(X-x)*.435;
        if(Math.abs(v-river(u))<9||blocked(s)||blocked(s-1)||blocked(s+1))continue;
        fleet[kind](u,-.136,v,Math.atan2(Z-z,X-x));
      }
    });
    // Use arc length, not the milestone index, to maintain a steady speed.
    for(let j=0;j<10;j++){
      const dir=j%2?1:-1;
      const u=(t*3.45/distance+j/10)%1;
      const progress=dir>0?u:1-u;
      path.getPointAt(progress,centerPoint);
      path.getTangentAt(progress,tangent);
      const lane=dir*.94;
      const k=.78*Math.min(1,progress*110,(1-progress)*110);
      if(k<.01)continue;
      fleet[j%fleet.length](centerPoint.x-lane*tangent.z,.31,centerPoint.z+lane*tangent.x,
        Math.atan2(dir*tangent.z,dir*tangent.x),k);
    }
    for(let i=0;i<6;i++){
      const s=i%2?1:-1,cargo=i%3===1;
      const x=wrap(t*2.05*s+26*i,156),z=river(x)+s*2.4;
      const a=Math.atan2(river(x+s*.5)-river(x-s*.5),s);
      ships[+cargo](x,.018+.012*Math.sin(t*2+i),z,a);
      for(let j=0;j<5;j++){
        const d=(cargo?2.15:1.76)+.63*(j+(t*1.55)%1);
        const bx=x-s*d,bz=river(bx)+s*2.4;
        for(const side of sides){
          const w=side*(.48+j*.19);
          foam(bx-w*Math.sin(a),.062,bz+w*Math.cos(a),a-side*.29,1-j*.16);
        }
      }
    }
    // Two tracks, with a dwell at the station and smooth braking at each end.
    for(const dir of sides){
      const phase=(t+(dir>0?0:11))%32;
      const leg=Math.floor(phase/8),u=Math.min(1,phase%8/6);
      const position=[-19,0,19,0,-19];
      const center=dir*(position[leg]+(position[leg+1]-position[leg])*(1-Math.cos(Math.PI*u))/2);
      const forward=dir*(leg<2?1:-1);
      for(let j=-1;j<=1;j++){
        const [x,,z]=coord(28+center+j*4.43,0,-76+dir*.72);
        train(x,3.71,z,grid+(forward<0?Math.PI:0),1,.74);
      }
    }
    for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true;
  };
}
