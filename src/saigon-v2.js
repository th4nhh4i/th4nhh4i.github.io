// A stylised Saigon. Sites occupy whole blocks of the existing street grid.
// Each tuple gives the centre in local units and the footprint in blocks.
export function saigon({coord,local,grid,slab,face,drum,tree,light,rand,pick,flush}){
  const sites=[
    ['Nhà thờ Đức Bà',-40,-24,2,2,cathedral],
    ['Bưu điện Trung tâm',-56,-24,2,2,postOffice],
    ['Nhà thờ Tân Định',-76,-16,1,2,pinkChurch],
    ['Hồ Con Rùa',-8,-52,2,1,turtle],
    ['Bến Nhà Rồng',-52,24,1,2,wharf],
    ['Dinh Độc Lập',-24,-48,2,2,palace],
    ['Phố đi bộ Nguyễn Huệ',8,-56,2,2,boulevard],
    ['Sân bay Tân Sơn Nhất',-52,-60,5,3,airport],
    ['Metro số 1 · Suối Tiên',28,-76,7,1,metro],
    ['Cảng Cát Lái',76,-40,3,2,port],
    ['Thảo Cầm Viên',80,8,2,2,garden],
    ['Hồ Bán Nguyệt · Cầu Ánh Sao',48,40,4,2,lake],
    ['Sân vận động Thống Nhất',12,56,3,2,football],
    ['Công viên Đầm Sen',-24,72,2,2,wheel],
    ['Chợ Lớn · Chùa Bà Thiên Hậu',-72,24,2,2,temple]
  ].map(([name,u,v,w,d,build])=>{
    const [x,,z]=coord(u,0,v);
    return {name,x,z,u,v,w:w*8-1.6,d:d*8-1.6,build};
  });
  const reserved=(u,v,margin=0)=>sites.some(s=>Math.abs(u-s.u)<s.w/2+margin&&Math.abs(v-s.v)<s.d/2+margin);
  const ivory=0xf1cb92, cream=0xffe8b9, amber=0xffac48, red=0xcd453a;
  const stone=0x395067,iron=0x41618a,blue=0x52ceff, glass=0x12385a;
  const green=0x155650, gold=0xffcf60;
  function plant(at,u,v,k=1){
    const [x,,z]=at(u,0,v);
    tree(x,z,k);
  }
  function lamp(at,u,v,y=.45,c=amber){
    const [x,,z]=at(u,y,v);
    slab(at,.12,.12,y,stone,.12,u,v);
    slab(at,.24,.24,.19,c,y+.12,u,v);
    light(x,y+.22,z,c===blue?'#66cfff':'#ffba4a',.83);
  }
  // A beam joining any two local points, including the spokes and bridge deck.
  function beam(at,a,b,width,c){
    const [x,y,z]=a,[X,Y,Z]=b;
    const len=Math.hypot(X-x,Z-z)||1;
    const du=(Z-z)*width/len/2,dv=(x-X)*width/len/2;
    if(x===X&&z===Z)return slab(at,width,width,Math.abs(y-Y),c,Math.min(y,Y),x,z);
    for(const delta of [0,-width]){
      face(at(x+du,y+delta,z+dv),at(X+du,Y+delta,Z+dv),at(X-du,Y+delta,Z-dv),at(x-du,y+delta,z-dv),c);
    }
    for(const sign of [-1,1]){
      const u=du*sign,v=dv*sign;
      face(at(x+u,y,z+v),at(X+u,Y,Z+v),at(X+u,Y-width,Z+v),at(x+u,y-width,z+v),c,.75);
    }
  }
  function gable(at,u,v,w,d,y,h,c){
    for(const s of [-1,1]){
      face(at(u-w/2,y,v+s*d/2),at(u+w/2,y,v+s*d/2),at(u+w/2,y+h,v),at(u-w/2,y+h,v),c,1+s*.26);
      const X=u+s*w/2;
      face(at(X,y,v-d/2),at(X,y+h,v),at(X,y,v+d/2),at(X,y,v+d/2),c,.7);
    }
  }
  function gardenPath(at){
    slab(at,14,14,.1,green,.13);
    slab(at,3,13.9,.05,stone,.24);
    slab(at,13.9,2.6,.05,stone,.25);
    for(const s of [-1,1])for(let j=-5;j<=5;j+=2){
      plant(at,s*6.2,j,.86);
      if(j>0)lamp(at,s*1.8,j);
    }
  }
  function cathedral(at){
    gardenPath(at);
    slab(at,5.2,8,3.15,0xa74233,.26,0,-1);
    slab(at,8.2,2.4,2.9,0xaa4534,.26,0,-2);
    gable(at,0,-2,8.7,3.1,3.16,1.5,0x933735);
    for(const s of [-1,1]){
      face(at(2.75*s,3.4,-5),at(2.75*s,3.4,3),at(0,5,3),at(0,5,-5),red,1+s*.3);
      for(let i=0;i<5;i++)slab(at,.15,.45,1.5,ivory,1.2,s*2.62,i*1.4-4);
      const u=s*2.1;
      slab(at,1.75,1.86,6.3,0xc45d40,.24,u,2.62);
      for(let k=0;k<3;k++){
        slab(at,1.92,2,.18,ivory,2.15+k*2.08,u,2.62);
        for(const dx of [-.34,.34])slab(at,.34,.07,1.06,k===2?glass:gold,1.05+k*1.99,u+dx,3.57);
      }
      drum(at,1.24,3.88,0xbad8ed,6.55,.08,8,u,2.62);
      slab(at,.1,.1,.94,cream,10.36,u,2.62);
      slab(at,.56,.1,.1,cream,10.93,u,2.62);
    }
    for(let j=-1;j<=1;j++)slab(at,.58,.2,1.38,glass,.3,j*.8,3);
    face(at(-1.43,3.36,3.05),at(1.43,3.36,3.05),at(0,5.16,3.05),at(0,5.16,3.05),0xac452f);
    for(const sign of [-1,1])beam(at,[0,5.27,3.14],[1.37*sign,3.49,3.14],.13,ivory);
    const facade=(x,y,z)=>at(x,2.77+z,3.08+y);
    drum(facade,.83,.09,ivory,0,.83,20);
    drum(facade,.67,.06,glass,.09,.67,20);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      beam(at,[0,2.77,3.26],[.67*Math.cos(a),2.77+.67*Math.sin(a),3.26],.064,amber);
    }
    for(const s of [-1,1]){
      for(const dx of [-.74,.74])slab(at,.1,.13,5.97,0xef9963,.39,s*2.1+dx,3.62);
      for(let i=0;i<3;i++)slab(at,.21,.54,2.36,0xf0a464,.33,2.76*s,i*1.33-1.6);
    }
    drum(at,.75,.36,ivory,.32,.65,10,0,5.25);
    drum(at,.32,1.18,cream,.68,.14,8,0,5.25);
  }
  function flag(at,u,v,h){
    slab(at,.07,.07,2,cream,h,u,v);
    slab(at,1.28,.09,.78,0xf32127,h+1.2,u+.64,v);
    slab(at,.24,.12,.24,gold,h+1.47,u+.64,v);
  }
  function palace(at){
    gardenPath(at);
    slab(at,12,4,3.8,glass,.25,0,-3.4);
    for(let j=0;j<=3;j++)slab(at,12.4,4.45,.24,ivory,.36+j*1.24,0,-3.4);
    for(let j=-12;j<=12;j++)slab(at,.18,.36,3.78,0xe0c695,.4,j*.47,-1.22);
    slab(at,4.5,2,.22,cream,1.94,0,-.32);
    for(const s of [-1,1])slab(at,.19,.2,1.6,ivory,.34,s*2,.51);
    slab(at,4,2.7,1.02,0xac936a,4.28,0,-3.4);
    slab(at,4.65,3.07,.23,cream,5.3,0,-3.4);
    flag(at,0,-3,5.54);
    drum(at,3.6,.15,0x86aa8e,.29,3.6,32,0,3.36);
    drum(at,3.1,.1,0x16805c,.45,3.1,32,0,3.36);
    drum(at,1.2,.17,blue,.55,1.2,20,0,3.36);
    for(const s of [-1,1])for(let k=0;k<4;k++)plant(at,s*4.8,1+k*1.55);
  }
  function boulevard(at){
    slab(at,14,14,.15,0x476279,.12);
    slab(at,12.3,3.1,2.35,ivory,.28,0,-4.6);
    gable(at,0,-4.6,12.8,3.6,2.63,1.12,red);
    for(let j=-7;j<=7;j++){
      slab(at,.48,.15,1.4,glass,.64,j*.78,-3.03);
      slab(at,.15,.24,2,cream,.37,j*.78+.3,-3.03);
    }
    for(const u of [-5,0,5]){
      const h=u?3.3:5.8;
      slab(at,2,2.66,h,ivory,.29,u,-4);
      slab(at,2.34,3,.24,cream,h+.29,u,-4);
      drum(at,1.55,1.53,red,h+.53,.11,4,u,-4);
      slab(at,.88,.12,.97,glass,h-.96,u,-2.64);
    }
    flag(at,0,-4,7.5);
    for(const sign of [-1,1])for(let j=-1;j<7;j+=1.5){
      plant(at,sign*4.8,j);lamp(at,sign*3,j,.7,blue);
      slab(at,.22,1.42,.04,0x76b1bd,.29,sign*2.4,j);
    }
    drum(at,.74,.55,0xa77e47,.3,.6,8,0,.3);
    drum(at,.34,1.37,0xe0a345,.85,.23,8,0,.3);
    for(let j=0;j<3;j++)drum(at,.52,.1,blue,.33,.52,14,0,2.9+1.3*j);
  }
  function plane(at,u,v,k){
    const part=(w,d,h,x,z,y,c)=>slab(at,k*w,k*d,k*h,c,.22+y*k,u+x*k,v+z*k);
    part(.74,5.6,.64,0,0,.28,0xe7f1ff);
    part(.48,.52,.38,0,2.92,.36,cream);
    part(.62,.18,.18,0,2.8,.72,glass);
    part(.14,1.1,1.4,0,-2.18,.88,0xe95041);
    for(const s of [-1,1]){
      beam(at,[u,.22+.69*k,v+.51*k],[u+s*3.3*k,.22+.62*k,v-.62*k],k*.98,0xc0eaff);
      part(.41,1.12,.38,s*1.3,.22,.14,0x3e94c4);
      part(1.15,.6,.18,s*.83,-2.33,.7,0xecefff);
      part(.19,.36,.16,s*3.2,-.62,.61,red);
    }
  }
  function airport(at){
    slab(at,38,22,.1,0x273a4d,.09);
    slab(at,37.6,5,.04,0x0e1a2e,.2,0,7.5);
    for(let j=-18;j<=18;j+=2){
      slab(at,1,.13,0,cream,.26,j,7.5);
      for(const s of [-1,1])slab(at,.21,.21,.06,s>0?blue:amber,.26,j,7.5+s*2.26);
    }
    for(const s of [-1,1])for(let j=-3;j<=3;j++)slab(at,1,.18,.02,cream,.26,s*17,7.5+j*.42);
    slab(at,27,4,2.19,0x20648a,.2,-1,-8.2);
    for(let j=-4;j<=4;j++){
      gable(at,-1+j*3,-8.2,2.96,4.25,2.4,.84,0x74b8dc);
      slab(at,2.62,.18,.24,blue,1.7,-1+j*3,-6.13);
    }
    for(let j=-2;j<=2;j++){
      const u=-1+j*6.55;
      slab(at,.86,3.16,.48,0x7f9ab0,.87,u,-4.69);
      plane(at,u,.1,j%2?.71:.93);
      lamp(at,u+2.9,-5.68,.9);
    }
    drum(at,1,5.2,0x557897,.2,.59,10,16,-6);
    drum(at,.78,1.33,0x30acde,5.4,1.62,10,16,-6);
    drum(at,1.74,.21,cream,6.73,1.74,10,16,-6);
    lamp(at,16,-6,7.5);
  }
  function metro(at){
    for(let i=-25;i<=25;i+=5){
      slab(at,.72,1.3,2.65,iron,.1,i,0);
      slab(at,.94,3.36,.35,stone,2.76,i,0);
      plant(at,i,2.51);plant(at,i+1.87,-2.5);
    }
    slab(at,54,3.34,.5,iron,3.11);
    for(const v of [-1,-.44,.44,1])slab(at,54,.09,.1,0xaac7d7,3.61,0,v);
    for(const s of [-1,1]){
      slab(at,12,1.43,1.29,0x297797,3.5,0,s*2.25);
      slab(at,12,.13,.22,blue,4.57,0,s*2.94);
    }
    for(let j=-5;j<=5;j+=2)gable(at,j,0,2,6.1,4.8,1.46,0x5698b9);

  }

  function postOffice(at){
    slab(at,14,14,.11,stone,.1);
    for(const s of [-1,1]){
      slab(at,2.55,8.6,2.55,0xdc9534,.22,s*4.6,-1.86);
      slab(at,2.8,8.7,.26,0xa85437,2.78,s*4.6,-1.86);
      plant(at,6.5*s,5.4);
    }
    for(let i=-6;i<=6;i++){
      const y=3.96+Math.sqrt(10-i*i*.25)*.52;
      slab(at,.52,8.1,y-2.1,0x419481,2.1,i*.5,-2);
    }
    slab(at,12.8,2.3,3.45,0xf1a53b,.2,0,2);
    for(let i=-6;i<=6;i++){
      slab(at,.62,.16,1.77,0x1f5142,.52,i*.93,3.14);
      slab(at,.71,.24,.12,ivory,2.34,i*.93,3.14);
      slab(at,.62,.16,.65,0x26554c,2.64,i*.93,3.14);
    }
    slab(at,13.2,2.76,.18,cream,3.65,0,2);
    slab(at,3.25,1.2,4.96,0xe7ad57,.24,0,3);
    for(const u of [-1,0,1])slab(at,.65,.18,2.31,glass,.31,u,3.62);
    gable(at,0,3,3.44,1.44,5.2,1,0x548178);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=a+Math.PI/8;
      face(at(0,4,3.65),at(.78*Math.cos(a),4+.78*Math.sin(a),3.65),
        at(.78*Math.cos(b),4+.78*Math.sin(b),3.65),at(0,4,3.65),cream);
    }
    slab(at,.09,.07,.62,glass,4,0,3.68);
    slab(at,.45,.07,.09,glass,4,.2,3.68);
    for(let i=-4;i<=4;i+=2)lamp(at,i,5.5,.8);
  }
  function pinkChurch(at){
    const pink=0xf4719c;
    for(let i=-1;i<=1;i++){
      const h=i?2.4:4.2,u=i*1.81;
      slab(at,1.76,8,h,pink,.19,u,-1);
      slab(at,1.87,8.25,.17,cream,h+.2,u,-1);
      gable(at,u,-1,1.9,8.25,h+.36,.88,0xa13468);
      const y=i?4.5:8.7;
      slab(at,1.48,1.52,y,pink,.17,u,3.28);
      for(let j=1;j<y;j+=1.9){
        slab(at,1.64,1.69,.14,cream,j+.45,u,3.28);
        slab(at,.55,.13,1.11,glass,j+.66,u,4.08);
      }
      drum(at,1.13,i?2.4:3.5,0xf4658b,y+.19,0,8,u,3.28);
    }
    slab(at,.12,.12,1.47,cream,12,0,3.28);slab(at,.86,.12,.12,cream,13,0,3.28);
    for(const s of [-1,1])lamp(at,s*2.52,5.6,.87);
  }
  function turtle(at){
    drum(at,3.26,.22,0xb7a376,.12,3.26,28);
    drum(at,3,.18,0x0c8797,.34,3,28);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,x=Math.cos(a),z=Math.sin(a);
      beam(at,[x*.44,.86,z*.44],[x*3.2,.86,z*3.2],.35,ivory);
      beam(at,[x*.35,.5,z*.35],[x*.51,3.5,z*.51],.24,0xd3bb8d);
      beam(at,[x*.51,3.5,z*.51],[x*2.08,4.22,z*2.08],.37,ivory);
    }
    for(const s of [-1,1])for(let j=0;j<8;j++)plant(at,s*(4.2+j%3),j*.7-2.48);
  }
  function wharf(at){
    const a=(x,y,z)=>at(-z,y,x);
    slab(a,10,4.62,3.1,0x9b453a,.26);
    for(let j=0;j<2;j++){
      slab(a,10.66,5.2,.16,ivory,.35+1.5*j);
      for(let i=-5;i<=5;i++){
        slab(a,.16,.24,1.48,cream,.48+1.5*j,i*.94,2.48);
        slab(a,.53,.16,1.04,0x193954,.55+1.5*j,i*.94+.38,2.31);
      }
    }
    gable(a,0,0,11,5.56,3.48,1.7,red);
    for(const s of [-1,1])for(let j=0;j<8;j++)
      slab(a,.52,.32,.43,gold,5.1+Math.sin(j)*.36,s*(.64+j*.56),0);
    flag(a,0,0,5.4);
  }
  function port(at){
    slab(at,22,14,.19,0x345067,.1);
    for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
      const levels=1+Math.floor(rand()*3);
      for(let k=0;k<levels;k++){
        const u=i*2.85,v=j*1.29+1;
        slab(at,2.63,1.15,1.04,pick([0x984034,0x397589,0xaf7533,0x296ea2,0x30796a]),.3+k*1.08,u,v);
        slab(at,2.56,.08,.12,stone,1.15+k*1.08,u,v+.56);
      }
    }
    for(const u of [-6,5]){
      for(const s of [-1,1]){
        beam(at,[u+2*s,.3,-2],[u+s,5.4,-3],.34,red);
        beam(at,[u+2*s,.3,-5],[u+s,5.4,-4],.34,red);
      }
      for(const s of [-1,1]){
        slab(at,.29,12.2,.37,red,5.35,u+s,-5.14);
        slab(at,.13,12.2,.1,0xff9955,5.98,u+s,-5.14);
        for(let i=0;i<8;i++){
          const v=.82-i*1.5;
          beam(at,[u+s,5.68,v],[u+s,6.09,v-.76],.13,red);
          beam(at,[u+s,6.09,v-.76],[u+s,5.68,v-1.5],.13,red);
          slab(at,2.08,.18,.18,red,5.47,u,v);
        }
      }
      slab(at,2.18,.26,.25,red,5.46,u,-11.1);
      slab(at,2.22,.32,.25,red,5.44,u,-9);
      slab(at,.51,1.27,4,red,5.8,u,-3);
      beam(at,[u,9.7,-3],[u,5.9,-11],.11,cream);
      beam(at,[u,9.7,-3],[u,5.9,.8],.11,cream);
      slab(at,1.1,1.1,.93,amber,4.4,u,-6.8);
      slab(at,.1,.1,3.3,ivory,2.08,u,-9);
      slab(at,1.94,.8,.78,0x3180ab,1.42,u,-9);
    }
  }
  function garden(at){
    slab(at,14.2,14.2,.12,0x164d40,.16);
    for(let j=0;j<82;j++){
      const a=rand()*Math.PI*2,r=4.45+rand()*2.38;
      plant(at,r*Math.cos(a),r*Math.sin(a),.7+rand()*1.1);
    }
    drum(at,4.45,.12,0x94a97c,.28,4.45,20);
    drum(at,4.04,.12,0x145445,.4,4.04,20);
    for(const u of [-1.66,1.66]){
      drum(at,1.78,.75,0x69a889,.52,1.78,10,u,0);
      drum(at,1.78,1.3,0x3c9ca6,1.27,.94,10,u,0);
      drum(at,.94,.34,0xb4dfc4,2.57,.13,10,u,0);
      for(let i=0;i<8;i++)beam(at,[u,2.91,0],[u+Math.cos(i*.785)*1.85,1.34,Math.sin(i*.785)*1.85],.075,cream);
    }
  }
  function lake(at){
    slab(at,30,14,.2,green,.12);
    for(let j=-29;j<=29;j++){
      const u=j*.5,d=4.7+Math.cos(j*.17)*1.26;
      const v=1.42*Math.cos(j*.2);
      slab(at,.52,d*2,.09,0x1d8da3,.34,u,v);
      slab(at,.53,d*2-.8,.07,0x105477,.43,u,v);
      if(j%2===0)plant(at,u,v+d+.36);
    }
    const deck=i=>[4*Math.sin(i*.263),1.35+.42*Math.cos(i*.28),i];
    for(let i=-7;i<7;i++){
      const [u,y,v]=deck(i);
      beam(at,deck(i),deck(i+1),1.6,0x8cabc7);
      lamp(at,u-.78,v,y,blue);
      slab(at,.26,.24,y-.6,pick([blue,0xcf75ff,0x1ae9cb]),.59,u+.85,v);
    }
  }
  function football(at){
    slab(at,21.9,14.1,.2,0x264360,.1);
    for(let i=0;i<4;i++){
      const w=19.8-i*1.42,d=12.67-i*1.15;
      const y=2.45+(3-i)*.31;
      for(const s of [-1,1]){
        slab(at,w,.63,y,i%2?0x3178be:0x72b6e4,.21,0,s*d*.5);
        slab(at,.78,d-.58,y,i%2?0x456e9c:0x537ca8,.21,s*w*.5);
        for(let j=-2;j<=2;j++)slab(at,.25,.68,.1,cream,.22+y,j*3,s*d*.5);
      }
    }
    slab(at,14.8,9,.13,0x9e544b,2);
    for(let j=0;j<10;j++)slab(at,1.31,7,.05,j%2?0x228056:0x2d9967,2.15,j*1.3-5.85,0);
    for(const s of [-1,1]){
      slab(at,13,.09,.03,cream,2.2,0,s*3.45);
      slab(at,.1,7,.04,cream,2.2,s*6.47);
      slab(at,.45,2.4,.48,cream,2.23,s*6.39);
      slab(at,17,1.4,.26,0x326498,3.74,0,s*6.12);
      for(const t of [-1,1]){
        lamp(at,s*9,t*5.9,5.77,blue);
        slab(at,1.3,.41,.7,0xdffaff,5.62,s*9,t*5.9);
      }
    }
    drum(at,1.31,.02,cream,2.21,1.31,24);
    drum(at,1.22,.02,0x26865d,2.24,1.22,24);
    slab(at,.1,6.9,.04,cream,2.27);
  }
  function wheel(at){
    gardenPath(at);
    const p=(j,v=0)=>[5.28*Math.cos(j*Math.PI/10),6.64+5.28*Math.sin(j*Math.PI/10),v];
    for(const s of [-1,1]){
      for(const u of [-3,3])beam(at,[u,.32,2*s],[0,6.64,s*.62],.43,0x458eac);
      for(let j=0;j<20;j++){
        const [x,y]=p(j);
        beam(at,p(j,s*.56),p(j+1,s*.56),.18,s>0?0xff8ab6:blue);
        beam(at,[0,6.64,s*.56],p(j,s*.56),.09,0x90d9ee);
        if(s>0)slab(at,.81,1.53,.75,[red,amber,0x00cec1,0xbf58dc][j%4],y-.36,x,0);
      }
    }
    slab(at,1.4,1.95,1.36,0xf9b44c,5.96);
  }
  function temple(at){
    slab(at,14,14,.14,0x574244,.11);
    for(let j=0;j<3;j++){
      const v=j*4.2-4.8,h=4.4-j*.72;
      slab(at,10,3.3,h,0xa0372a,.24,0,v);
      gable(at,0,v,11.5,4.27,h+.25,1.58,0x258379);
      for(const s of [-1,1]){
        beam(at,[0,h+1.84,v],[s*5,h+1.84,v],.19,gold);
        beam(at,[s*5,h+1.84,v],[s*5.92,h+2.7,v],.19,gold);
      }
      for(let i=-4;i<=4;i++){
        slab(at,.21,.2,h,ivory,.23,i*1.16,v+1.7);
        drum(at,.29,.53,0xf03926,h-.44,.29,6,i*1.16,v+2.02);
      }
    }
    for(let j=-5;j<=5;j++)lamp(at,j,6,1.87);
  }

  // Lower neighbourhoods replace the uniform office blocks outside the centre.
  function neighbourhood(x,z,edge){
    const at=local(x,z),type=rand();
    if(type<.24){
      slab(at,6.36,6.36,.12,0x103d39);
      drum(at,2+rand(),.08,0x155870,.13,1.55,8);
      for(let j=0;j<6;j++)plant(at,2.45*Math.cos(j),2.45*Math.sin(j),.65+rand()*.93);
    }else if(type<.50){
      const c=pick([0x673d4a,0x295f71,0x384e7c]);
      slab(at,5.83,4.7,1.47,c);
      gable(at,0,0,6,4.98,1.48,1.22,c);
      for(let j=-2;j<=2;j++)slab(at,.71,.1,.78,j%2?0xde986b:glass,.12,j,2.37);
      plant(at,2.68,2.7);
    }else{
      const n=2+Math.floor(rand()*(edge?2:3)),w=5.91/n;
      for(let j=0;j<n;j++){
        const u=(j-(n-1)*.5)*w,h=1.05+rand()*(edge?1.86:3.1),v=rand()-.55;
        const c=pick([0x345579,0x66495c,0x386b76,0x796154,0x465884]);
        slab(at,w-.1,4.32,h,c,.03,u,v);
        const roof=pick([0x31738a,0x326286,0x9c4940,0x617088]);
        slab(at,w,4.4,.14,roof,h+.03,u,v);
        if(!edge){
          slab(at,w*.54,.86,.25,stone,h+.17,u,v-1.27);
          slab(at,w,.78,.12,j%2?0xcb7534:0x48addc,.86,u,v+2.36);
        }
        slab(at,w*.65,.1,.37,pick([0xffc776,0x5eabd6,glass]),h-.56,u,v+2.16);
      }
    }
  }
  function build(){
    for(const site of sites){
      const at=local(site.x,site.z,grid);
      slab(at,site.w,site.d,.22,0x17324c,-.12);
      site.build(at);
      flush();
    }
  }
  return {sites,build,neighbourhood,reserved};
}
