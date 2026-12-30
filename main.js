// New Year 2027 3D city celebration (Three.js r128)
(() => {
const $=i=>document.getElementById(i);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite=matchMedia('(pointer: coarse)').matches||Math.min(innerWidth,innerHeight)<700;
const low=calm||lite;
const canvas=$('scene');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:!lite,powerPreference:'high-performance'});}
catch(e){$('load').textContent='This device cannot show 3D graphics (WebGL is off or not supported).';return;}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,lite?1.25:2));
// if the phone runs out of graphics memory, say so and offer a reload instead of a blank screen
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();const d=$('load')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'load'}));
  d.style.display='flex';d.innerHTML='Graphics memory ran out. <button onclick="location.reload()">Reload</button>';});
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0b1433);
scene.fog=new THREE.FogExp2(0x0c1430,0.0045);
const camera=new THREE.PerspectiveCamera(55,1,0.5,1200);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();

// real night: almost no light from the sky, so only lit places are bright
scene.add(new THREE.HemisphereLight(0x4a5c9a,0x14121c,0.42));
const moon=new THREE.DirectionalLight(0x9fb2ff,0.25);moon.position.set(-80,120,-60);scene.add(moon);

// stars
{const g=new THREE.BufferGeometry(),n=1500,p=new Float32Array(n*3);
for(let i=0;i<n;i++){const t=Math.random()*Math.PI*2,u=Math.random()*0.9+0.08,r=600;p[i*3]=r*Math.cos(t)*Math.cos(u*1.5);p[i*3+1]=r*Math.sin(u*1.5);p[i*3+2]=r*Math.sin(t)*Math.cos(u*1.5);}
g.setAttribute('position',new THREE.BufferAttribute(p,3));
scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false})));}

// ground + plaza
const ground=new THREE.Mesh(new THREE.PlaneGeometry(800,800),new THREE.MeshStandardMaterial({color:0x14182e,roughness:.95}));
ground.rotation.x=-Math.PI/2;scene.add(ground);
const plazaTex=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');if(lite){c.width=c.height=512;x.scale(.5,.5);}
x.fillStyle='#4a4658';x.fillRect(0,0,1024,1024);
for(let r=20;r<512;r+=26){x.strokeStyle=r%52<26?'#5d586c':'#3b3848';x.lineWidth=12;x.beginPath();x.arc(512,512,r,0,7);x.stroke();
  const n=Math.floor(r/6);x.strokeStyle='#2f2c3a';x.lineWidth=1.5;for(let k=0;k<n;k++){const a=k/n*Math.PI*2;x.beginPath();x.moveTo(512+Math.cos(a)*(r-13),512+Math.sin(a)*(r-13));x.lineTo(512+Math.cos(a)*(r+13),512+Math.sin(a)*(r+13));x.stroke();}}
x.fillStyle='#c9a24a';for(let k=0;k<8;k++){const a=k/8*Math.PI*2;x.save();x.translate(512,512);x.rotate(a);x.fillRect(-4,60,8,420);x.restore();}
const t=new THREE.CanvasTexture(c);return t;})();
const plaza=new THREE.Mesh(new THREE.CircleGeometry(34,64),new THREE.MeshStandardMaterial({map:plazaTex,roughness:.7}));
plaza.rotation.x=-Math.PI/2;plaza.position.y=.05;scene.add(plaza);
// a few real lights: warm lamps over the plaza and the tower's glow
(lite?[[0,9,-4],[0,9,-22]]:[[-18,7,-6],[18,7,-6],[0,7,18],[0,9,-22]]).forEach(([x,y,z])=>{const l=new THREE.PointLight(0xffc27a,2.6,60,2);l.position.set(x,y,z);scene.add(l);});
{const l=new THREE.PointLight(0xffb347,2,90,2);l.position.set(0,45,-24);scene.add(l);}
// river
const river=new THREE.Mesh(new THREE.PlaneGeometry(800,34),new THREE.MeshStandardMaterial({color:0x0b1d4a,roughness:.15,metalness:.6,emissive:0x02050f}));
river.rotation.x=-Math.PI/2;river.position.set(0,.08,-70);scene.add(river);
// canal on the left side with glowing banks
const CANAL_X=-77;
const canal=new THREE.Mesh(new THREE.PlaneGeometry(16,800),new THREE.MeshStandardMaterial({color:0x0d2a5c,roughness:.1,metalness:.7,emissive:0x030818}));
canal.rotation.x=-Math.PI/2;canal.position.set(CANAL_X,.09,0);scene.add(canal);
{const n=300,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);
for(let i=0;i<n;i++){const side=i%2?1:-1;p[i*3]=CANAL_X+side*8.6;p[i*3+1]=1.2;p[i*3+2]=-400+(i>>1)*800/(n/2);}
g.setAttribute('position',new THREE.BufferAttribute(p,3));
scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffd98a,size:.8})));}
// bridges: each one carries a road across the water on a curved deck that rises from bank to bank
const RIVER_BRIDGES=[-55,11,55,99],CANAL_BRIDGES=[-121,-33,33,99];
const RB_HALF=24,RB_RISE=4,CB_HALF=13,CB_RISE=3;
const curveY=(d,half,rise)=>Math.abs(d)>=half?0:rise*(1-(d/half)*(d/half));
const deckMat=new THREE.MeshStandardMaterial({color:0x4a4658,roughness:.7});
const sideMat=new THREE.MeshStandardMaterial({color:0xc9b28a,metalness:.4,roughness:.5,emissive:0x3a2a10,emissiveIntensity:.5});
const railPts=[];
function bridge(cx,cz,half,rise,alongZ){
  const g=new THREE.BoxGeometry(alongZ?7:half*2,.5,alongZ?half*2:7,alongZ?1:32,1,alongZ?32:1);
  const pa=g.attributes.position;
  for(let i=0;i<pa.count;i++){const d=alongZ?pa.getZ(i):pa.getX(i);pa.setY(i,pa.getY(i)+curveY(d,half,rise)+.05);}
  g.computeVertexNormals();const deck=new THREE.Mesh(g,deckMat);deck.position.set(cx,0,cz);scene.add(deck);
  // curved side beams and lamp posts
  for(const side of[-1,1]){const sg=new THREE.BoxGeometry(alongZ?.35:half*2,.9,alongZ?half*2:.35,alongZ?1:32,1,alongZ?32:1),sp=sg.attributes.position;
    for(let i=0;i<sp.count;i++){const d=alongZ?sp.getZ(i):sp.getX(i);sp.setY(i,sp.getY(i)+curveY(d,half,rise)+.55);}
    sg.computeVertexNormals();const beam=new THREE.Mesh(sg,sideMat);beam.position.set(cx+(alongZ?side*3.6:0),0,cz+(alongZ?0:side*3.6));scene.add(beam);
    for(let k=0;k<=16;k++){const f=-half+k*half/8;railPts.push(alongZ?[cx+side*3.6,curveY(f,half,rise)+1.3,cz+f]:[cx+f,curveY(f,half,rise)+1.3,cz+side*3.6]);}}
}
RIVER_BRIDGES.forEach(x=>bridge(x,-70,RB_HALF,RB_RISE,true));
CANAL_BRIDGES.forEach(z=>bridge(CANAL_X,z,CB_HALF,CB_RISE,false));
{const g=new THREE.BufferGeometry(),p=new Float32Array(railPts.flat());g.setAttribute('position',new THREE.BufferAttribute(p,3));
scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xfff1c4,size:.9})));}
// floating lanterns on the canal
const lanterns=[];
for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.45,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL([.08,.95,.55][i%3],1,.65)}));
  m.position.set(CANAL_X+(Math.random()-.5)*12,.5,-200+Math.random()*400);scene.add(m);lanterns.push(m);}

// riverboats with string lights, cruising under the bridges; small boats on the canal
const boats=[];
{const hullCols=[0xf4efe6,0x2f6fb3,0xd9472b,0x1d6f5a,0xf2b632],bulb=new THREE.SphereGeometry(.13,6,4);
  const bulbMats=[0xffd34d,0xff5fa2,0x7fd8ff,0x7dffb2,0xffffff].map(c=>new THREE.MeshBasicMaterial({color:c}));
  function makeBoat(len,wid){const g=new THREE.Group();
    const hull=new THREE.Mesh(new THREE.BoxGeometry(len,.8,wid),new THREE.MeshStandardMaterial({color:hullCols[Math.random()*hullCols.length|0],roughness:.5}));hull.position.y=.45;g.add(hull);
    const bow=new THREE.Mesh(new THREE.CylinderGeometry(wid/2,wid/2,.8,3),hull.material);bow.rotation.y=Math.PI/2;bow.scale.set(1,1,.9);bow.position.set(len/2+wid*.2,.45,0);g.add(bow);
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(len*.5,.9,wid*.78),new THREE.MeshStandardMaterial({color:0xffe8c0,emissive:0xffb060,emissiveIntensity:.6}));cabin.position.set(-len*.08,1.3,0);g.add(cabin);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(len*.56,.12,wid*.86),new THREE.MeshStandardMaterial({color:0x3a2a22}));roof.position.set(-len*.08,1.8,0);g.add(roof);
    for(let k=0;k<=8;k++){for(const side of[-1,1]){const b=new THREE.Mesh(bulb,bulbMats[(k+side+5)%5]);b.position.set(-len/2+k*len/8,1.0,side*wid/2);g.add(b);}}
    scene.add(g);return g;}
  for(let i=0;i<(low?4:8);i++){const dir=i%2?1:-1,g=makeBoat(6+Math.random()*3,2.4);
    boats.push({g,axis:'x',pos:-150+Math.random()*300,lane:-70+dir*(-7+Math.random()*2),dir,sp:3+Math.random()*3,lim:170});}
  for(let i=0;i<(low?2:4);i++){const dir=i%2?1:-1,g=makeBoat(3.6,1.6);
    boats.push({g,axis:'z',pos:-150+Math.random()*300,lane:CANAL_X+dir*-3,dir,sp:2+Math.random()*2,lim:170});}}
