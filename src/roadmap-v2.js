import { createCity } from './city-v2.js?places=6';

const $ = s => document.querySelector(s);
const embedded = window.parent !== window && new URLSearchParams(location.search).has('embed');
if (embedded) {
  document.body.classList.add('embedded');
  $('header').prepend($('.headline'));
  $('footer small').textContent='Kéo để di chuyển · Ctrl + cuộn để thu phóng · Shift + kéo để xoay';
}
const icons = {
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  pulse:'M2 12h5l3-9 4 18 3-9h5',close:'M5 5l14 14M19 5L5 19',
  back:'M21 12H3m8-8-8 8 8 8',forward:'M3 12h18m-8-8 8 8-8 8',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  play:'M6 4l14 8-14 8Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  compass:'M12 2a10 10 0 1 0 .01 0M16 8l-2.5 5.5L8 16l2.5-5.5Z',
  school:'M1 9l11-6 11 6-11 6ZM5 12v5q7 6 14 0v-5M22 9v8',
  lab:'M8 3h8m-6 0v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3M8 14h8',
  trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v6M7 21h10',
  shield:'M12 2l9 4v5q-1 7-9 11-8-4-9-11V6ZM8 12l3 3 5-6',
  flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0'
};
const icon = name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
document.querySelectorAll('i[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const pad=i=>String(i).padStart(2,'0');
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// Prefer photographs and certificates. For the other contests use their
// own artwork and link from the journal, never an unrelated team photo.
const media=[
  [/GDU-CTF 2025/,'1.jpg',null,'certificate'],
  [/FPTU SecAthon 2025/,'4.jpg'],
  [/RMIT Hackathon 2025/,'anh1.jpg','rmit.png'],
  [/CSCV 2025/,'6.jpg','cscv.jpg','poster'],
  [/Security Bootcamp Đắk Lắk 2026/,'ctf/security-bootcamp-dak-lak-2026/bc1.jpg',null,'photo','wu/security-bootcamp-dak-lak-2026/index.html'],
  [/CSCV 2026.*Chung khảo/,'cscv-2026-team.jpg',null,'photo','wu/CSCV%202026/index.html']
];
const logos=[
  [/CyberJutsu/,'cyberjutsu.png'],[/Cookie Hân Hoan/,'cookie.jpg'],[/HTB CTF/,'htb.svg'],
  [/V1T CTF/,'vitctf.png'],[/BuckeyeCTF/,'buckeye.png'],[/Patriot CTF/,'patriot.png'],
  [/HeroCTF/,'heroctf.png'],[/INE CTF/,'ine.svg'],[/Scarlet CTF/,'scarlet.png'],
  [/KnightCTF/,'knightctf.png'],[/VSL CTF/,'vsl.png'],[/47CON/,'47con.png'],
  [/Hacktheon Sejong/,'hacktheon.png'],[/TRX CTF/,'trx.png'],[/BKISC/,'bkisc.png'],
  [/TJCTF/,'tjctf.png'],[/HCMUS-CTF/,'hcmus.png'],[/TCM Security/,'tcm.png'],
  [/BlackHat MEA/,'blackhat-mea.jpg']
];
async function template(url){
  const response=await fetch(url,{cache:'no-cache'});
  if(!response.ok)throw Error(url+' '+response.status);
  const doc=document.createElement('template');
  doc.innerHTML=await response.text();
  return doc.content;
}
async function load(){
  const [doc,blog]=await Promise.all([embedded ? window.parent.document : template('index.html'),template('blog.html').catch(()=>null)]);
  const links=new Map();
  for(const card of blog?.querySelectorAll('.note-card[data-type="writeup"]')||[]){
    const src=card.querySelector('.note-cover img')?.getAttribute('src');
    const link=card.querySelector('.note-title a')?.getAttribute('href');
    if(src&&link&&!links.has(src)&&/^(wu\/|https:\/\/)/.test(link))links.set(src,link);
  }
  const entries=[...doc.querySelectorAll('#journey-list > li')].map(node=>{
    const text=s=>node.querySelector(s)?.textContent.trim()||'';
    const date=text('.node-date'), title=text('h3');
    const logo=logos.find(([re])=>re.test(title))?.[1];
    const [,photo,cover,kind='photo',url]=media.find(([re])=>re.test(title))||
      (logo?[null,'ctf/'+logo,logo,'logo']:[]);
    const article=node.dataset.article||url||links.get('images/ctf/'+cover);
    return {date,highlight:node.dataset.highlight,year:date.match(/20\d{2}/)?.[0]||'Khác',title,category:text('.type-tag'),description:text('p').replace(/(\S)•/g,'$1 •'),photo:node.dataset.poster||(photo&&'images/'+photo),kind:node.dataset.poster?'poster':kind,article};
  });
  if(!entries.length)throw Error('Không có dữ liệu');
  init(entries);
}
load().catch(error=>{
  console.error(error);
  $('#notice').hidden=false;
  if (embedded) {
    $('#stats').textContent='Bản đồ không khả dụng';
    $('#notice').textContent='Hãy mở danh sách cột mốc ngay dưới bản đồ để xem hành trình.';
    return;
  }
  $('#notice').innerHTML='Không tải được bản đồ. <a href="index.html?skipIntro#resume">Về hành trình gốc ↗</a>';
});

function init(entries){
  const view=$('#view'),fx=$('#fx'),ctx=fx.getContext('2d'),card=$('#details');
  const {renderer,scene,camera,illuminate,tracks,markers,pos,tone,years,lights,move,places}=createCity($('#world'),entries);
  let place=-1,listingPlaces=false;
  const gold='#ffd66b';
  const end=entries.length-1;
  const full={first:0,last:end};
  const scope=()=>tracks.find(t=>t.year===year)||full;
  const district=()=>index>=0?entries[index].year:year;
  const namesByYear={'2023':'Đại học','2024':'Nghiên cứu','2025':'Thi đấu','2026':'Phòng thủ'};
  let W,H,scale,portrait,mobile,tilt,base,year='',index=-1,dirty=true;
  let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,playing=false,elapsed=0;
  const target={x:0,z:0,angle:0,zoom:1},cam={...target};
  const project=p=>{
    const x=p.x-cam.x,z=p.z-cam.z,c=Math.cos(cam.angle),s=Math.sin(cam.angle);
    return [W/2+scale*(x*c-z*s),H/2+scale*((z*c+x*s)*tilt-p.y*Math.sqrt(1-tilt*tilt))];
  };
  function offset(dx,dy,angle=target.angle,zoom=target.zoom){
    const c=Math.cos(angle),s=Math.sin(angle),k=base*zoom;
    return [(c*dx+s*dy/tilt)/k,(-s*dx+c*dy/tilt)/k];
  }
  function center(p,x,y){
    const [u,v]=offset(x-W/2,y-H/2);
    target.x=p.x-u;target.z=p.z-v;
  }
  function frame(){
    const focus=index>=0;
    const compact=mobile&&H>510;
    const top=embedded?32:H<520?44:mobile?100:108;
    const bottom=mobile?84:105;
    target.angle=portrait?-Math.PI/2:0;
    if(place>=0){
      const site=places[place];
      target.angle=-.13;
      target.zoom=clamp(Math.min(W*.78/(site.w+site.d*.31+2),H*.53/(site.d*.8+10))/base,1,6);
      center(site,W*.5,H*.54);
    }else if(focus){
      target.zoom=Math.max(1.65,Math.min(3.6,(compact?16:23)/base));
      center(markers[index],compact?W*.5:W*.5-156,compact?H*.31:H*.5);
    }else if(!year&&!portrait){
      // Match the 888px reference framing, keeping the airport and stadium in view.
      target.zoom=Math.min(W/154,H/104)/base;
      center({x:-6.25,z:-1},W*.5,H*.5);
    }else{
      const pts=year?tracks.find(t=>t.year===year).points:markers;
      const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z);
      const x=(Math.max(...xs)+Math.min(...xs))/2,z=(Math.max(...zs)+Math.min(...zs))/2;
      const w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs);
      const avail=Math.max(H*.56,H-top-bottom);
      const margin=year?22:0;
      target.zoom=clamp(Math.min((W-(mobile?36:148))/((portrait?d:w)+7+margin),avail/(((portrait?w:d)+5+margin)*tilt))/base,.75,3);
      center({x,z},W*.5,H*.5+(top-bottom)*.5);
    }
    dirty=true;
  }
  function resize(){
    W=view.clientWidth;H=view.clientHeight;mobile=W<=900;
    portrait=H>W*1.13;tilt=portrait?.8:.62;
    base=Math.max(1,Math.min(W/119,H/56));
    const dpr=Math.min(window.devicePixelRatio||1,mobile?1.6:1.4);
    renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);
    fx.width=Math.round(W*dpr);fx.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    frame();Object.assign(cam,target);
  }
  function update(){
    const track=tracks.find(t=>t.year===year);
    const lit=district();
    illuminate(lit);
    $('#stats').classList.toggle('intro',embedded&&!track&&place<0);
    $('#stats').style.color=lit?tone(lit):'';
    $('#play').style.backgroundColor=year?tone(year):'';
    $('#stats').textContent=track
      ? 'Năm '+year+' · '+namesByYear[year]+' · '+(track.last-track.first+1)+' cột mốc'
      : embedded?'Đây là hành trình mình học hỏi và trưởng thành trong lĩnh vực an toàn thông tin !!!':years[0]+' — '+years.at(-1);
    for(const b of $('#years').children)b.setAttribute('aria-pressed',String(year===b.dataset.year));
    $('#sights').hidden=place<0;
    if(place>=0){
      $('#stats').textContent='Sài Gòn thu nhỏ · '+pad(place+1)+' / '+places.length;
      $('#placeName').textContent=places[place].name;
    }
    card.hidden=index<0;
    if(index>=0){
      const e=entries[index];
      card.classList.toggle('featured',!!e.highlight);
      card.style.setProperty('--tone',e.highlight?gold:tone(e.year));
      $('#meta').textContent=pad(index+1)+' / '+(e.highlight?'★ NỔI BẬT':e.category);
      $('time').textContent=e.date;
      $('aside h2').textContent=e.title;
      $('aside p').textContent=e.description;
      $('#photo').hidden=!e.photo;
      $('#photo').className=e.kind;
      if(e.photo){
        $('#photo').href=$('img').src=e.photo;
        $('img').alt=(e.kind==='logo'?'Logo ':'')+e.title;
        $('img').classList.toggle('dark',/htb\.svg|ine\.svg|hacktheon\.png|blackhat-mea\.jpg/.test(e.photo));
      }
      $('#article').hidden=!e.article;
      if(e.article)$('#article').href=e.article;
      const {first,last}=scope();
      $('#prev').disabled=index===first;$('#next').disabled=index===last;
      $('#count').textContent=pad(index-first+1)+' / '+pad(last-first+1);
      card.scrollTop=0;
    }
    frame();
  }
  $('img').onerror=()=>{$('#photo').hidden=true;};
  function playback(on){
    playing=on;
    const label=year?'Phát năm '+year:'Phát hành trình';
    const text=on?'Tạm dừng':index>=0&&index<scope().last?'Phát tiếp':label;
    $('#play i').innerHTML=icon(on?'pause':'play');$('#play span').textContent=text;
    $('#play').setAttribute('aria-label',text);$('#play').title=text;
    dirty=true;
  }
  function overview(y=''){
    place=-1;index=-1;year=y;playback(false);update();
  }
  function select(i,autoplay=false){
    const {first,last}=scope();
    place=-1;index=clamp(i,first,last);
    if(!autoplay)playback(false);
    elapsed=0;update();
  }
  for(const y of ['',...years]){
    const btn=document.createElement('button');btn.dataset.year=y;
    if(y){btn.style.setProperty('--tone',tone(y));btn.append(document.createElement('b'));}
    btn.append(y||'Tất cả');btn.onclick=()=>overview(y);
    $('#years').append(btn);
  }
  $('#play').onclick=()=>{
    if(playing){playback(false);return;}
    const {first,last}=scope();
    select(index<first||index===last?first:index,true);playback(true);
  };
  $('#prev').onclick=()=>select(index-1);
  $('#next').onclick=()=>select(index+1);
  $('#reset').onclick=()=>overview();
  $('#close').onclick=()=>overview(year);
  function setMotion(){
    $('#motion').setAttribute('aria-pressed',String(motion));
    $('#motion').title=motion?'Tắt hiệu ứng động':'Bật hiệu ứng động';
    dirty=true;
  }
  if (embedded) {
    const root=window.parent.document.documentElement;
    const syncMotion=()=>{motion=!root.classList.contains('motion-reduced');setMotion();};
    syncMotion();
    new MutationObserver(syncMotion).observe(root,{attributes:true,attributeFilter:['class']});
  }
  $('#motion').onclick=()=>{motion=!motion;setMotion();};
  if(!document.fullscreenEnabled)$('#full').hidden=true;
  $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  const dialog=$('dialog'),search=$('input');
  function list(){
    const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
    const q=normalize(search.value.trim());
    $('#results').replaceChildren();
    if(listingPlaces){
      places.forEach(({name},i)=>{
        if(!normalize(name).includes(q))return;
        const b=document.createElement('button'),label=document.createElement('span');
        label.textContent=pad(i+1);b.append(label,name);
        b.style.setProperty('--tone','var(--ice)');
        b.onclick=()=>{dialog.close();visit(i);};
        $('#results').append(b);
      });
      if(!$('#results').children.length)$('#results').textContent='Không tìm thấy địa danh.';
      return;
    }
    entries.forEach((e,i)=>{
      if(year&&e.year!==year)return;
      if(!normalize(e.title+' '+e.date).includes(q))return;
      const b=document.createElement('button'),label=document.createElement('span');
      label.textContent=pad(i+1)+' / '+e.year;b.append(label,e.title);
      b.classList.toggle('featured',!!e.highlight);
      b.style.setProperty('--tone',e.highlight?gold:tone(e.year));
      b.onclick=()=>{dialog.close();select(i);};
      $('#results').append(b);
    });
    if(!$('#results').children.length)$('#results').textContent='Không tìm thấy cột mốc.';
  }
  search.oninput=list;
  function visit(i){
    place=(i+places.length)%places.length;
    index=-1;year='';playback(false);update();
  }
  function openList(sights){
    listingPlaces=sights;
    const title=sights?'Địa danh Sài Gòn':'Cột mốc hành trình';
    $('dialog h2').textContent=title;dialog.setAttribute('aria-label',title);
    search.placeholder=sights?'Tìm địa danh…':'Tìm theo tên hoặc năm…';
    search.setAttribute('aria-label',sights?'Tìm địa danh':'Tìm cột mốc');
    playback(false);search.value='';list();$('#results').scrollTop=0;dialog.showModal();search.focus();
  }
  $('#places').onclick=()=>openList(true);
  $('#list').onclick=()=>openList(false);
  $('#placePrev').onclick=()=>visit(place-1);
  $('#placeNext').onclick=()=>visit(place+1);
  $('#placeName').onclick=()=>openList(true);
  $('#exitPlaces').onclick=()=>overview();
  $('#dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};

  function zoom(factor,x=W/2,y=H/2){
    playback(false);
    const before=offset(x-W/2,y-H/2);
    target.zoom=clamp(target.zoom*factor,.65,8);
    const after=offset(x-W/2,y-H/2);
    target.x+=before[0]-after[0];target.z+=before[1]-after[1];limit();
  }
  function limit(){
    // Keep the camera's centre inside the populated (rotated) street grid.
    const c=Math.cos(.42),s=Math.sin(.42);
    const u=clamp(c*target.x+s*target.z,-81,81),v=clamp(c*target.z-s*target.x,-81,81);
    target.x=c*u-s*v;target.z=s*u+c*v;
  }
  $('#plus').onclick=()=>zoom(1.32);$('#minus').onclick=()=>zoom(1/1.32);
  document.addEventListener('keydown',e=>{
    if(dialog.open)return;
    if(e.key==='Escape')overview(index<0?'':year);
    if(e.key==='ArrowRight')place>=0?visit(place+1):select(index+1);
    if(e.key==='ArrowLeft')place>=0?visit(place-1):select(index<0?scope().last:index-1);
    if(e.key==='+')zoom(1.3);
    if(e.key==='-')zoom(1/1.3);
  });
  const pointers=new Map();
  let moved=false, travel=0;
  const xy=e=>[e.clientX,e.clientY-view.getBoundingClientRect().top];
  // Leave ordinary scrolling to the portfolio until the map is fullscreen.
  view.onwheel=e=>{
    if(embedded&&!document.fullscreenElement&&!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();zoom(Math.exp(-e.deltaY*.0013),...xy(e));
  };
  view.oncontextmenu=e=>e.preventDefault();
  view.onpointerdown=e=>{
    if(e.target.closest('button'))return;
    view.setPointerCapture(e.pointerId);pointers.set(e.pointerId,xy(e));moved=pointers.size>1;travel=0;
  };
  view.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const [u,v]=pointers.get(e.pointerId),[x,y]=xy(e);
    pointers.set(e.pointerId,[x,y]);travel+=Math.hypot(u-x,v-y);
    if(travel<4&&!moved)return;
    moved=true;if(playing)playback(false);
    if(pointers.size===2){
      const [a,b]=[...pointers].find(([id])=>id!==e.pointerId)[1];
      zoom(Math.hypot(a-x,b-y)/Math.max(1,Math.hypot(a-u,b-v)),(a+x)/2,(b+y)/2);
    }else if(e.shiftKey||e.buttons===2)target.angle+=(x-u)*.008;
    else{
      const [dx,dz]=offset(x-u,y-v);target.x-=dx;target.z-=dz;limit();
    }
  };
  view.onpointercancel=e=>pointers.delete(e.pointerId);
  view.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)||moved||e.button!==0)return;
    const [x,y]=xy(e);let best=mobile?21:15,hit=-1;
    markers.forEach((p,i)=>{
      if(year&&entries[i].year!==year)return;
      const [a,b]=project(p),d=Math.hypot(a-x,b-y);
      if(d<best){best=d;hit=i;}
    });
    if(hit>=0)select(hit);
  };

  // Project HTML labels and choose a free slot around each visible stop.
  const pins=[];
  function pin(i,name,symbol){
    const el=document.createElement('button'),e=entries[i];
    const featured=e.highlight&&(name||symbol==='star');
    const c=featured?gold:tone(e.year);
    el.className='pin'+(name?' name':'');el.style.setProperty('--tone',c);
    if(featured)el.classList.add('featured');
    if(symbol==='star'){
      el.textContent='★ '+pad(i+1)+' · '+e.highlight;
    }else if(name){
      const b=document.createElement('b');b.textContent=pad(i+1);el.append(b,e.title);
    }else{
      el.innerHTML=icon(symbol);el.append(symbol==='flag'?'CSCV':'Năm '+e.year);
    }
    el.setAttribute('aria-label',name||symbol==='flag'||featured?e.title:'Năm '+e.year);
    el.onclick=()=>name||symbol==='flag'||featured?select(i):overview(e.year);
    $('#pins').append(el);pins.push({i,el,name,c});
  }
  tracks.forEach((t,i)=>pin(t.first,false,['school','lab','trophy','shield'][i%4]));
  const cscv=entries.findIndex(e=>e.title.includes('CSCV 2026'));
  if(cscv>=0)pin(cscv,false,'flag');
  entries.forEach((e,i)=>{ if(e.highlight)pin(i,false,'star'); });
  entries.forEach((e,i)=>{ if(e.highlight)pin(i,true); });
  entries.forEach((e,i)=>{ if(!e.highlight)pin(i,true); });
  let connectors=[];
  function layout(){
    const names=index>=0||cam.zoom>1.65;
    connectors=[];
    const blocked=['.headline','#tools','footer','aside'].filter(s=>!$(s).hidden).map(s=>{
      const r=$(s).getBoundingClientRect(),top=view.getBoundingClientRect().top;
      return [r.left-5,r.top-top-4,r.right+5,r.bottom-top+4];
    });
    const projected=markers.map(project);
    for(const [x,y] of projected)blocked.push([x-9,y-9,x+9,y+9]);
    const fits=(x,y,w,h)=>x>=4&&y>=4&&x+w<W-4&&y+h<H-4&&!blocked.some(([l,t,r,b])=>x<r&&x+w>l&&y<b&&y+h>t);
    const layouts=pins.map(({el})=>[el.offsetWidth,el.offsetHeight]);
    pins.forEach(({i,el,name,c},j)=>{
      const [x,y]=projected[i],[w,h]=layouts[j];
      const visible=place<0&&name===names&&(!year||entries[i].year===year)&&x>0&&x<W&&y>0&&y<H;
      const dy=name?20:30,dx=i%2===0?-1:1;
      const candidates=[[0,-1],[0,1],[dx*.5,-1],[-dx*.5,-1],[-dx*.52,1],[dx*.52,1],[dx*.85,0],[-dx*.85,0]];
      if(name&&i%3===1)candidates.reverse();
      if(!name){
        // Leave room for all four districts on the densest overview.
        for(const side of [1,-1])for(const k of [0,.46,-.46,.95,-.95]){
          candidates.push([k,side*1.54],[k,side*2.1]);
        }
      }
      if(visible)for(const [a,b] of candidates){
        const l=Math.round(x-w/2+a*(w+12)),t=Math.round(y-h/2+b*(h/2+dy));
        if(!fits(l,t,w,h))continue;
        el.style.transform='translate('+l+'px,'+t+'px)';el.style.visibility='visible';
        blocked.push([l-4,t-5,l+w+4,t+h+5]);connectors.push([x,y,l+w/2,t+h/2,c]);return;
      }
      el.style.visibility='hidden';
    });
  }

  const glows=new Map();
  function glow(x,y,r,c,alpha=1){
    if(!glows.has(c)){
      const s=document.createElement('canvas');s.width=s.height=96;
      const g=s.getContext('2d'),grad=g.createRadialGradient(48,48,0,48,48,48);
      grad.addColorStop(0,c);grad.addColorStop(.24,c+'6b');grad.addColorStop(1,c+'00');
      g.fillStyle=grad;g.fillRect(0,0,96,96);glows.set(c,s);
    }
    ctx.globalAlpha=alpha;ctx.drawImage(glows.get(c),x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
  }
  function circle(x,y,r,c,width=0){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(width){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke();}
    else{ctx.fillStyle=c;ctx.fill();}
  }
  const star=new Path2D();
  for(let n=0;n<10;n++){
    const angle=n*Math.PI/5-Math.PI/2, radius=n%2?.47:1;
    star.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius);
  }
  star.closePath();
  function draw(t){
    ctx.clearRect(0,0,W,H);
    ctx.globalCompositeOperation='lighter';
    for(const [p,c,size] of lights){
      const [x,y]=project(p);if(x>-40&&y>-40&&x<W+40&&y<H+40)glow(x,y,size*scale,c,.55);
    }
    ctx.globalCompositeOperation='source-over';
    const lit=district();
    for(const [x,y,u,v,c] of connectors){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=1;ctx.strokeStyle=c+'ce';ctx.stroke();
    }
    const r=clamp(scale*.7,3.6,10);
    markers.forEach((p,i)=>{
      const [x,y]=project(p),c=entries[i].highlight?gold:tone(entries[i].year);
      if(lit&&entries[i].year!==lit){circle(x,y,r,'#29415b');return;}
      if(i===index){
        const a=motion?t%1.7/1.7:.4;
        ctx.globalAlpha=1-a;circle(x,y,r*(2+2*a),c,2);ctx.globalAlpha=1;
        circle(x,y,r*1.65,c,2);
      }
      if(entries[i].highlight){
        const size=Math.max(6.5,r*1.12);
        const pulse=motion?.5+.5*Math.sin(2.6*t+i):.5;
        glow(x,y,size*(2.1+pulse*.7),gold,.75);
        circle(x,y,size,'#241b0d');circle(x,y,size,gold,1.2);
        ctx.save();ctx.translate(x,y);ctx.scale(size*.8,size*.8);
        ctx.fillStyle='#ffe28b';ctx.fill(star);ctx.restore();
        return;
      }
      glow(x,y,r*3,c,.8);circle(x,y,r,'#051324');circle(x,y,r,c,1.5);
      circle(x,y,r*.51,i===index?'white':c);
    });
    if(playing){
      const [x,y]=project(pos(Math.min(scope().last,index+clamp((elapsed-3.55)/1.25,0,1))));
      glow(x,y,34,'#ceffff');circle(x,y,6,'white');
    }
  }
  let last=0,lastScene=-1,time=0;
  let visible=true;
  if(embedded){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){last=performance.now();dirty=true;}
    }).observe(view);
  }
  function animate(now){
    requestAnimationFrame(animate);
    if(document.hidden||!visible)return;
    const moving=Object.keys(cam).some(key=>Math.abs(target[key]-cam[key])>.0001);
    if(!moving&&!dirty&&!playing&&!motion){last=now;return;}
    if(!moving&&!dirty&&now-last<32)return;
    const dt=Math.min(.2,(now-last)/1000);last=now;
    if(motion)time+=dt;
    if(playing){
      elapsed+=dt;
      if(elapsed>=4.8){
        if(index===scope().last)overview(year);
        else select(index+1,true);
      }else if(motion&&elapsed>3.55&&index<scope().last){
        const next=pos(index+(elapsed-3.55)/1.25);
        const compact=mobile&&H>510;
        center(next,compact?W*.5:W*.5-156,compact?H*.31:H*.5);
      }
    }
    if(moving||dirty){
      for(const key in cam)cam[key]+=(target[key]-cam[key])*(motion?1-Math.exp(-dt*8):1);
      scale=base*cam.zoom;
      camera.left=-W/2/scale;camera.right=-camera.left;camera.top=H/2/scale;camera.bottom=-camera.top;
      const dist=240*Math.sqrt(1-tilt*tilt);
      camera.position.set(cam.x+Math.sin(cam.angle)*dist,240*tilt,cam.z+Math.cos(cam.angle)*dist);
      camera.lookAt(cam.x,0,cam.z);camera.updateProjectionMatrix();
      $('#reset i').style.transform='rotate('+cam.angle+'rad)';
      layout();
    }
    if(moving||dirty||motion&&time-lastScene>(cam.zoom>1.6?.031:.065)){
      move(time);renderer.render(scene,camera);lastScene=time;
    }
    draw(time);dirty=false;
  }
  new ResizeObserver(resize).observe(view);
  new ResizeObserver(()=>{dirty=true;}).observe(card);
  setMotion();resize();overview();requestAnimationFrame(animate);
}
