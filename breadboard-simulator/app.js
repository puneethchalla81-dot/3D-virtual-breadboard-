import * as THREE from 'three';
import {createPageBackground} from './backdrop.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as CMP from './components.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=s=>document.querySelector(s);
/* ---- board calibration (edit if holes do not line up with the model) ---- */
const ROWS=60,L=40,X0=-17.807,PITCH=.6143;
const ZC={a:-3.531,b:-2.916,c:-2.302,d:-1.689,e:-1.075,f:.775,g:1.39,h:2.004,i:2.618,j:3.233},RZ=[-5.985,-5.371,5.074,5.688],RN=['−','+','−','+'];
let TOP=.3;
const DEF={R:{n:'Resistor',span:4,pins:['A','B'],v:220,u:'Ω',i:'🟫',fn:'Limits how much current can flow.'},
LED:{n:'LED',span:2,pins:['Anode +','Cathode −'],i:'💡',fn:'Lights up when current flows the right way (long leg = +).'},
C:{n:'Capacitor',span:2,pins:['A','B'],v:100,u:'µF',i:'🔋',fn:'Stores a little charge; blocks steady DC current.'},
BTN:{n:'Push button',span:3,pins:['A','B'],i:'🔘',fn:'Closes the circuit while pressed (click it in 3D to press).'},
BAT:{n:'Battery',span:6,pins:['+','−'],v:9,u:'V',i:'🔌',fn:'Supplies the electrical energy (voltage).'},
ARD:{n:'Arduino Uno',span:3,pins:['5V','GND','D13'],i:'🧠',fn:'Microcontroller board: 5V and GND power pins, D13 output (HIGH = 5V).'},
NPN:{n:'NPN Transistor',span:1,pins:['Collector','Base','Emitter'],i:'🔺',fn:'Electronic switch: a small base current lets a larger current flow collector→emitter.'}};
CMP.install(DEF);const st=c=>DEF[c.t].sim||c.t,supV=s=>s?(st(s)==='BAT'?+s.v:DEF[s.t].vcc||5):0;let blinkOn=false;
let autoDone=false,userStop=false,S={comps:[],wires:[]},hist=[],fut=[],nid=1,sel=null,wireMode=false,wireStart=null,running=false,follow=false;
const holes=[];for(let r=1;r<=ROWS;r++){for(const c of 'abcdefghij')holes.push({k:r+c,x:X0+(r-1)*PITCH,z:ZC[c],strip:true});for(let n=0;n<4;n++)if(r<60&&r%6)holes.push({k:'R'+n+':'+r,x:X0+(r-1)*PITCH,z:RZ[n]})}
const H={};holes.forEach(h=>H[h.k]=h);
const net=k=>{if(k[0]==='R')return k.split(':')[0];const r=parseInt(k),c=k.slice(-1);return 's'+r+('abcde'.includes(c)?'L':'R')};
const hname=k=>k[0]==='R'?`power rail ${+k[1]+1} (${RN[+k[1]]})`:`row ${parseInt(k)}, column ${k.slice(-1)} (${'abcde'.includes(k.slice(-1))?'a–e':'f–j'} strip)`;
/* ---- three ---- */
const cv=$('#cv'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputColorSpace=THREE.SRGBColorSpace;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,500);cam.position.set(0,30,34);
const BG=createPageBackground();
const ctl=new OrbitControls(cam,cv);ctl.enableDamping=true;ctl.minPolarAngle=0;ctl.maxPolarAngle=Math.PI;ctl.minDistance=8;ctl.maxDistance=90;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
sc.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
[[0x2f9bff,-30,6],[0xff7a1f,30,-6]].forEach(([c,x,z])=>{const l=new THREE.DirectionalLight(c,1.8);l.position.set(x,9,z);sc.add(l)});
const hl=new THREE.HemisphereLight(0xbfd8ff,0x101828,.6);sc.add(hl);const dl=new THREE.DirectionalLight(0xfff2cc,2.2);dl.position.set(10,30,15);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);dl.shadow.bias=-.0005;Object.assign(dl.shadow.camera,{left:-24,right:24,top:12,bottom:-12});sc.add(dl);
const bg=new THREE.Group();sc.add(bg);const boardW=new THREE.Group(),parts=new THREE.Group(),wiresG=new THREE.Group();bg.add(boardW,parts,wiresG);
const dots=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0x58c8ff,size:.09,transparent:true,opacity:.45}));bg.add(dots);
const hov=new THREE.Mesh(new THREE.RingGeometry(.22,.32,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x6ee7a8}));hov.visible=false;bg.add(hov);
new GLTFLoader().load('assets/breadboard.glb',g=>{const m=g.scene,b=new THREE.Box3().setFromObject(m),s=b.getSize(new THREE.Vector3()).toArray(),o=[0,1,2].sort((p,q)=>s[q]-s[p]);
const [li,mi,ti]=o,M=new THREE.Matrix4(),e=new Array(16).fill(0);// rows: X'=old[li], Y'=old[ti], Z'=old[mi]
const set=(r,c)=>e[c*4+r]=1;set(0,li);set(1,ti);set(2,mi);M.fromArray(e);M.elements[15]=1;if(M.determinant()<0){M.elements[2]*=-1;M.elements[6]*=-1;M.elements[10]*=-1}
const w=new THREE.Group();w.add(m);w.matrixAutoUpdate=false;w.matrix.copy(M);boardW.add(w);w.updateMatrixWorld(true);
let bb=new THREE.Box3().setFromObject(w);const k=L/(bb.max.x-bb.min.x);boardW.scale.setScalar(k);boardW.updateMatrixWorld(true);bb=new THREE.Box3().setFromObject(boardW);
const c=bb.getCenter(new THREE.Vector3());boardW.position.set(-c.x,-bb.max.y,-c.z);TOP=.0;$('#load').remove();
skin(bb=new THREE.Box3().setFromObject(boardW));
},undefined,()=>{$('#load').innerHTML='Could not load assets/breadboard.glb — run <code>serve.sh</code> and open http://localhost:8000';boardW.add(new THREE.Mesh(new THREE.BoxGeometry(L+2,.6,13.4),new THREE.MeshStandardMaterial({color:0xe9e4d6})));boardW.position.y=-.3});
dots.geometry.setAttribute('position',new THREE.Float32BufferAttribute(holes.flatMap(h=>[h.x,.02,h.z]),3));
let framed=false;function resize(){const r=cv.parentElement.getBoundingClientRect();R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix();if(!framed&&r.width){framed=true;cam.position.setLength(Math.max(35,21.5/(Math.tan(Math.PI/9)*cam.aspect)))}}addEventListener('resize',resize);resize();
const hp=k=>new THREE.Vector3(H[k].x,TOP,H[k].z);
/* ---- board finish: graphite body, lit holes, neon rails, metal plinth ---- */
function skin(box){const look={'Material':[0x1b2740,.32,.35,0],'Material_004':[0x03101c,.5,0,0x2380c8],'Material_002':[0x0a66ff,.4,0,0x1580ff],'Material_001':[0xff5a14,.4,0,0xff4a08],'Material_003':[0x5b6b86,.3,.8,0]};
boardW.traverse(o=>{if(!o.isMesh)return;o.receiveShadow=true;const m=o.material,l=look[m.name.replace('.','_')];if(!l)return;m.color.set(l[0]);m.roughness=l[1];m.metalness=l[2];m.emissive.set(l[3]);m.envMapIntensity=.7});
const s=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3()),add=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(h,d,w)*.45),m);o.position.set(c.x+x,y,c.z+z);o.receiveShadow=true;bg.add(o)};
const metal=new THREE.MeshStandardMaterial({color:0x141b29,metalness:.9,roughness:.32}),neon=k=>new THREE.MeshBasicMaterial({color:k,toneMapped:false}),y=box.min.y-.45;
add(s.x+2.4,.9,s.z+2.4,0,y,0,metal);
for(const q of [-1,1]){add(s.x,.14,.14,0,y+.46,q*(s.z/2+.75),neon(0x26a8ff));add(.14,.14,s.z,q*(s.x/2+.75),y+.46,0,neon(0xff7a1a));
for(const p of [-1,1])add(.7,.25,.7,q*(s.x/2+.65),y+.5,p*(s.z/2+.65),neon(0xffa030))}
const sh=new THREE.Mesh(new THREE.PlaneGeometry(s.x,s.z).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.45}));sh.position.set(c.x,.012,c.z);sh.receiveShadow=true;bg.add(sh)}
/* ---- part meshes ---- */
const mat=(c,x={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.7,clearcoatRoughness:.2,envMapIntensity:.8,...x});
const chrome=()=>mat(0xdfe6ee,{metalness:1,roughness:.22}),gold=()=>mat(0xffc45a,{metalness:1,roughness:.28});
const leg=(p,h)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,h,8),mat(0xc8ccd0,{metalness:1,roughness:.3}));m.position.set(p.x,p.y+h/2-.15,p.z);return m};
function label(t){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='800 36px Inter Tight,sans-serif';const w=Math.min(250,x.measureText(t).width+34);x.fillStyle='rgba(255,255,255,.94)';x.beginPath();x.roundRect(128-w/2,6,w,52,16);x.fill();x.fillStyle='#0f3238';x.textAlign='center';x.fillText(t,128,45,236);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.set(4,1,1);s.renderOrder=6;return s}
const LEDC={red:0xff2a2a,green:0x2aff5a,yellow:0xffd42a,blue:0x3a6bff};
const haloTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=x.createRadialGradient(128,128,0,128,128,128);
[[0,1],[.18,.85],[.4,.38],[.7,.1],[1,0]].forEach(([s,a])=>r.addColorStop(s,`rgba(255,255,255,${a})`));x.fillStyle=r;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})();
function glow(g,col,at,power){const halo=(color,size,opacity,blending=THREE.NormalBlending)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color,opacity,transparent:true,blending,depthWrite:false,depthTest:false}));s.position.copy(at);s.scale.setScalar(size);s.renderOrder=3;s.raycast=()=>{};g.add(s)};
halo(col,16*power,.85);halo(col,8*power,.8,THREE.AdditiveBlending);halo(0xffffff,1.9*power,.85,THREE.AdditiveBlending);
const pool=new THREE.Mesh(new THREE.PlaneGeometry(13*power,13*power).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:haloTex,color:col,transparent:true,opacity:.7,depthWrite:false}));pool.position.set(at.x,.06,at.z);pool.raycast=()=>{};g.add(pool);
const l=new THREE.PointLight(col,130*power,26);l.position.set(at.x,at.y+1,at.z);g.add(l)}
function build(c,ok=true,lit=0){if(DEF[c.t].g)return CMP.buildGen(CTX(),c,ok,lit);const g=new THREE.Group(),P=pinsOf(c).map(hp),mid=P.reduce((a,b)=>a.add(b),new THREE.Vector3()).multiplyScalar(1/P.length);g.userData.id=c.id;
P.forEach(p=>g.add(leg(p,c.t==='ARD'?.3:.9)));let b;const tint=ok?1:0;
if(c.t==='R'){const h=Math.abs(P[1].x-P[0].x)*.3;b=new THREE.Mesh(new THREE.LatheGeometry([[0,-1],[.17,-.98],[.26,-.84],[.26,-.64],[.21,-.46],[.21,.46],[.26,.64],[.26,.84],[.17,.98],[0,1]].map(([r,y])=>new THREE.Vector2(r,y*h)),28).rotateZ(Math.PI/2),mat(0xe2b873));b.position.set(mid.x,.75,mid.z);g.add(b);
[-.3,-.1,.1].forEach((d,i)=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.235,.235,.07,16).rotateZ(Math.PI/2),mat([0xaa2222,0x222222,0x9a5a1a][i]));r.position.set(mid.x+d,.75,mid.z);g.add(r)});
P.forEach(p=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,Math.abs(P[1].x-P[0].x)*.2,6).rotateZ(Math.PI/2),mat(0xc8ccd0));l.position.set(p.x+(p.x<mid.x?1:-1)*Math.abs(P[1].x-P[0].x)*.1,.75,p.z);g.add(l)})}
else if(c.t==='LED'){const col=LEDC[c.color||'red'];b=new THREE.Mesh(new THREE.SphereGeometry(.34,20,14,0,Math.PI*2,0,Math.PI/2),mat(col,{transparent:true,opacity:lit?1:.9,emissive:col,emissiveIntensity:lit?1.1+lit*.5:.12}));const cy=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.45,20),b.material);cy.position.y=-.22;b.add(cy);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.41,.41,.09,24),b.material);rim.position.y=-.42;b.add(rim);b.position.set(mid.x,.95,mid.z);g.add(b)}
else if(c.t==='C'){b=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.9,18),mat(0x1f55e0));b.position.set(mid.x,.8,mid.z);g.add(b);const put=(geo,m,x,y)=>{const o=new THREE.Mesh(geo,m);o.position.set(mid.x+x,y,mid.z);g.add(o)};put(new THREE.CylinderGeometry(.27,.27,.05,24),chrome(),0,1.27);put(new THREE.BoxGeometry(.05,.82,.2),mat(0xdde6f5),.31,.8)}
else if(c.t==='BTN'){b=new THREE.Mesh(new THREE.BoxGeometry(1.3,.5,1.3),mat(0x222428));b.position.set(mid.x,.35,mid.z);g.add(b);const k=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,c.pressed?.1:.3,16),mat(c.pressed?0x6ee7a8:0xb3412e));k.position.set(mid.x,c.pressed?.65:.8,mid.z);g.add(k)}
else if(c.t==='BAT'){b=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(P[1].x-P[0].x)+.8,1.2,1.5),mat(0x1b1b1f));b.position.set(mid.x,1.1,mid.z);g.add(b);const s=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(P[1].x-P[0].x)+.82,.4,1.52),mat(0xb3412e));s.position.set(mid.x,1.4,mid.z);g.add(s);[-1,1].forEach(q=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.22,q>0?6:24),chrome());t.position.set(mid.x+q*Math.abs(P[1].x-P[0].x)*.28,1.8,mid.z);g.add(t)});const band=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(P[1].x-P[0].x)+.83,.08,1.53),gold());band.position.set(mid.x,1.16,mid.z);g.add(band)}
else if(c.t==='ARD'){b=new THREE.Mesh(new THREE.BoxGeometry(5.5,.35,3),mat(0x0b7c86));b.position.set(mid.x,.5,mid.z+1.2);g.add(b);const put=(w,h,d,m,x,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(mid.x+x,.675+h/2,mid.z+1.2+z);g.add(o)};put(1.8,.22,.7,mat(0x0b0d12),.5,.3);put(1.1,.55,.9,chrome(),-2.2,-.5);put(.9,.5,.7,mat(0x111317),-2.3,.8);for(let i=0;i<12;i++){put(.14,.3,.14,gold(),-1.4+i*.34,-1.3);put(.14,.3,.14,gold(),-1.4+i*.34,1.3)}}
else{b=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.8,3).rotateY(Math.PI/6),mat(0x151515));b.position.set(mid.x,.7,mid.z);g.add(b)}
const K={R:2.4,LED:3.3,C:2.1,BTN:1.7,BAT:1.3,ARD:1.25,NPN:2}[c.t]||1.3;
const top=CMP.enlarge(g.children.slice(P.length),mid,K,c.t==='R'||c.t==='BAT'?1:K,c.t==='R'?.75:undefined);
if(lit)glow(g,LEDC[c.color||'red'],new THREE.Vector3(mid.x,b.position.y,mid.z),.7+.3*lit);
if(['NPN','ARD','LED','BAT'].includes(c.t))CMP.pinLabels(CTX(),g,c,P);
const lb=label(c.t==='LED'?'LED':c.t==='R'||c.t==='C'||c.t==='BAT'?c.v+DEF[c.t].u:c.t);lb.position.set(mid.x,Math.max(2.4,top+(lit?1.2:.8)),mid.z);g.add(lb);
if(c.id===sel){const o=new THREE.Mesh(new THREE.TorusGeometry(.9,.03,6,24).rotateX(Math.PI/2),mat(0x6ee7a8));o.position.set(mid.x,.1,mid.z);g.add(o)}
if(!ok)g.traverse(o=>{if(o.material&&!o.isSprite){o.material=o.material.clone();o.material.color.set(0xff4040)}});return g}
const pinsOf=c=>{const a=DEF[c.t].pins.map((_,i)=>(c.row+i*DEF[c.t].span)+c.col);return c.rot?a.reverse():a};
const CTX=()=>({mat,leg,label,pinsOf,hp,DEF,sel:()=>sel,st,hname,r:sim.res});
function render3d(){[...parts.children].forEach(o=>parts.remove(o));[...wiresG.children].forEach(o=>wiresG.remove(o));
S.comps.forEach(c=>{const r=sim.res,lit=r&&running&&c.t==='LED'&&(r.cur[c.id]||0)>.0005?Math.min(1,r.cur[c.id]/.015):0;parts.add(build(c,true,lit))});parts.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)o.castShadow=true});
const on=running&&sim.res&&S.comps.some(c=>c.t==='LED'&&(sim.res.cur[c.id]||0)>.0005);hl.intensity=on?.25:.6;dl.intensity=on?.8:1.8;
S.wires.forEach((w,i)=>{const a=hp(w.a),b=hp(w.b),m=a.clone().add(b).multiplyScalar(.5);m.y+=2.1+a.distanceTo(b)*.15;const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,a.clone().setY(a.y+.7),m,b.clone().setY(b.y+.7),b]),48,.11,12),mat([0xff3b30,0x1e9bff,0xffc21a,0x25e07a,0xb45cff][i%5],{roughness:.22,clearcoat:1}));t.castShadow=true;[a,b].forEach(p=>{const f=new THREE.Mesh(new THREE.BoxGeometry(.34,.5,.34),mat(0x10131a));f.position.set(p.x,p.y+.25,p.z);f.userData.wire=i;wiresG.add(f)});t.userData.wire=i;wiresG.add(t)});}
/* ---- simulation (nodal analysis) ---- */
const sim={res:null};
function solve(){const uf={},f=a=>{uf[a]??=a;while(uf[a]!==a){uf[a]=uf[uf[a]];a=uf[a]}return a};S.wires.forEach(w=>uf[f(net(w.a))]=f(net(w.b)));
const N=k=>f(net(k)),E=[],ids={},nodes=[];const idx=n=>(ids[n]??=nodes.push(n)-1);const out={cur:{},volt:{},errors:[],tips:[],warn:[],E};
const used={};S.comps.forEach(c=>pinsOf(c).forEach(p=>(used[N(p)]=(used[N(p)]||0)+1)));
S.wires.forEach(w=>[w.a,w.b].forEach(p=>used[N(p)]=(used[N(p)]||0)+1));
const bat=S.comps.find(c=>c.t==='BAT'),ard=S.comps.find(c=>st(c)==='ARD');let gnd=null,srcs=[];
S.comps.forEach(c=>{const p=pinsOf(c).map(N),L=[];
if(st(c)==='R')E.push({c,a:p[0],b:p[DEF[c.t].rb||1],g:1/Math.max(c.v,.01),v:0,fix:1});
if(st(c)==='BTN'&&c.pressed)E.push({c,a:p[0],b:p[1],g:10,v:0,fix:1});
if(st(c)==='BAT'){E.push({c,a:p[0],b:p[1],g:1,v:+c.v,fix:1,src:1});srcs.push(c)}
if(st(c)==='ARD'){const vc=DEF[c.t].vcc||5;E.push({c,a:p[0],b:p[1],g:1,v:vc,fix:1,src:1});E.push({c,a:p[2],b:p[1],g:.04,v:DEF[c.t].blink&&!blinkOn?0:vc,fix:1,src:1,d13:1});srcs.push(c)}
if(c.t==='LED')E.push({c,a:p[0],b:p[1],g:.1,v:{red:1.9,green:2.1,yellow:2,blue:3}[c.color||'red'],led:1,on:false});
if(st(c)==='NPN'){const D=DEF[c.t];E.push({c,a:p[1],b:p[2],g:D.mos?1e-6:.05,v:D.vth||.7,be:1,on:false});E.push({c,a:p[0],b:p[2],g:1,v:D.mos?0:.2,ce:1,on:false})}});
if(!srcs.length){out.errors.push('No power source: add a Battery or an Arduino (connect its 5V and GND).');}
const s0=srcs[0];if(s0)gnd=N(pinsOf(s0)[1]);let V=[];
for(let it=0;it<30&&s0;it++){nodes.length=0;for(const k in ids)delete ids[k];E.forEach(e=>{idx(e.a);idx(e.b)});idx(gnd);const n=nodes.length,A=Array.from({length:n},()=>new Array(n+1).fill(0));
E.forEach(e=>{if(e.led||e.be||e.ce){if(!e.on)return}const a=idx(e.a),b=idx(e.b),g=e.g;A[a][a]+=g;A[b][b]+=g;A[a][b]-=g;A[b][a]-=g;A[a][n]+=g*e.v;A[b][n]-=g*e.v});
for(let i=0;i<n;i++)A[i][i]+=1e-9;const gi=idx(gnd);for(let j=0;j<=n;j++)A[gi][j]=0;A[gi][gi]=1;
for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];for(let r=0;r<n;r++)if(r!==i){const m=A[r][i]/A[i][i];if(m)for(let j=i;j<=n;j++)A[r][j]-=m*A[i][j]}}
V=A.map((r,i)=>r[n]/r[i]);let ch=0;
E.forEach(e=>{if(!(e.led||e.be||e.ce))return;const vd=V[idx(e.a)]-V[idx(e.b)];if(e.ce){const on=E.find(x=>x.be&&x.c===e.c).on;if(e.on!==on){e.on=on;ch++}return}
const cur=e.g*(vd-e.v);if(e.on&&cur<0){e.on=false;ch++}else if(!e.on&&vd>e.v){e.on=true;ch++}});if(!ch)break}
const vn=k=>s0?V[ids[N(k)]]:undefined;out.vn=vn;
E.forEach(e=>{const vd=s0?V[ids[e.a]]-V[ids[e.b]]:0;const i=(e.led||e.be||e.ce)&&!e.on?0:e.g*(vd-e.v);e.i=e.src?-i:i;
if(e.led)out.cur[e.c.id]=Math.max(0,e.i);if(e.src&&!e.d13)out.supply=(out.supply||0)+Math.max(0,e.i);if(e.src&&e.d13)out.d13=e.i;
if(['R','BTN','NPN'].includes(st(e.c)))out.cur[e.c.id+(e.be?'b':e.ce?'c':'')]=e.i});
// diagnostics
if(s0){const sup=E.filter(e=>e.src&&!e.d13).reduce((a,e)=>a+Math.max(0,e.i),0);if(sup>.4)out.errors.push(`SHORT CIRCUIT: ${(sup*1000).toFixed(0)} mA flows from the source with almost no resistance. Add a resistor in the path.`)}
S.comps.forEach(c=>{const P=pinsOf(c);P.forEach((p,i)=>{const w=S.wires.some(x=>N(x.a)===N(p)||N(x.b)===N(p)),others=S.comps.some(o=>o!==c&&pinsOf(o).some(q=>N(q)===N(p)));
if(!w&&!others&&!DEF[c.t].vis)out.warn.push(`${c.t}${c.id} leg “${DEF[c.t].pins[i]}” (${hname(p)}) is not connected to anything else — the circuit is open there.`)});
if(c.t==='LED'){const e=E.find(x=>x.c===c),I=out.cur[c.id]||0;if(s0){const vd=V[ids[e.a]]-V[ids[e.b]];if(!e.on&&vd<-.3)out.errors.push(`LED${c.id} is connected backwards (anode is at a lower voltage than the cathode). Swap its two legs.`);
if(I>.05)out.errors.push(`LED${c.id} carries ${(I*1000).toFixed(0)} mA — too much and it could burn out! Add or increase a series resistor (about 220–470 Ω for 9V, 150 Ω for 5V).`);
if(I>.025)out.tips.push('Use R = (Vsupply − Vled) ÷ 0.02 A to choose a resistor.')}}
if(st(c)==='NPN'&&!DEF[c.t].mos&&s0){const be=E.find(x=>x.be&&x.c===c);if(be.on&&Math.abs(be.i)>.02)out.warn.push(`Transistor${c.id} base current is ${(be.i*1000).toFixed(0)} mA — add a base resistor (1 kΩ).`)}
if(st(c)==='C')out.tips.push(`Capacitor${c.id} only blocks steady DC; it charges briefly and then no current flows through it.`)});
if(s0&&!S.comps.some(c=>c.t==='LED'))out.tips.push('Add an LED so you can see the output.');
if(s0&&!out.errors.length&&(out.supply||0)<1e-4)out.warn.push('The source is not driving a complete loop — current is 0 mA. Connect a path from + through your parts back to −.');
if(s0&&ard&&!ard.dummy&&E.some(e=>e.d13)&&!S.comps.some(c=>st(c)!=='ARD'))out.tips.push('Arduino D13 is HIGH (5V) in this demo; connect an LED + resistor to D13 and GND.');
out.s0=s0;out.E=E;sim.res=out;return out}
/* ---- history ---- */
const snap=()=>JSON.stringify({S,nid});
function commit(){hist.push(snap());if(hist.length>80)hist.shift();fut=[];refresh()}
function load(s){const o=JSON.parse(s);S=o.S;nid=o.nid;sel=null;refresh()}
const undo=()=>{if(hist.length>1){fut.push(hist.pop());load(hist[hist.length-1])}},redo=()=>{if(fut.length){const s=fut.pop();hist.push(s);load(s)}};
function refresh(){solve();const r=sim.res;if(!running&&!autoDone&&!userStop&&r.s0&&(r.supply||0)>1e-4&&!r.errors.length){running=true;autoDone=true;setRun()}live();render3d();analysis();infoPanel()}
function live(){const r=sim.res,el=$('#live');if(!S.comps.length&&!S.wires.length){el.hidden=true;return}
const leds=S.comps.filter(c=>c.t==='LED'),I=r.supply||0,sup=r.s0?supV(r.s0):0;
el.hidden=false;el.innerHTML=`<b>Live output</b><span class="sub"> — ${running?'simulation running':'press Run Simulation'}</span>`+
(leds.map(c=>{const i=r.cur[c.id]||0;return`<div class="kv"><span>LED${c.id}</span><span class="badge ${i>.0005?(i>.05?'bad':'ok'):'off'}">${running&&i>.0005?'ON':i>.0005?'would be ON':'OFF'}</span></div>`}).join(''))+
`<div class="kv"><span>Voltage</span><b>${sup.toFixed(1)} V</b></div><div class="kv"><span>Current</span><b>${(I*1000).toFixed(1)} mA</b></div>`+
(r.errors[0]?`<div class="err" style="font-size:13px;margin-top:4px">⚠ ${r.errors[0]}</div>`:'')+`<button id="more">Full details ↓</button>`;
$('#more').onclick=()=>$('#analysis').scrollIntoView({behavior:'smooth',block:'start'})}
/* ---- analysis panel (always generated from the live circuit) ---- */
function analysis(){analysis0();const g=$('#analysis .grid');if(g)g.insertAdjacentHTML('beforeend',CMP.analysisExtra(S,{DEF,pinsOf,hname,r:sim.res}))}
function analysis0(){const r=sim.res,A=$('#analysis'),cs=S.comps,nm=c=>c.t==='LED'?`${c.color||'red'} LED${c.id}`:`${c.t}${c.id}`;
if(!cs.length&&!S.wires.length){A.innerHTML='<h2>Circuit Analysis</h2><div class="sub">Drag a Battery, a Resistor and an LED onto the board and join them with a wire — this section will describe your circuit automatically. (Try the “Demo” button.)</div>';return}
const f=(x,d=2)=>x==null||isNaN(x)?'—':x.toFixed(d);const sup=r.s0?supV(r.s0):0,Isup=r.supply||0;
const leds=cs.filter(c=>c.t==='LED'),Rs=cs.filter(c=>c.t==='R');
const lit=leds.filter(c=>(r.cur[c.id]||0)>.0005);
const Rsum=Rs.reduce((a,c)=>a+ +c.v,0),vf=leds[0]?{red:1.9,green:2.1,yellow:2,blue:3}[leds[0].color||'red']:0;
const expI=leds.length&&Rsum?Math.max(0,(sup-vf)/Rsum):null;
const why=!r.s0?'There is no power source, so nothing can happen.':r.errors.length?'The problems listed below stop the circuit from working correctly.':!Isup?'No closed loop exists from the + terminal back to the − terminal, so no current can flow.':lit.length?`Current flows out of the source, through the resistor (which sets the current using Ohm’s law, I = V ÷ R), then through the LED which lights because the current is flowing in the correct direction and the voltage is above its forward voltage (~${f(vf,1)} V).`:`Current flows, but no LED is lit.`;
const conn=[];const byNet={};const add=(n,t)=>(byNet[n]||=[]).push(t);
cs.forEach(c=>pinsOf(c).forEach((p,i)=>add(net(p),`${nm(c)} (${DEF[c.t].pins[i]})`)));
S.wires.forEach((w,i)=>{[w.a,w.b].forEach(p=>add(net(p),`wire ${i+1}`));});
const uf={},fd=a=>{uf[a]??=a;while(uf[a]!==a)a=uf[a];return a};S.wires.forEach(w=>uf[fd(net(w.a))]=fd(net(w.b)));const grp={};Object.keys(byNet).forEach(n=>(grp[fd(n)]||=[]).push(...byNet[n]));
Object.values(grp).forEach(g=>{const u=[...new Set(g)];if(u.length>1)conn.push(u.join('  ⟷  '))});
const principle=[];if(r.s0)principle.push(`The ${supV(r.s0)} V source (${DEF[r.s0.t].n}) pushes electric charge around a loop.`);
if(Rs.length)principle.push('A resistor limits the current so parts are not damaged.');if(leds.length)principle.push('An LED only conducts one way (anode + to cathode −) and glows when current flows.');
if(cs.some(c=>c.t==='BTN'))principle.push('The push button opens/closes the loop.');if(cs.some(c=>st(c)==='NPN'))principle.push('The transistor acts as a switch: a small base current turns on the larger collector→emitter path.');if(cs.some(c=>c.t==='C'))principle.push('The capacitor stores charge briefly and blocks steady DC.');
A.innerHTML=`<h2>Circuit Analysis</h2><div class="sub">Updates automatically every time you change the circuit${running?'':' · press <b>Run Simulation</b> to light the LEDs'}</div>
<div class="grid"><div class="card"><h3>Output report</h3>
<div class="kv"><span>Simulation</span><span class="badge ${running?'ok':'off'}">${running?'RUNNING':'STOPPED'}</span></div>
${leds.map(c=>{const I=r.cur[c.id]||0;return`<div class="kv"><span>${nm(c)} status</span><span class="badge ${I>.0005?(I>.05?'bad':'ok'):'off'}">${I>.0005?'ON':'OFF'}</span></div>`}).join('')}
<div class="kv"><span>Supply voltage</span><b>${f(sup,1)} V</b></div><div class="kv"><span>Total current</span><b>${f(Isup*1000,1)} mA</b></div>
${Rs.map(c=>`<div class="kv"><span>${nm(c)}</span><b>${c.v} Ω → ${f(Math.abs(r.cur[c.id]||0)*1000,1)} mA, ${f(Math.abs(r.cur[c.id]||0)*c.v,2)} V drop</b></div>`).join('')}
${leds.map(c=>`<div class="kv"><span>${nm(c)} current</span><b>≈ ${f((r.cur[c.id]||0)*1000,1)} mA</b></div>`).join('')}</div>
<div class="card"><h3>Expected vs actual</h3><div class="kv"><span>Expected output</span><b>${expI==null?(leds.length?'LED needs a resistor':'—'):`LED ON, ≈ ${f(expI*1000,1)} mA`}</b></div><div class="kv"><span>Actual simulation</span><b>${!r.s0?'No power':lit.length?`LED ON, ${f(Isup*1000,1)} mA total`:'LED OFF'}</b></div><p style="font-size:14px;line-height:1.5">${why}</p></div>
<div class="card"><h3>Components in circuit</h3><ul>${cs.map(c=>`<li><b>${nm(c)}</b>${c.v?` (${c.v}${DEF[c.t].u})`:''} — ${DEF[c.t].fn}</li>`).join('')||'<li>None</li>'}<li>${S.wires.length} connecting wire(s)</li></ul></div>
<div class="card"><h3>Rows &amp; columns used</h3><ul>${cs.map(c=>`<li><b>${nm(c)}</b>: ${pinsOf(c).map((p,i)=>`${DEF[c.t].pins[i]} → ${hname(p)}`).join('; ')}</li>`).join('')}${S.wires.map((w,i)=>`<li><b>Wire ${i+1}</b>: ${hname(w.a)} ↔ ${hname(w.b)}</li>`).join('')}</ul><div class="sub">Holes in the same numbered row on the same side (a–e or f–j) are joined underneath; each power rail is joined along its full length.</div></div>
<div class="card"><h3>How parts are connected</h3><ul>${conn.map(x=>`<li>${x}</li>`).join('')||'<li>Nothing is connected together yet.</li>'}</ul></div>
<div class="card"><h3>Working principle</h3><ul>${principle.map(x=>`<li>${x}</li>`).join('')||'<li>Add parts to see an explanation.</li>'}</ul></div>
<div class="card"><h3>Mistakes &amp; suggestions</h3><ul>${[...r.errors.map(x=>`<li class="err">⚠ ${x}</li>`),...r.warn.map(x=>`<li class="err">• ${x}</li>`),...[...new Set(r.tips)].map(x=>`<li class="tip">💡 ${x}</li>`)].join('')||'<li class="tip">✔ No problems found.</li>'}</ul></div></div>`}
/* ---- UI ---- */
const pal=$('#palette');CMP.libUI(()=>wireMode);
const bar=$('#bar');const btn=(t,fn,id)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;if(id)b.id=id;bar.append(b);return b};
btn('＋',()=>zoom(.8));btn('－',()=>zoom(1.25));btn('⟳ Rotate',()=>{bg.rotation.y+=Math.PI/2});btn('↶ Undo',undo);btn('↷ Redo',redo);btn('Reset',()=>{S={comps:[],wires:[]};nid=1;running=false;autoDone=false;userStop=false;sel=null;wireStart=null;commit();setRun();lookAt(new THREE.Vector3(),Math.max(35,21.5/(Math.tan(Math.PI/9)*cam.aspect)))});
btn('Delete',del);btn('⟲ Rotate part',flipSel);btn('Flip board',()=>{boardW.rotation.x+=Math.PI;boardW.position.y*=-1});const fb=btn('Follow cursor',()=>{follow=!follow;fb.classList.toggle('on',follow)});btn('Demo',demo);
const rb=btn('▶ Run Simulation',()=>{running=!running;userStop=!running;setRun();refresh()},'run');
function setRun(){rb.textContent=running?'■ Stop':'▶ Run Simulation';rb.classList.toggle('go',running)}
function zoom(k){cam.position.sub(ctl.target).multiplyScalar(k).add(ctl.target)}
function flipSel(){const c=S.comps.find(x=>x.id===sel);if(c){c.rot=!c.rot;commit()}}
function infoPanel(){const el=$('#info'),c=S.comps.find(x=>x.id===sel);if(!c){el.hidden=true;return}el.hidden=false;const Rs=S.comps.filter(x=>x.t==='R').reduce((a,x)=>a+ +x.v,0);
el.innerHTML=CMP.infoHTML(c,{DEF,pinsOf,hname,st,r:sim.res,Rsum:Rs});CMP.bindInfo(el,c,()=>{solve();live();render3d();analysis()},commit,()=>{sel=null;refresh()})}
setInterval(()=>{if(running&&S.comps.some(c=>DEF[c.t].blink)){blinkOn=!blinkOn;solve();live();render3d();analysis()}},700);
function del(){if(sel){S.comps=S.comps.filter(c=>c.id!==sel);sel=null;commit()}}
function demo(){S={comps:[],wires:[]};nid=1;const add=(t,row,col,x={})=>S.comps.push({id:nid++,t,row,col,...x});
add('BAT',4,'b',{v:9});add('R',14,'h',{v:220});add('LED',23,'h',{color:'red'});
S.wires=[{a:'4e',b:'14g'},{a:'18g',b:'23g'},{a:'25g',b:'10e'}];running=true;setRun();commit();
lookAt(bg.localToWorld(new THREE.Vector3(X0+13*PITCH,.8,0)),23)}
function lookAt(t,d){const v=cam.position.clone().sub(ctl.target).setLength(d);ctl.target.copy(t);cam.position.copy(t).add(v)}
/* pointer logic */
const rc=new THREE.Raycaster(),mv=new THREE.Vector2(),pl=new THREE.Plane();let drag=null,down=null;
function pick(e){const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(mv,cam);bg.updateMatrixWorld(true);pl.setFromNormalAndCoplanarPoint(new THREE.Vector3(0,1,0).transformDirection(bg.matrixWorld),new THREE.Vector3(0,TOP,0).applyMatrix4(bg.matrixWorld));const p=new THREE.Vector3();if(!rc.ray.intersectPlane(pl,p))return null;return bg.worldToLocal(p)}
const near=(p,strip)=>{let b=null,d=1e9;for(const h of holes){if(strip&&!h.strip)continue;const q=(h.x-p.x)**2+(h.z-p.z)**2;if(q<d){d=q;b=h}}return d<1.2?b:null};
const free=(c)=>pinsOf(c).every(p=>H[p]&&!S.comps.some(o=>o.id!==c.id&&pinsOf(o).includes(p)))&&c.row+(DEF[c.t].pins.length-1)*DEF[c.t].span<=ROWS&&c.row>=1;
function target(e,tt,id){const p=pick(e);if(!p)return null;const h=near(p,true);if(!h)return null;const c={id,t:tt,row:parseInt(h.k),col:h.k.slice(-1)};return c}
[pal,$('#recent')].forEach(P0=>P0.addEventListener('pointerdown',e=>{const it=e.target.closest('.item');if(!it)return;if(it.id==='wirebtn'){wireMode=!wireMode;wireStart=null;it.classList.toggle('on',wireMode);return}
const E=CMP.byKey[it.dataset.k];if(!E)return;drag={t:E.t,p:E.p||{},k:E.k,ghost:null,id:nid};e.preventDefault()}));
addEventListener('pointermove',e=>{const inside=e.target===cv;if(drag&&inside){const c=target(e,drag.t,drag.id);drag.c=c;if(c)Object.assign(c,drag.p);if(drag.ghost)parts.remove(drag.ghost);drag.ghost=c?build(c,free(c)):null;if(drag.ghost)parts.add(drag.ghost)}
else if(drag&&drag.ghost){parts.remove(drag.ghost);drag.ghost=null;drag.c=null}
if(inside){const p=pick(e),h=p&&near(p);hov.visible=!!h;if(h){hov.position.set(h.x,TOP+.05,h.z);$('#status').textContent=hname(h.k).replace(/^./,m=>m.toUpperCase())}
if(follow&&!drag&&!down){const r=cv.getBoundingClientRect();bg.rotation.y=((e.clientX-r.left)/r.width-.5)*Math.PI*2}}});
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(mv,cam);
if(wireMode){const p=pick(e),h=p&&near(p);if(h){if(!wireStart){wireStart=h.k;$('#status').textContent='Wire start: '+hname(h.k)+' — click the end hole'}else if(wireStart!==h.k){if(net(wireStart)===net(h.k)){$('#status').textContent='Invalid wire: both ends are already joined underneath the board (same strip or rail)';wireStart=null;return}S.wires.push({a:wireStart,b:h.k});wireStart=null;commit()}}return}
const hit=rc.intersectObjects(parts.children,true).map(i=>{let o=i.object;while(o&&o.userData.id==null)o=o.parent;return o}).find(Boolean);
if(hit){const c=S.comps.find(x=>x.id===hit.userData.id);sel=c.id;down={c,x:e.clientX,y:e.clientY,moved:false};ctl.enabled=false;render3d()}else{sel=null;refresh()}});
addEventListener('pointermove',e=>{if(down&&(Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)>6)){down.moved=true;const c=target(e,down.c.t,down.c.id);if(c){down.c.row=c.row;down.c.col=c.col;render3d()}}});
addEventListener('pointerup',e=>{if(drag){if(drag.ghost)parts.remove(drag.ghost);if(drag.c&&free(drag.c)){const c={...drag.c,k:drag.k};if(DEF[c.t].v&&c.v==null)c.v=DEF[c.t].v;if(c.t==='LED')c.color=c.color||'red';S.comps.push(c);nid++;CMP.recent(drag.k);commit()}drag=null}
if(down){ctl.enabled=true;const c=down.c;if(!down.moved){if(st(c)==='BTN'){c.pressed=!c.pressed;commit()}else refresh()}else{if(!free(c)){load(hist[hist.length-1])}else commit()}down=null}});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='r')flipSel();if(e.key==='Delete'||e.key==='Backspace')del();if(e.ctrlKey&&e.key==='z')undo();if(e.ctrlKey&&e.key==='y')redo()});
// value editing: double-click a part to change resistor/capacitor/battery value or LED colour
cv.addEventListener('dblclick',e=>{const c=S.comps.find(x=>x.id===sel);if(!c)return;if(c.t==='LED'){const o=['red','green','yellow','blue'];c.color=o[(o.indexOf(c.color||'red')+1)%4];commit()}else if(DEF[c.t].v){const v=parseFloat(prompt(`${DEF[c.t].n} value (${DEF[c.t].u}):`,c.v));if(v>0){c.v=v;commit()}}});
(function loop(){requestAnimationFrame(loop);ctl.update();BG.update(performance.now()/1000);R.render(sc,cam)})();
hist.push(snap());refresh();

resize();addEventListener('load',resize);