function moveBoats(t,dt){boats.forEach((b,i)=>{b.pos+=b.dir*b.sp*dt;if(b.pos>b.lim)b.pos=-b.lim;if(b.pos<-b.lim)b.pos=b.lim;
  const bob=Math.sin(t*1.4+i)*.06;
  if(b.axis==='x'){b.g.position.set(b.pos,bob,b.lane);b.g.rotation.y=b.dir>0?0:Math.PI;}
  else{b.g.position.set(b.lane,bob,b.pos);b.g.rotation.y=b.dir>0?-Math.PI/2:Math.PI/2;}
  b.g.rotation.z=Math.sin(t*1.1+i)*.02;});}

// window textures: each building gets its own light colour
const lightHues=[[0,0,95],[45,90,65],[190,90,65],[320,85,70],[270,80,72],[140,70,62],[25,95,60],[210,30,85]];
function windowTex([h,sat,l]){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#0c1030';x.fillRect(0,0,64,128);
const pattern=Math.random()*3|0;
for(let y=4;y<128;y+=8)for(let i=4;i<64;i+=8){if(Math.random()<.5+(pattern*.12)){x.fillStyle=`hsl(${h},${sat}%,${l-10+Math.random()*20}%)`;
  if(pattern===1)x.fillRect(i-2,y,8,4);else if(pattern===2)x.fillRect(i,y-2,3,7);else x.fillRect(i,y,4,5);}}
const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const texes=lightHues.flatMap(c=>[windowTex(c),windowTex(c)]);

// buildings: different footprints (square, diamond, round, hex, octagon, pentagon) and light colours
const tops=[],parks=[],bldgs=[];
const shapes=[null,4,5,6,8,24];
const geos=shapes.map(n=>n?new THREE.CylinderGeometry(.5,.5,1,n):new THREE.BoxGeometry(1,1,1));
const bodyCols=[0x1a1f3d,0x2b1d3f,0x14283a,0x2e2a24,0x1d2b2b,0x33213a,0x202a44];
function building(x,z,w,d,h){
  const k=Math.random()*geos.length|0,round=k>0;
  const t=texes[Math.random()*texes.length|0].clone();t.needsUpdate=true;t.repeat.set(Math.max(1,(round?w*2:w)/6),Math.max(1,h/10));
  const m=new THREE.MeshStandardMaterial({color:bodyCols[Math.random()*bodyCols.length|0],emissive:0xffffff,emissiveMap:t,emissiveIntensity:.85+Math.random()*.45,roughness:.4+Math.random()*.5,metalness:Math.random()*.4});
  const b=new THREE.Mesh(geos[k],m);
  b.scale.set(round?w*1.1:w,h,round?w*1.1:d);b.position.set(x,h/2,z);b.rotation.y=Math.random()*Math.PI;scene.add(b);
  tops.push(new THREE.Vector3(x,h,z));bldgs.push({x,z,w,d,h,round,ry:b.rotation.y,n:shapes[k]});
}
for(let gx=-6;gx<=6;gx++)for(let gz=-6;gz<=6;gz++){
  const x=gx*22,z=gz*22;const dist=Math.hypot(x,z);
  if(dist<46)continue; if(z>-90&&z<-50)continue; if(Math.abs(x-CANAL_X)<14)continue;
  if(Math.random()<.15){parks.push([x,z]);continue;}
  const h=10+Math.random()*(dist<90?55:30)+(Math.random()<.08?50:0);
  building(x+(Math.random()-.5)*4,z+(Math.random()-.5)*4,8+Math.random()*8,8+Math.random()*8,h);
}
// city ground: asphalt roads with markings, sidewalks, parks and pools of lamplight
const GS=320,PX=lite?3.2:6.4;
const roadXs=[];for(let k=-7;k<=6;k++)roadXs.push(11+22*k);
const groundTex=(()=>{const c=document.createElement('canvas');c.width=c.height=GS*PX;const x=c.getContext('2d');
  const W=c.width,P=v=>(v+GS/2)*PX;
  x.fillStyle='#23252f';x.fillRect(0,0,W,W);
  for(let i=0;i<9000;i++){x.fillStyle=Math.random()<.5?'#272a35':'#1f212a';x.fillRect(Math.random()*W,Math.random()*W,2,2);}
  // blocks: sidewalk with curb and paving joints
  for(let gx=-7;gx<=7;gx++)for(let gz=-7;gz<=7;gz++){const cx=gx*22,cz=gz*22;
    x.fillStyle='#8a8578';x.fillRect(P(cx-9),P(cz-9),18*PX,18*PX);
    x.fillStyle='#6e6a60';x.fillRect(P(cx-7.6),P(cz-7.6),15.2*PX,15.2*PX);
    x.strokeStyle='rgba(40,38,34,.5)';x.lineWidth=1;
    for(let k=-9;k<=9;k+=1.5){x.beginPath();x.moveTo(P(cx+k),P(cz-9));x.lineTo(P(cx+k),P(cz-7.6));x.moveTo(P(cx+k),P(cz+7.6));x.lineTo(P(cx+k),P(cz+9));
      x.moveTo(P(cx-9),P(cz+k));x.lineTo(P(cx-7.6),P(cz+k));x.moveTo(P(cx+7.6),P(cz+k));x.lineTo(P(cx+9),P(cz+k));x.stroke();}}
  // parks
  parks.forEach(([px,pz])=>{x.fillStyle='#2f5a32';x.fillRect(P(px-7.6),P(pz-7.6),15.2*PX,15.2*PX);
    for(let i=0;i<300;i++){x.fillStyle=Math.random()<.5?'#3a6b3b':'#264a28';x.fillRect(P(px-7.6)+Math.random()*15.2*PX,P(pz-7.6)+Math.random()*15.2*PX,3,3);}
    x.strokeStyle='#a8977a';x.lineWidth=PX*1.2;x.beginPath();x.moveTo(P(px-7.6),P(pz));x.lineTo(P(px+7.6),P(pz));x.moveTo(P(px),P(pz-7.6));x.lineTo(P(px),P(pz+7.6));x.stroke();});
  // lane markings and crosswalks
  roadXs.forEach(r=>{x.strokeStyle='#d9b23a';x.lineWidth=2;x.setLineDash([PX*2,PX*2]);
    x.beginPath();x.moveTo(P(r),0);x.lineTo(P(r),W);x.moveTo(0,P(r));x.lineTo(W,P(r));x.stroke();x.setLineDash([]);});
  x.fillStyle='rgba(230,230,230,.75)';
  roadXs.forEach(a=>roadXs.forEach(b=>{for(let k=-1.6;k<=1.6;k+=.8){x.fillRect(P(a+k)-2,P(b-3.6),4,PX*1.2);x.fillRect(P(b-3.6),P(a+k)-2,PX*1.2,4);
    x.fillRect(P(a+k)-2,P(b+2.4),4,PX*1.2);x.fillRect(P(b+2.4),P(a+k)-2,PX*1.2,4);}}));
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;})();
// glow map: light only where a street lamp shines, everything else stays dark
const glowTex=(()=>{const R=lite?512:1024,c=document.createElement('canvas');c.width=c.height=R;const x=c.getContext('2d'),Q=v=>(v+GS/2)*R/GS;
  x.fillStyle='#000';x.fillRect(0,0,R,R);
  roadXs.forEach(a=>roadXs.forEach(b=>{if(!(Math.abs(b+70)>18&&Math.abs(a-CANAL_X)>9&&Math.hypot(a,b)>36))return;
    const g=x.createRadialGradient(Q(a+2.6),Q(b+2.6),0,Q(a+2.6),Q(b+2.6),Q(9)-Q(0));
    g.addColorStop(0,'rgba(255,196,120,.95)');g.addColorStop(.45,'rgba(255,170,90,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(Q(a-7),Q(b-7),Q(19)-Q(0),Q(19)-Q(0));}));
  return new THREE.CanvasTexture(c);})();
const cityGround=new THREE.Mesh(new THREE.PlaneGeometry(GS,GS),new THREE.MeshStandardMaterial({map:groundTex,roughness:.85,emissive:0xffffff,emissiveMap:glowTex,emissiveIntensity:1.1}));
cityGround.rotation.x=-Math.PI/2;cityGround.position.y=.02;scene.add(cityGround);
// trees in the parks
{const n=parks.length*7,trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.25,1.6,6),new THREE.MeshLambertMaterial({color:0x5a3a22}),n),
  leaf=new THREE.InstancedMesh(new THREE.ConeGeometry(1.4,3.4,8),new THREE.MeshLambertMaterial({color:0xffffff}),n),o=new THREE.Object3D(),c=new THREE.Color();let i=0;
  parks.forEach(([px,pz])=>{for(let k=0;k<7;k++){const tx=px+(Math.random()-.5)*12,tz=pz+(Math.random()-.5)*12;if(Math.abs(tx-px)<1.2||Math.abs(tz-pz)<1.2)continue;const sc=.8+Math.random()*.6;
    o.position.set(tx,.8*sc,tz);o.scale.setScalar(sc);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);
    o.position.y=(1.6+1.7)*sc;o.updateMatrix();leaf.setMatrixAt(i,o.matrix);leaf.setColorAt(i,c.setHSL(.3+Math.random()*.06,.45,.22+Math.random()*.1));i++;}});
  trunk.count=leaf.count=i;scene.add(trunk);scene.add(leaf);}
// street trees along the sidewalks of every block, where there is room
{const spots=[],clear=(tx,tz)=>!bldgs.some(b=>Math.abs(tx-b.x)<(b.round?b.w*.6:Math.max(b.w,b.d)*.72)+.6&&Math.abs(tz-b.z)<(b.round?b.w*.6:Math.max(b.w,b.d)*.72)+.6);
  for(let gx=-7;gx<=7;gx++)for(let gz=-7;gz<=7;gz++){const cx=gx*22,cz=gz*22;if(parks.some(([px,pz])=>px===cx&&pz===cz))continue;
    for(let k=-6;k<=6;k+=(low?6:4))for(const [tx,tz] of[[cx+k,cz-8.3],[cx+k,cz+8.3],[cx-8.3,cz+k],[cx+8.3,cz+k]]){
      if(Math.hypot(tx,tz)<38||Math.abs(tz+70)<19||Math.abs(tx-CANAL_X)<10)continue;
if(!clear(tx,tz))continue;spots.push([tx,tz]);}}
  const n=spots.length,trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.2,2,6),new THREE.MeshLambertMaterial({color:0x5a3a22}),n),
    crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.25,0),new THREE.MeshLambertMaterial({color:0xffffff}),n),o=new THREE.Object3D(),c=new THREE.Color();
  spots.forEach(([tx,tz],i)=>{const sc=.8+Math.random()*.5;o.rotation.set(0,Math.random()*6,0);o.position.set(tx,sc,tz);o.scale.setScalar(sc);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);
    o.position.y=2.6*sc;o.scale.set(sc,sc*1.15,sc);o.updateMatrix();crown.setMatrixAt(i,o.matrix);crown.setColorAt(i,c.setHSL(.26+Math.random()*.08,.5,.2+Math.random()*.12));});
  scene.add(trunk);scene.add(crown);}
// street lamps at every crossing
const lampSpots=[];roadXs.forEach(a=>roadXs.forEach(b=>{if(Math.abs(b+70)>18&&Math.abs(a-CANAL_X)>9&&Math.hypot(a,b)>36)lampSpots.push([a+2.6,b+2.6]);}));
{const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.08,.12,5,6),new THREE.MeshStandardMaterial({color:0x2a2d36,metalness:.6,roughness:.4}),lampSpots.length),o=new THREE.Object3D();
  const bulbs=new Float32Array(lampSpots.length*3);
  lampSpots.forEach(([lx,lz],i)=>{o.position.set(lx,2.5,lz);o.updateMatrix();pole.setMatrixAt(i,o.matrix);bulbs[i*3]=lx;bulbs[i*3+1]=5.1;bulbs[i*3+2]=lz;});
  scene.add(pole);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(bulbs,3));
  scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffd59a,size:1.1})));}
// cars: real 3D cars with head and tail lights, driving the roads and over the bridges
// road height: on a bridge follow its curve, over water with no bridge the car is hidden
function roadY(alongX,r,pos){
  if(!alongX){const rb=RIVER_BRIDGES.find(x=>Math.abs(r-x)<4);if(Math.abs(pos+70)<RB_HALF)return rb!==undefined?curveY(pos+70,RB_HALF,RB_RISE):null;return 0;}
  const cb=CANAL_BRIDGES.find(z=>Math.abs(r-z)<4);if(Math.abs(pos-CANAL_X)<CB_HALF)return cb!==undefined?curveY(pos-CANAL_X,CB_HALF,CB_RISE):null;return 0;}
const cars=[];
for(let i=0;i<(low?50:120);i++){const r=roadXs[Math.random()*roadXs.length|0],alongX=Math.random()<.5,dir=Math.random()<.5?-1:1;
  if(!alongX&&Math.abs(r-CANAL_X)<9)continue;if(alongX&&Math.abs(r+70)<21)continue;
  cars.push({r:r+dir*1.3,alongX,dir,pos:(Math.random()-.5)*300,sp:6+Math.random()*7});}
const carBody=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,.6,3.8),new THREE.MeshStandardMaterial({color:0xffffff,metalness:.5,roughness:.35}),cars.length);
const carTop=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,.55,1.9),new THREE.MeshStandardMaterial({color:0x223344,metalness:.6,roughness:.2,emissive:0x0a1220}),cars.length);
const wheelGeo=new THREE.CylinderGeometry(.33,.33,1.8,10);wheelGeo.rotateZ(Math.PI/2);
const carWheels=new THREE.InstancedMesh(wheelGeo,new THREE.MeshStandardMaterial({color:0x111111}),cars.length*2);
{const cc=[0xd9472b,0xf4efe6,0x2f6fb3,0x222222,0xf2b632,0x8a8f99,0x1d6f5a,0x6b3fa0],c=new THREE.Color();cars.forEach((_,i)=>carBody.setColorAt(i,c.setHex(cc[Math.random()*cc.length|0])));}
[carBody,carTop,carWheels].forEach(m=>{m.frustumCulled=false;scene.add(m);});
const carPos=new Float32Array(cars.length*12),carCol=new Float32Array(cars.length*12);
cars.forEach((c,i)=>{carCol.set([1,.95,.8,1,.95,.8,1,.1,.08,1,.1,.08],i*12);});
const carGeo=new THREE.BufferGeometry();carGeo.setAttribute('position',new THREE.BufferAttribute(carPos,3));carGeo.setAttribute('color',new THREE.BufferAttribute(carCol,3));
const carLights=new THREE.Points(carGeo,new THREE.PointsMaterial({size:.55,vertexColors:true}));carLights.frustumCulled=false;scene.add(carLights);
const co=new THREE.Object3D(),po=new THREE.Object3D(),HIDE=new THREE.Matrix4().makeScale(0,0,0),lv=new THREE.Vector3();
function moveCars(dt){cars.forEach((c,i)=>{c.pos+=c.dir*c.sp*dt;if(c.pos>155)c.pos=-155;if(c.pos<-155)c.pos=155;
  const y=roadY(c.alongX,c.r,c.pos);
  if(y===null){carBody.setMatrixAt(i,HIDE);carTop.setMatrixAt(i,HIDE);carWheels.setMatrixAt(i*2,HIDE);carWheels.setMatrixAt(i*2+1,HIDE);carPos.fill(-50,i*12,i*12+12);return;}
  const yA=roadY(c.alongX,c.r,c.pos+c.dir*1.5)||0,yB=roadY(c.alongX,c.r,c.pos-c.dir*1.5)||0,pitch=Math.atan2(yA-yB,3);
  if(c.alongX){co.position.set(c.pos,y,c.r);co.rotation.set(0,c.dir>0?Math.PI/2:-Math.PI/2,0);}else{co.position.set(c.r,y,c.pos);co.rotation.set(0,c.dir>0?0:Math.PI,0);}
  co.rotateX(-pitch);
  co.updateMatrix();const m=co.matrix;
  const put=(mesh,idx,x,yy,z)=>{lv.set(x,yy,z);po.position.copy(lv.applyMatrix4(m));po.quaternion.copy(co.quaternion);po.updateMatrix();mesh.setMatrixAt(idx,po.matrix);};
  put(carBody,i,0,.55,0);put(carTop,i,0,1.1,-.2);put(carWheels,i*2,0,.33,1.2);put(carWheels,i*2+1,0,.33,-1.2);
  [[.6,.6,1.92],[-.6,.6,1.92],[.6,.6,-1.92],[-.6,.6,-1.92]].forEach(([x,yy,z],k)=>{lv.set(x,yy,z).applyMatrix4(m);carPos[i*12+k*3]=lv.x;carPos[i*12+k*3+1]=lv.y;carPos[i*12+k*3+2]=lv.z;});});
  [carBody,carTop,carWheels].forEach(mm=>mm.instanceMatrix.needsUpdate=true);carGeo.attributes.position.needsUpdate=true;}

// billboards: animated digital screens and printed posters, family friendly
const adDefs=[
 {t:'HAPPY NEW YEAR',s:'Welcome 2027 from City Mall',p:'SALE 30%',ic:'gift',a:'#ffc94a',b:'#3a0f5c'},
 {t:'FIREWORK SHOW',s:'River Park, family tickets',p:'$5',ic:'ticket',a:'#ff5fa2',b:'#10224a'},
 {t:'HOT COCOA',s:'Large cup with marshmallows',p:'$1.50',ic:'cup',a:'#ffb070',b:'#3b1d12'},
 {t:'ICED COFFEE',s:'Fresh brew, open till 2 AM',p:'$2.25',ic:'cup',a:'#ffe3b0',b:'#24160f'},
 {t:'RIVERBOAT CRUISE',s:'Lantern cruise, 1 hour',p:'$8',ic:'boat',a:'#7fd8ff',b:'#0b2140'},
 {t:'BEEF NOODLE SOUP',s:'Hot bowl, ready in 5 minutes',p:'$3.50',ic:'bowl',a:'#ff6b3d',b:'#2a0d0d'},
 {t:'SKY TRAIN',s:'Day pass, Jan 1',p:'$1',ic:'train',a:'#ffffff',b:'#123a5a'},
 {t:'ICE CREAM',s:'Firework Swirl, 2 scoops',p:'$2',ic:'cone',a:'#ffd1e8',b:'#3a1430'},
 {t:'NEW PHONE X27',s:'New Year deal, this week only',p:'$499',ic:'phone',a:'#b48cff',b:'#120d2a'},
 {t:'FRESH COCONUT',s:'Cold, straight from Kampot',p:'$1',ic:'coco',a:'#7dffb2',b:'#0f3324'},
 {art:'angkor',t:'ANGKOR WAT',s:'Cambodian heritage, built in the 12th century',a:'#ffc94a',b:'#2a1636'},
 {art:'preah',t:'PREAH VIHEAR TEMPLE',s:'Cambodian heritage on the Dangrek cliffs',a:'#ffd27a',b:'#3a2a1a'},
 {art:'party',t:'CELEBRATE TOGETHER',s:'Happy New Year 2027 from our city',a:'#ff5fa2',b:'#120820'},
 {art:'angkor',t:'VISIT CAMBODIA',s:'Kingdom of Wonder',a:'#7dffb2',b:'#2a1636'},
 {art:'pyramid',t:'PYRAMIDS OF GIZA',s:'World history: about 4,500 years old',a:'#ffb85a',b:'#c28a3a'},
 {art:'moon',t:'FIRST STEPS ON THE MOON',s:'World history: July 20, 1969',a:'#7fd8ff',b:'#05060f'},
 {art:'wall',t:'GREAT WALL OF CHINA',s:'World history: over 2,000 years',a:'#ffe14a',b:'#5a7a4a'},
 {art:'party',t:'FAMILIES TOGETHER',s:'Wishing everyone a bright new year',a:'#ffc94a',b:'#120820'}];
const AW=512,AH=256;
// picture scenes for screens and posters: Cambodian heritage, people celebrating, world history
function sky(x,top,bot){const g=x.createLinearGradient(0,0,0,AH);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,AW,AH);}
function artTower(x,cx,base,w,h,col){x.fillStyle=col;x.beginPath();x.moveTo(cx-w/2,base);
  for(let k=0;k<=5;k++){const yy=base-h*k/5,ww=w/2*(1-k/6.5);x.lineTo(cx-ww,yy);x.lineTo(cx-ww*.86,yy-h/12);}
  x.lineTo(cx,base-h-h*.18);
  for(let k=5;k>=0;k--){const yy=base-h*k/5,ww=w/2*(1-k/6.5);x.lineTo(cx+ww*.86,yy-h/12);x.lineTo(cx+ww,yy);}
  x.closePath();x.fill();}
function person(x,px,py,s,arms){x.beginPath();x.arc(px,py-s*1.9,s*.32,0,7);x.fill();x.fillRect(px-s*.3,py-s*1.6,s*.6,s*.9);x.fillRect(px-s*.28,py-s*.7,s*.2,s*.7);x.fillRect(px+s*.08,py-s*.7,s*.2,s*.7);
  x.save();x.translate(px,py-s*1.5);x.lineWidth=s*.18;x.strokeStyle=x.fillStyle;x.beginPath();x.moveTo(-s*.25,0);x.lineTo(-s*.6,-s*.6*arms);x.moveTo(s*.25,0);x.lineTo(s*.6,-s*.6*arms);x.stroke();x.restore();}
function drawArt(x,d,t){
  if(d.art==='angkor'){sky(x,'#ff9a5a','#5a2a6a');x.fillStyle='#ffd27a';x.beginPath();x.arc(400,90,26,0,7);x.fill();
    const c='#2a1636';artTower(x,256,170,58,95,c);artTower(x,186,172,44,66,c);artTower(x,326,172,44,66,c);artTower(x,130,176,34,46,c);artTower(x,382,176,34,46,c);
    x.fillStyle=c;x.fillRect(60,168,392,14);x.fillStyle='rgba(255,170,110,.35)';x.fillRect(0,182,AW,AH-182);
    x.save();x.globalAlpha=.25;x.scale(1,-1);x.translate(0,-364);artTower(x,256,170,58,95,c);artTower(x,186,172,44,66,c);artTower(x,326,172,44,66,c);x.restore();}
  else if(d.art==='preah'){sky(x,'#7fb6ff','#ffd9a8');x.fillStyle='#4a5a3a';x.beginPath();x.moveTo(0,AH);x.lineTo(0,150);x.lineTo(200,120);x.lineTo(380,105);x.lineTo(470,120);x.lineTo(AW,200);x.lineTo(AW,AH);x.fill();
    x.fillStyle='#8a6a4a';for(let k=0;k<5;k++){const gx=150+k*55,gy=122-k*4;x.fillRect(gx,gy-22,34,22);x.beginPath();x.moveTo(gx-4,gy-22);x.lineTo(gx+17,gy-40);x.lineTo(gx+38,gy-22);x.fill();}
    x.fillStyle='#6a4a32';x.fillRect(140,120,280,6);}
  else if(d.art==='party'){sky(x,'#0b1440','#2a1050');
    for(let i=0;i<4;i++){const fx=80+i*120,fy=60+(i%2)*20,r=24+10*Math.sin(t*2+i);x.strokeStyle=['#ffc94a','#ff5fa2','#7fd8ff','#7dffb2'][i];x.lineWidth=2;
      for(let k=0;k<12;k++){const a=k/12*Math.PI*2;x.beginPath();x.moveTo(fx+Math.cos(a)*r*.3,fy+Math.sin(a)*r*.3);x.lineTo(fx+Math.cos(a)*r,fy+Math.sin(a)*r);x.stroke();}}
    x.fillStyle='#120820';for(let i=0;i<14;i++)person(x,20+i*36,AH-4,16+(i%3)*3,1+Math.sin(t*4+i)*.5);}
  else if(d.art==='pyramid'){sky(x,'#ffb85a','#ffe3a0');x.fillStyle='#fff3c0';x.beginPath();x.arc(420,70,30,0,7);x.fill();
    [[150,190,120],[300,190,150],[420,190,80]].forEach(([cx,b,h])=>{x.fillStyle='#c28a3a';x.beginPath();x.moveTo(cx-h,b);x.lineTo(cx,b-h);x.lineTo(cx+h,b);x.fill();x.fillStyle='#a06e2a';x.beginPath();x.moveTo(cx,b-h);x.lineTo(cx+h,b);x.lineTo(cx+h*.25,b);x.fill();});
    x.fillStyle='#d9a850';x.fillRect(0,190,AW,AH-190);}
  else if(d.art==='moon'){sky(x,'#05060f','#14182e');for(let i=0;i<40;i++){x.fillStyle='#fff';x.fillRect((i*131)%AW,(i*71)%150,2,2);}
    x.fillStyle='#3a7bd5';x.beginPath();x.arc(420,60,26,0,7);x.fill();x.fillStyle='#4caf50';x.beginPath();x.arc(412,55,10,0,7);x.fill();
    x.fillStyle='#9a9aa2';x.beginPath();x.ellipse(256,230,300,70,0,0,7);x.fill();x.fillStyle='#eee';person(x,200,190,22,.3);
    x.fillStyle='#ccc';x.fillRect(250,120,3,70);x.fillStyle='#d9472b';x.fillRect(253,120,34,20);}
  else if(d.art==='wall'){sky(x,'#9fd0ff','#e8f4ff');x.fillStyle='#5a7a4a';x.beginPath();x.moveTo(0,AH);x.lineTo(0,140);x.lineTo(90,90);x.lineTo(190,150);x.lineTo(300,80);x.lineTo(410,140);x.lineTo(AW,100);x.lineTo(AW,AH);x.fill();
    x.strokeStyle='#b99a6a';x.lineWidth=10;x.beginPath();x.moveTo(0,150);x.lineTo(90,100);x.lineTo(190,160);x.lineTo(300,90);x.lineTo(410,150);x.lineTo(AW,110);x.stroke();
    x.fillStyle='#a8875a';[[90,100],[300,90],[AW-20,112]].forEach(([wx,wy])=>x.fillRect(wx-9,wy-24,18,24));}
  // caption band
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,AH-58,AW,58);x.textAlign='left';x.fillStyle=d.a;x.font='900 30px "Big Shoulders Display",Impact,sans-serif';x.fillText(d.t,16,AH-26);
  x.fillStyle='#fff';x.font='600 17px "DM Sans",sans-serif';x.fillText(d.s,16,AH-7);
}
function drawAd(x,d,k,t,digital){
  if(d.art){drawArt(x,d,t);if(digital){for(let i=0;i<10;i++){x.fillStyle=`rgba(255,255,255,${.25+.25*Math.sin(t*5+i)})`;x.beginPath();x.arc((i*97+t*40)%AW,(i*37)%(AH-70),2,0,7);x.fill();}}x.strokeStyle=digital?'#000':'#e8e2d0';x.lineWidth=digital?6:10;x.strokeRect(0,0,AW,AH);return;}
  // background with soft studio light
  x.fillStyle=d.b;x.fillRect(0,0,AW,AH);
  const sp=x.createRadialGradient(130,AH*.45,10,130,AH*.45,190);sp.addColorStop(0,d.a+'66');sp.addColorStop(1,d.a+'00');x.fillStyle=sp;x.fillRect(0,0,AW,AH);
  if(digital){for(let i=0;i<14;i++){const px=(i*97+t*50*(1+i%3))%AW,py=(i*53+Math.sin(t*2+i)*30+AH)%AH;x.fillStyle=`rgba(255,255,255,${.2+.2*Math.sin(t*5+i)})`;x.beginPath();x.arc(px,py,1.5+i%2,0,7);x.fill();}}
  // the product
  x.save();x.translate(130,AH*.52);const bob=digital?Math.sin(t*2)*4:0;x.translate(0,bob);drawProduct(x,d.ic,t);x.restore();
  // text block on the right
  x.textAlign='left';x.fillStyle=d.a;x.font='900 46px "Big Shoulders Display",Impact,sans-serif';
  x.save();x.translate(250,78);let w=x.measureText(d.t).width;if(w>AW-266)x.scale((AW-266)/w,1);x.fillText(d.t,0,0);x.restore();
  x.fillStyle='#fff';x.font='500 19px "DM Sans",sans-serif';wrap(x,d.s,250,108,AW-266,22);
  // price tag
  const pulse=digital?1+Math.sin(t*3)*.05:1;x.save();x.translate(330,192);x.scale(pulse,pulse);
  x.fillStyle=d.a;rr(x,-80,-30,160,60,12);x.fill();x.fillStyle=d.b;x.textAlign='center';x.font='900 40px "Big Shoulders Display",Impact,sans-serif';x.fillText(d.p,0,14);x.restore();
  if(digital){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,AH-24,AW,24);x.fillStyle=d.a;x.font='700 15px "DM Sans",sans-serif';x.textAlign='left';
    const msg='  HAPPY NEW YEAR 2027  •  OPEN LATE TONIGHT  •  ';const mw=x.measureText(msg).width,off=-(t*70%mw);for(let o=off;o<AW;o+=mw)x.fillText(msg,o,AH-7);}
  // screen glass: faint highlight like a real panel
  const gl=x.createLinearGradient(0,0,AW,AH);gl.addColorStop(0,'rgba(255,255,255,.10)');gl.addColorStop(.35,'rgba(255,255,255,0)');x.fillStyle=gl;x.fillRect(0,0,AW,AH);
  x.strokeStyle=digital?'#000':'#e8e2d0';x.lineWidth=digital?6:10;x.strokeRect(0,0,AW,AH);
}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function wrap(x,txt,a,b,mw,lh){let line='';txt.split(' ').forEach(wd=>{const tl=line?line+' '+wd:wd;if(x.measureText(tl).width>mw&&line){x.fillText(line,a,b);b+=lh;line=wd;}else line=tl;});x.fillText(line,a,b);}
function shade(x,c1,c2,a,b,r){const g=x.createRadialGradient(a-r*.35,b-r*.35,r*.1,a,b,r);g.addColorStop(0,c1);g.addColorStop(1,c2);return g;}
function drawProduct(x,ic,t){
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,78,70,12,0,0,7);x.fill();
  if(ic==='cup'){x.fillStyle=shade(x,'#fff','#c9c2b8',0,0,90);x.beginPath();x.moveTo(-50,-50);x.lineTo(50,-50);x.lineTo(38,72);x.lineTo(-38,72);x.closePath();x.fill();
    x.fillStyle='#8a4a22';x.fillRect(-48,-20,96,26);x.fillStyle='#fff';x.font='700 14px "DM Sans",sans-serif';x.textAlign='center';x.fillText('HOT',0,-2);
    x.fillStyle='#e8e2d8';rr(x,-56,-66,112,18,6);x.fill();
    x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=3;for(let k=-1;k<=1;k++){x.beginPath();x.moveTo(k*18,-74);x.bezierCurveTo(k*18+10,-90,k*18-10,-100,k*18+4,-118+Math.sin(t*3+k)*4);x.stroke();}}
  else if(ic==='bowl'){x.fillStyle=shade(x,'#ff8a5a','#a8321a',0,30,90);x.beginPath();x.arc(0,10,72,0,Math.PI);x.closePath();x.fill();
    x.fillStyle='#f3d28a';x.beginPath();x.ellipse(0,10,72,16,0,0,7);x.fill();x.strokeStyle='#e8b85a';x.lineWidth=3;for(let k=0;k<6;k++){x.beginPath();x.arc(-30+k*12,10,10,0,Math.PI);x.stroke();}
    x.fillStyle='#6a8a3a';x.beginPath();x.arc(20,4,7,0,7);x.arc(-24,6,6,0,7);x.fill();x.strokeStyle='#5a3a22';x.lineWidth=5;x.beginPath();x.moveTo(30,-60);x.lineTo(-10,8);x.moveTo(46,-56);x.lineTo(2,8);x.stroke();}
  else if(ic==='cone'){x.fillStyle='#d9a050';x.beginPath();x.moveTo(-34,-6);x.lineTo(34,-6);x.lineTo(0,80);x.closePath();x.fill();
    x.strokeStyle='#b07a32';x.lineWidth=2;for(let k=-3;k<=3;k++){x.beginPath();x.moveTo(k*10-20,-6);x.lineTo(k*10+20,70);x.stroke();}
    x.fillStyle=shade(x,'#ffe0f0','#ff7ab8',0,-30,40);x.beginPath();x.arc(0,-24,34,0,7);x.fill();x.fillStyle=shade(x,'#fff6d0','#ffc94a',0,-70,34);x.beginPath();x.arc(0,-66,28,0,7);x.fill();
    ['#ff5fa2','#7fd8ff','#7dffb2'].forEach((c,k)=>{x.fillStyle=c;x.fillRect(-18+k*14,-72+k*8,6,3);});}
  else if(ic==='ticket'){x.save();x.rotate(-.18);x.fillStyle=shade(x,'#ffe7a0','#f2b632',0,0,90);rr(x,-80,-40,160,80,10);x.fill();
    x.fillStyle='#3a0f5c';x.font='900 26px "Big Shoulders Display",Impact,sans-serif';x.textAlign='center';x.fillText('ADMIT ONE',0,-4);x.font='700 14px "DM Sans",sans-serif';x.fillText('DEC 31 · 11 PM',0,20);
    x.setLineDash([4,4]);x.strokeStyle='#3a0f5c';x.beginPath();x.moveTo(48,-40);x.lineTo(48,40);x.stroke();x.setLineDash([]);x.restore();}
  else if(ic==='boat'){x.fillStyle='#1f4f7a';x.fillRect(-90,40,180,30);x.fillStyle='#f4efe6';x.beginPath();x.moveTo(-80,40);x.lineTo(90,40);x.lineTo(70,10);x.lineTo(-70,10);x.closePath();x.fill();
    x.fillStyle='#ffe8c0';x.fillRect(-50,-20,90,30);x.fillStyle='#3a2a22';x.fillRect(-56,-26,102,8);
    for(let k=0;k<9;k++){x.fillStyle=['#ffd34d','#ff5fa2','#7fd8ff'][k%3];x.beginPath();x.arc(-80+k*20,6-Math.sin(k/8*Math.PI)*16,4,0,7);x.fill();}}
  else if(ic==='train'){x.fillStyle=shade(x,'#ffffff','#9aa8b8',0,0,110);rr(x,-90,-40,180,90,24);x.fill();x.fillStyle='#123a5a';for(let k=0;k<3;k++)rr(x,-74+k*52,-26,44,34,6),x.fill();
    x.fillStyle='#2f6fb3';x.fillRect(-90,20,180,10);x.fillStyle='#ffd34d';x.beginPath();x.arc(-70,38,6,0,7);x.arc(70,38,6,0,7);x.fill();x.fillStyle='#333';x.fillRect(-100,58,200,6);}
  else if(ic==='phone'){x.fillStyle='#0d0d12';rr(x,-42,-82,84,164,14);x.fill();const g=x.createLinearGradient(-36,-74,36,74);g.addColorStop(0,'#ff5fa2');g.addColorStop(.5,'#6b3fa0');g.addColorStop(1,'#2f6fb3');x.fillStyle=g;rr(x,-36,-74,72,148,10);x.fill();
    x.fillStyle='#fff';x.font='900 30px "Big Shoulders Display",Impact,sans-serif';x.textAlign='center';x.fillText('2027',0,6);x.fillStyle='#0d0d12';rr(x,-12,-70,24,6,3);x.fill();}
  else if(ic==='coco'){x.fillStyle=shade(x,'#9adf6a','#3f7a2a',0,10,80);x.beginPath();x.arc(0,16,62,0,7);x.fill();x.fillStyle='#f4f0e0';x.beginPath();x.ellipse(0,-38,30,10,0,0,7);x.fill();
    x.strokeStyle='#ff5fa2';x.lineWidth=6;x.beginPath();x.moveTo(6,-38);x.lineTo(30,-110);x.lineTo(46,-112);x.stroke();}
  else{x.fillStyle=shade(x,'#ff7ab8','#a8204a',0,0,90);rr(x,-60,-40,120,110,8);x.fill();x.fillStyle='#ffc94a';x.fillRect(-8,-40,16,110);x.fillRect(-60,6,120,16);
    x.strokeStyle='#ffc94a';x.lineWidth=8;x.beginPath();x.ellipse(-20,-52,22,14,-.4,0,7);x.ellipse(20,-52,22,14,.4,0,7);x.stroke();}
}
const digi=[],posterTex=[];
for(let k=0;k<6;k++){const c=document.createElement('canvas');c.width=AW;c.height=AH;const tex=new THREE.CanvasTexture(c);digi.push({x:c.getContext('2d'),tex,k,off:k*2.3});}
adDefs.forEach((d,k)=>{const c=document.createElement('canvas');c.width=AW;c.height=AH;drawAd(c.getContext('2d'),d,k,0,false);posterTex.push(new THREE.CanvasTexture(c));});
const digiMats=digi.map(o=>new THREE.MeshBasicMaterial({map:o.tex}));
const posterMats=posterTex.map(t=>new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.75,roughness:.8}));
const adMat=digital=>digital?digiMats[Math.random()*digiMats.length|0]:posterMats[Math.random()*posterMats.length|0];
const frameMat=new THREE.MeshStandardMaterial({color:0x22252e,metalness:.6,roughness:.4});
const AD_CENTER=new THREE.Vector3(0,0,-10);
const bezelMat=new THREE.MeshStandardMaterial({color:0x0b0c10,metalness:.3,roughness:.35});
const rimMat=new THREE.MeshStandardMaterial({color:0x9aa0aa,metalness:.9,roughness:.25});
const glowMat=new THREE.MeshBasicMaterial({color:0x99ccff,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false});
function adBoard(w,h,digital,pos,look,wall){const g=new THREE.Group();
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),adMat(digital));face.position.z=.27;g.add(face);
  // cabinet with a thin bezel, like a real LED panel or a lightbox
  const cab=new THREE.Mesh(new THREE.BoxGeometry(w+.5,h+.5,.5),digital?bezelMat:frameMat);g.add(cab);
  for(const [sx,sy,ww,hh] of [[0,h/2+.27,w+.6,.06],[0,-h/2-.27,w+.6,.06],[w/2+.27,0,.06,h+.6],[-w/2-.27,0,.06,h+.6]]){const r=new THREE.Mesh(new THREE.BoxGeometry(ww,hh,.55),rimMat);r.position.set(sx,sy,0);g.add(r);}
  if(digital){const gl=new THREE.Mesh(new THREE.PlaneGeometry(w*1.25,h*1.35),glowMat);gl.position.z=.2;g.add(gl);}
  else{// lamps on arms that light the poster from above
    for(let k=-1;k<=1;k+=2){const arm=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.9),rimMat);arm.position.set(k*w*.3,h/2+.35,.6);g.add(arm);
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.25),new THREE.MeshBasicMaterial({color:0xfff2c8}));lamp.position.set(k*w*.3,h/2+.32,1.05);g.add(lamp);}}
  if(wall){// steel brackets that hold the panel off the wall
    for(const bx of[-w*.35,w*.35])for(const by of[-h*.3,h*.3]){const br=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.8),rimMat);br.position.set(bx,by,-.6);g.add(br);}
    const ca=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,h*.8,4),bezelMat);ca.position.set(w/2-.2,-h*.7,-.35);g.add(ca);}
  g.position.copy(pos);g.lookAt(look);scene.add(g);return g;}
const adLights=[];
// pick the building face that looks most toward the plaza, so a sign sits flat on the wall
function wallFace(b,toC){const want=Math.atan2(toC.x,toC.z);let best=null;
  if(!b.round){[[0,b.d/2,b.w],[Math.PI/2,b.w/2,b.d],[Math.PI,b.d/2,b.w],[-Math.PI/2,b.w/2,b.d]].forEach(([a,dist,width])=>{const ang=a+b.ry,sc=Math.cos(ang-want);if(!best||sc>best.sc)best={sc,ang,dist,width};});}
  else if(b.n>=20){best={sc:1,ang:want,dist:b.w*.55,width:b.w*.55};}
  else{const r=b.w*.55,n=b.n;for(let k=0;k<n;k++){const ang=(k+.5)*2*Math.PI/n+b.ry,sc=Math.cos(ang-want);if(!best||sc>best.sc)best={sc,ang,dist:r*Math.cos(Math.PI/n),width:2*r*Math.sin(Math.PI/n)};}}
  return best;}
bldgs.forEach(b=>{
  if(b.h<20)return;const r=Math.random();const toC=AD_CENTER.clone().sub(new THREE.Vector3(b.x,0,b.z)).setY(0).normalize();
  if(r<.2){// sign fixed flat on the wall that faces the plaza
    const f=wallFace(b,toC);if(f.width<5)return;
    const digital=Math.random()<.45,w=Math.min(f.width*.8,9),h=w*.5;
    const nrm=new THREE.Vector3(Math.sin(f.ang),0,Math.cos(f.ang));
    const y=Math.min(b.h-h/2-2,Math.max(7,b.h*(.5+Math.random()*.2)));
    const pos=new THREE.Vector3(b.x+nrm.x*(f.dist+1.05),y,b.z+nrm.z*(f.dist+1.05));adBoard(w,h,digital,pos,pos.clone().add(nrm),true);
  }else if(r<.27){// a few rooftop billboards on two legs
    const digital=Math.random()<.5,w=Math.min(10,Math.max(6,b.w)),h=w*.5,y=b.h+h/2+2;
    const pos=new THREE.Vector3(b.x,y,b.z);adBoard(w,h,digital,pos,pos.clone().add(toC));
    const back=pos.clone().addScaledVector(toC,-.62);adBoard(w,h,Math.random()<.5,back,back.clone().sub(toC));
    for(const s of[-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,2.4,6),frameMat);const side=new THREE.Vector3(-toC.z,0,toC.x).multiplyScalar(s*w*.35);
      leg.position.set(b.x+side.x,b.h+1.2,b.z+side.z);scene.add(leg);}
    if(!digital)for(let k=0;k<4;k++){const side=new THREE.Vector3(-toC.z,0,toC.x).multiplyScalar((k/3-.5)*w*.8);adLights.push(b.x+side.x+toC.x*.8,y+h/2+.4,b.z+side.z+toC.z*.8);}
  }});
// freestanding street billboards, printed on both sides
lampSpots.forEach(([lx,lz],i)=>{if(i%11!==4)return;const along=Math.random()<.5,pos=new THREE.Vector3(lx+(along?3:0),7,lz+(along?0:3));
  const dir=along?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0);
  adBoard(6,3,false,pos,pos.clone().add(dir));adBoard(6,3,Math.random()<.4,pos.clone().addScaledVector(dir,-.62),pos.clone().sub(dir));
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,5.5,8),frameMat);pole.position.set(pos.x,2.75,pos.z).addScaledVector(dir,-.22);scene.add(pole);});
if(adLights.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(adLights),3));
  scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xfff2c8,size:.8})));}
// "2027" flag banners on poles around the plaza, swaying
const flags=[];
{const cols=[['#ffc94a','#3a0f5c'],['#ff5fa2','#10224a'],['#7fd8ff','#0b2140'],['#7dffb2','#0f3324']];
  const fm=cols.map(([a,b])=>{const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.fillStyle=b;x.fillRect(0,0,128,256);
    x.fillStyle=a;x.fillRect(0,0,128,14);x.fillRect(0,242,128,14);x.textAlign='center';x.font='900 46px "Big Shoulders Display",Impact,sans-serif';x.fillText('20',64,110);x.fillText('27',64,160);
    x.font='600 16px "DM Sans",sans-serif';x.fillStyle='#fff';x.fillText('HAPPY',64,205);x.fillText('NEW YEAR',64,225);
    const t=new THREE.CanvasTexture(c);return new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.5,side:THREE.DoubleSide});});
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2+.1,x=Math.cos(a)*35.5,z=Math.sin(a)*35.5;
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,9,6),frameMat);pole.position.set(x,4.5,z);scene.add(pole);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.4,2.8),fm[i%fm.length]);f.geometry.translate(.75,0,0);f.position.set(x,7.2,z);
    f.rotation.y=Math.atan2(x,z)+Math.PI/2;scene.add(f);flags.push({f,base:f.rotation.y,ph:i});}}
let adT=0;
function updateAds(t,dt){flags.forEach(o=>o.f.rotation.y=o.base+Math.sin(t*1.6+o.ph)*.25);
  adT-=dt;if(adT>0)return;adT=.12;
  digi.forEach(o=>{const n=adDefs.length,idx=(Math.floor((t+o.off)/6)+o.k*3)%n;drawAd(o.x,adDefs[idx],idx,t+o.off,true);o.tex.needsUpdate=true;});}

// landmark tower with clock face
const towerMat=new THREE.MeshStandardMaterial({color:0x2a2350,emissive:0x3a1d66,emissiveIntensity:.6,roughness:.5});
const tower=new THREE.Mesh(new THREE.CylinderGeometry(2.2,4,90,8),towerMat);tower.position.set(0,45,-30);scene.add(tower);
const spire=new THREE.Mesh(new THREE.ConeGeometry(2.2,18,8),new THREE.MeshStandardMaterial({color:0xffc94a,emissive:0xffa020,emissiveIntensity:.8}));spire.position.set(0,99,-30);scene.add(spire);
const ballMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffd27a,emissiveIntensity:1.2,metalness:.5,roughness:.2});
const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(3.2,1),ballMat);ball.position.set(0,108,-30);scene.add(ball);
tops.push(new THREE.Vector3(0,90,-30));
// big screen on tower
const scr=document.createElement('canvas');scr.width=512;scr.height=256;const sx=scr.getContext('2d');
const scrTex=new THREE.CanvasTexture(scr);
const screen=new THREE.Mesh(new THREE.PlaneGeometry(24,12),new THREE.MeshBasicMaterial({map:scrTex}));
screen.position.set(0,40,-25.6);scene.add(screen);
function drawScreen(txt,sub){sx.fillStyle='#120a2e';sx.fillRect(0,0,512,256);sx.strokeStyle='#ffc94a';sx.lineWidth=8;sx.strokeRect(4,4,504,248);
sx.fillStyle='#ffc94a';sx.textAlign='center';sx.font='900 110px "Big Shoulders Display",sans-serif';sx.fillText(txt,256,150);
sx.fillStyle='#ffffff';sx.font='600 30px "DM Sans",sans-serif';sx.fillText(sub,256,210);scrTex.needsUpdate=true;}

// string lights around plaza
{const n=120,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);
for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=33;p[i*3]=Math.cos(a)*r;p[i*3+1]=4+Math.sin(i*.5)*.6;p[i*3+2]=Math.sin(a)*r;const col=new THREE.Color().setHSL(i%3/3,1,.6);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b;}
g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
scene.add(new THREE.Points(g,new THREE.PointsMaterial({size:.9,vertexColors:true})));}

// crowd (instanced) + handheld lights
const spots=[];
const plazaN=low?350:700,bankN=low?150:300;
for(let i=0;i<plazaN;i++){let x,z;do{const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*31;x=Math.cos(a)*r;z=Math.sin(a)*r;}while(Math.hypot(x,z+30)<7);spots.push([x,z]);}
for(let i=0;i<bankN;i++){const side=Math.random()<.5?-1:1;spots.push([(Math.random()-.5)*260,-70+side*(17.8+Math.random()*1.8)]);}
for(let i=0;i<(low?150:300);i++){const side=Math.random()<.5?-1:1;let z;do{z=-140+Math.random()*260;}while(Math.abs(z+70)<19);spots.push([CANAL_X+side*(9.5+Math.random()*3),z]);}
const onWater=(x,z)=>Math.abs(z+70)<19||Math.abs(x-CANAL_X)<10;
for(let i=0;i<(low?150:300);i++){const side=Math.random()<.5?-1:1,along=34+Math.random()*100,dir=Math.random()<.5?-1:1;
  const sp=Math.random()<.5?[dir*along,side*(1+Math.random()*2.5)]:[side*(1+Math.random()*2.5),dir*along];if(onWater(sp[0],sp[1])){i--;continue;}spots.push(sp);}
for(let i=0;i<(low?60:160);i++)spots.push([(Math.random()-.5)*8,-37-Math.random()*13]);
for(let i=0;i<(low?60:160);i++){const x=RIVER_BRIDGES[i%4];spots.push([x+(Math.random()<.5?-1:1)*(2.6+Math.random()*.6),-70+(Math.random()-.5)*40,1]);}
const N=spots.length;
// people: man with cap and sparkler, woman with long hair and glow stick, child in a party hat
const TOWER=new THREE.Vector3(0,0,-30);
const legGeo=new THREE.BoxGeometry(.17,.8,.17);legGeo.translate(0,-.4,0);
const torsoGeo=new THREE.CylinderGeometry(.24,.3,.75,8);
const headGeo=new THREE.SphereGeometry(.19,10,8);
const armGeo=new THREE.BoxGeometry(.12,.62,.12);armGeo.translate(0,-.31,0);
const capGeo=new THREE.CylinderGeometry(.2,.21,.12,10);
const hairGeo=new THREE.BoxGeometry(.4,.55,.18);
const hatGeo=new THREE.ConeGeometry(.15,.38,10);
const lamb=c=>new THREE.MeshLambertMaterial({color:0xffffff});
const types=[],counts=[0,0,0];
for(let i=0;i<N;i++){const r=Math.random();const ty=r<.4?0:r<.8?1:2;types.push(ty);counts[ty]++;}
const im=(g,n)=>{const m=new THREE.InstancedMesh(g,lamb(),Math.max(1,n));m.count=n;m.frustumCulled=false;scene.add(m);return m;};
const legs=im(legGeo,N*2),torsos=im(torsoGeo,N),heads=im(headGeo,N),arms=im(armGeo,N*2);
const caps=im(capGeo,counts[0]),hairs=im(hairGeo,counts[1]),hats=im(hatGeo,counts[2]);
const rig=new THREE.Object3D();
const P={legL:new THREE.Object3D(),legR:new THREE.Object3D(),torso:new THREE.Object3D(),head:new THREE.Object3D(),armL:new THREE.Object3D(),armR:new THREE.Object3D(),top:new THREE.Object3D()};
P.legL.position.set(-.1,.8,0);P.legR.position.set(.1,.8,0);P.torso.position.set(0,1.17,0);P.head.position.set(0,1.75,0);
P.armL.position.set(-.33,1.5,0);P.armR.position.set(.33,1.5,0);
Object.values(P).forEach(o=>rig.add(o));
const skin=[0xf1c9a5,0xe2a77f,0xc68a63,0xa77455,0x7a5038];
const shirts=[0xd9472b,0x6b3fa0,0xf2b632,0x2f6fb3,0x1d6f5a,0xe85d9a,0x2ec4b6,0xf28c28,0xffffff];
const pants=[0x2f3b66,0x222222,0x3a1f3d,0x4a4a55,0x2f6fb3,0x5a4632];
const pick=a=>a[Math.random()*a.length|0];
const people=[];const ti=[0,0,0];const col=new THREE.Color();
const lightPos=new Float32Array(N*3),lightCol=new Float32Array(N*3);
const glow=[0xffd34d,0xff5fa2,0x7fd8ff];
for(let i=0;i<N;i++){
  const [x,z,onBridge]=spots[i],ty=types[i];
  const p={x,z,ty,k:ti[ty]++,yaw:Math.atan2(TOWER.x-x,TOWER.z-z)+(Math.random()-.5)*.6,
    s:(ty===2?.62:.95)+Math.random()*.12,ph:Math.random()*6.28,sp:1.5+Math.random()*2,
    act:ty===2?(Math.random()<.7?'jump':'clap'):(Math.random()<.75?'wave':Math.random()<.5?'clap':'dance'),
    base:onBridge?curveY(z+70,RB_HALF,RB_RISE)+.3:0};
  people.push(p);
  const shirt=pick(shirts),pant=pick(pants);
  torsos.setColorAt(i,col.setHex(shirt));arms.setColorAt(i*2,col);arms.setColorAt(i*2+1,col);
  legs.setColorAt(i*2,col.setHex(pant));legs.setColorAt(i*2+1,col);
  heads.setColorAt(i,col.setHex(pick(skin)));
  if(ty===0)caps.setColorAt(p.k,col.setHex(pick([0x1d6f5a,0xd9472b,0x222222,0x2f6fb3])));
  if(ty===1)hairs.setColorAt(p.k,col.setHex(pick([0x2b1a14,0x5a3a22,0x111111,0x8a5a2b])));
  if(ty===2)hats.setColorAt(p.k,col.setHex(pick([0x2ec4b6,0xff5fa2,0xffd34d,0xb48cff])));
  col.setHex(ty===0?glow[0]:ty===1?pick(glow.slice(1)):pick(glow));lightCol[i*3]=col.r;lightCol[i*3+1]=col.g;lightCol[i*3+2]=col.b;
}
[legs,torsos,heads,arms,caps,hairs,hats].forEach(m=>{if(m.instanceColor)m.instanceColor.needsUpdate=true;});
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lightPos,3));lg.setAttribute('color',new THREE.BufferAttribute(lightCol,3));
const handLights=new THREE.Points(lg,new THREE.PointsMaterial({size:.6,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
scene.add(handLights);
const hand=new THREE.Vector3();
function posePerson(i,p,t,near){
  const w=t*p.sp*2+p.ph,act=near&&p.act!=='clap'?'jump':p.act;
  let hop=0,aL=.15,aR=-.15,fx=0,sway=0;
  if(act==='wave'){aR=2.5+Math.sin(w)*.45;aL=-.2-Math.sin(w*.5)*.15;hop=Math.max(0,Math.sin(w*.5))*.08;}
  else if(act==='jump'){hop=Math.max(0,Math.sin(w))*.45;aR=2.7+Math.sin(w)*.2;aL=-aR;}
  else if(act==='clap'){const c=Math.abs(Math.sin(w*1.5));aR=.35+c*.25;aL=-aR;fx=-1.2;}
  else{sway=Math.sin(w*.6)*.25;aR=1.6+Math.sin(w)*.6;aL=-1.6-Math.sin(w+1)*.6;hop=Math.max(0,Math.sin(w*1.2))*.12;}
  rig.position.set(p.x,p.base+hop,p.z);rig.rotation.set(0,p.yaw,sway*.3);rig.scale.setScalar(p.s);
  P.armR.rotation.set(fx,0,aR);P.armL.rotation.set(fx,0,aL);
  P.legL.rotation.set(act==='dance'?Math.sin(w)*.3:0,0,0);P.legR.rotation.set(act==='dance'?-Math.sin(w)*.3:0,0,0);
  P.head.rotation.set(-.25,0,0);
  rig.updateMatrixWorld(true);
  legs.setMatrixAt(i*2,P.legL.matrixWorld);legs.setMatrixAt(i*2+1,P.legR.matrixWorld);
  torsos.setMatrixAt(i,P.torso.matrixWorld);heads.setMatrixAt(i,P.head.matrixWorld);
  arms.setMatrixAt(i*2,P.armL.matrixWorld);arms.setMatrixAt(i*2+1,P.armR.matrixWorld);
  if(p.ty===0){P.top.position.set(0,1.9,0);P.top.rotation.set(0,0,0);P.top.updateMatrixWorld(true);caps.setMatrixAt(p.k,P.top.matrixWorld);}
  else if(p.ty===1){P.top.position.set(0,1.62,-.09);P.top.rotation.set(0,0,0);P.top.updateMatrixWorld(true);hairs.setMatrixAt(p.k,P.top.matrixWorld);}
  else{P.top.position.set(0,2.05,0);P.top.rotation.set(0,0,0);P.top.updateMatrixWorld(true);hats.setMatrixAt(p.k,P.top.matrixWorld);}
  hand.set(0,-.66,0).applyMatrix4(P.armR.matrixWorld);
  lightPos[i*3]=hand.x;lightPos[i*3+1]=hand.y;lightPos[i*3+2]=hand.z;
}

// searchlights
const beams=[];
const beamGeo=new THREE.CylinderGeometry(.4,7,160,16,1,true);beamGeo.translate(0,80,0);
const beamSpots=[[-40,-40],[40,-40],[-60,20],[60,20],[0,60],[-25,-100],[25,-100]];
beamSpots.forEach(([x,z],i)=>{
  const m=new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(i/beamSpots.length,.8,.7),transparent:true,opacity:.09,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const b=new THREE.Mesh(beamGeo,m);b.position.set(x,0,z);scene.add(b);beams.push({b,ph:i*1.3});
});

// fireworks
const MAXP=low?3000:9000;
const fpos=new Float32Array(MAXP*3),fcol=new Float32Array(MAXP*3);
const fvel=new Float32Array(MAXP*3),flife=new Float32Array(MAXP),fbase=new Float32Array(MAXP*3);
const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fpos,3));fg.setAttribute('color',new THREE.BufferAttribute(fcol,3));
const fw=new THREE.Points(fg,new THREE.PointsMaterial({size:1.3,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
fw.frustumCulled=false;scene.add(fw);
for(let i=0;i<MAXP;i++)fpos[i*3+1]=-999;
let pi=0;const rockets=[];
const palette=[0xffc94a,0xff5fa2,0x7fd8ff,0xb48cff,0xffffff,0x7dffb2,0xff6b3d];
const flash=new THREE.PointLight(0xffffff,0,320,2);scene.add(flash);
function burst(p,hex,big){flash.position.copy(p);flash.color.setHex(hex);flash.intensity=big?4.5:3;const c=new THREE.Color(hex),c2=new THREE.Color(palette[Math.random()*palette.length|0]);const n=low?80:(big?260:170),sp=big?1.15:.8;
  for(let k=0;k<n;k++){const i=pi;pi=(pi+1)%MAXP;
    const u=Math.random()*2-1,t=Math.random()*Math.PI*2,s=Math.sqrt(1-u*u),v=sp*(.7+Math.random()*.3);
    fpos[i*3]=p.x;fpos[i*3+1]=p.y;fpos[i*3+2]=p.z;fvel[i*3]=s*Math.cos(t)*v;fvel[i*3+1]=u*v;fvel[i*3+2]=s*Math.sin(t)*v;
    const cc=k%5===0?c2:c;fbase[i*3]=cc.r;fbase[i*3+1]=cc.g;fbase[i*3+2]=cc.b;flife[i]=1;}}
const rocketMat=new THREE.MeshBasicMaterial({color:0xffe9b0,fog:false});const rocketGeo=new THREE.SphereGeometry(.5,6,6);
function launch(x,z,h,big){const m=new THREE.Mesh(rocketGeo,rocketMat);m.position.set(x,2,z);scene.add(m);
  rockets.push({m,ty:h||70+Math.random()*50,hex:palette[Math.random()*palette.length|0],big});}
function randLaunch(big){const a=Math.random()*Math.PI*2,r=20+Math.random()*90;launch(Math.cos(a)*r,Math.sin(a)*r-30,null,big);}
function finale(){for(let i=0;i<(low?10:30);i++)setTimeout(()=>randLaunch(true),i*180);}

// camera orbit
let yaw=.5,pitch=.32,dist=150,auto=!calm,drag=null;
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;yaw=drag.yaw-dx*.005;pitch=Math.min(1.2,Math.max(.05,drag.pitch+dy*.004));});
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved){mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mouse,camera);
  const d=ray.ray.direction,o=ray.ray.origin,t=(90-o.y)/d.y;let p;if(t>0&&isFinite(t))p=o.clone().addScaledVector(d,t);else p=new THREE.Vector3((Math.random()-.5)*100,90,-30);
  launch(Math.max(-150,Math.min(150,p.x)),Math.max(-150,Math.min(150,p.z)),Math.max(50,Math.min(130,p.y)));}drag=null;});
canvas.addEventListener('wheel',e=>{e.preventDefault();dist=Math.min(320,Math.max(50,dist+e.deltaY*.15));},{passive:false});
let pinch=0;canvas.addEventListener('touchmove',e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(pinch)dist=Math.min(320,Math.max(50,dist-(d-pinch)*.4));pinch=d;}},{passive:true});
canvas.addEventListener('touchend',()=>pinch=0);
$('spin').addEventListener('click',()=>{auto=!auto;$('spin').textContent=auto?'Stop camera':'Spin camera';});
$('spin').textContent=auto?'Stop camera':'Spin camera';
$('fw').addEventListener('click',finale);

// countdown
const TARGET=new Date(2027,0,1,0,0,0).getTime();
let demoEnd=0,celebrated=false;
const pad=n=>String(n).padStart(2,'0');
function remaining(){return demoEnd?demoEnd-Date.now():TARGET-Date.now();}
let lastSec=null;
function tick(){
  const ms=remaining();
  if(ms<=0){
    if(!celebrated){celebrated=true;$('big').style.opacity=0;$('happy').style.display='block';$('clock').style.display='none';$('title').textContent='Welcome, 2027';drawScreen('2027','Happy New Year!');finale();setTimeout(finale,3500);
      if(demoEnd)setTimeout(()=>{demoEnd=0;celebrated=false;$('happy').style.display='none';$('clock').style.display='';$('title').textContent='Countdown to 2027';lastSec=null;},12000);}
    return;
  }
  const s=Math.ceil(ms/1000);
  $('d').textContent=Math.floor(s/86400);$('h').textContent=pad(Math.floor(s/3600)%24);$('m').textContent=pad(Math.floor(s/60)%60);$('s').textContent=pad(s%60);
  if(s!==lastSec){lastSec=s;
    if(s<=10){$('big').textContent=s;$('big').style.opacity=1;drawScreen(String(s),'Get ready!');randLaunch(false);}
    else{$('big').style.opacity=0;drawScreen(Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60),'until 2027');}
  }
}
$('demo').addEventListener('click',()=>{demoEnd=Date.now()+10000;celebrated=false;lastSec=null;$('happy').style.display='none';$('clock').style.display='';});
document.fonts&&document.fonts.ready.then(()=>{lastSec=null;});
setInterval(tick,200);tick();

// loop
const clk=new THREE.Clock();let launchT=0;
function frame(){
  const dt=Math.min(clk.getDelta(),.05),t=clk.elapsedTime;
  if(auto&&!drag)yaw+=dt*.05;
  camera.position.set(Math.sin(yaw)*dist*Math.cos(pitch),8+Math.sin(pitch)*dist,Math.cos(yaw)*dist*Math.cos(pitch));
  camera.lookAt(0,30,-10);
  const near=remaining()<60000||celebrated;
  launchT-=dt;if(launchT<=0){randLaunch(false);launchT=calm?4:(near?.4:1.6+Math.random()*1.5);}
  // crowd
  for(let i=0;i<N;i++)posePerson(i,people[i],t,near);
  [legs,torsos,heads,arms,caps,hairs,hats].forEach(m=>m.instanceMatrix.needsUpdate=true);
  lg.attributes.position.needsUpdate=true;
  lanterns.forEach((m,i)=>{m.position.y=.5+Math.sin(t*1.5+i)*.15;m.position.z+=dt*.6;if(m.position.z>200)m.position.z=-200;});
  moveCars(dt);updateAds(t,dt);moveBoats(t,dt);
  // beams
  beams.forEach(o=>{o.b.rotation.z=Math.sin(t*.4+o.ph)*.45;o.b.rotation.x=Math.cos(t*.33+o.ph)*.35;});
  flash.intensity=Math.max(0,flash.intensity-dt*3.5);
  ball.rotation.y+=dt*.8;ballMat.emissiveIntensity=1+Math.sin(t*4)*.3;
  // rockets
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.m.position.y+=dt*(r.ty-r.m.position.y+20)*1.4;
    if(r.m.position.y>=r.ty-1){burst(r.m.position,r.hex,r.big);scene.remove(r.m);rockets.splice(i,1);}}
  // particles
  for(let i=0;i<MAXP;i++){if(flife[i]<=0)continue;
    fvel[i*3+1]-=dt*.35;fvel[i*3]*=.985;fvel[i*3+1]*=.985;fvel[i*3+2]*=.985;
    fpos[i*3]+=fvel[i*3]*dt*60*.5;fpos[i*3+1]+=fvel[i*3+1]*dt*60*.5;fpos[i*3+2]+=fvel[i*3+2]*dt*60*.5;
    flife[i]-=dt*.45;const l=Math.max(flife[i],0)*(0.7+Math.random()*.3);
    fcol[i*3]=fbase[i*3]*l;fcol[i*3+1]=fbase[i*3+1]*l;fcol[i*3+2]=fbase[i*3+2]*l;
    if(flife[i]<=0)fpos[i*3+1]=-999;}
  fg.attributes.position.needsUpdate=true;fg.attributes.color.needsUpdate=true;
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
$('load').style.display='none';
frame();
})();
