import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $=s=>document.querySelector(s), canvas=$('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.xr.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.setSize(innerWidth,innerHeight);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xd5a66f);scene.fog=new THREE.FogExp2(0xd5a66f,.0015);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,2200);camera.position.set(0,2,34);
const pointer=new PointerLockControls(camera,renderer.domElement);scene.add(camera);
const quality={low:[1,false,900],medium:[1.25,true,1300],high:[1.6,true,1800],ultra:[2,true,2200]};
const gltfLoader=new GLTFLoader();
const assetStatus={pyramid:false,sphinx:false};
function assetError(name){console.error('No se pudo cargar el modelo local:',name);const support=$('#support');if(support)support.textContent='Error al cargar el modelo '+name+'. La publicación no contiene el recurso 3D esperado.';}
function loadGLB(url,onReady,onError){gltfLoader.load(url,g=>onReady(g.scene),undefined,e=>{console.warn('No se pudo cargar el modelo 3D:',url,e);onError?.(e);});}
function fitModel(object,targetSize){const bounds=new THREE.Box3().setFromObject(object),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());const factor=targetSize/Math.max(size.x,size.y,size.z);object.scale.setScalar(factor);object.position.set(-center.x*factor,-bounds.min.y*factor,-center.z*factor);object.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;if(n.material){n.material.side=THREE.DoubleSide;n.material.needsUpdate=true;}}});return object;}
function setQuality(v){const q=quality[v==='auto'?(innerWidth<700?'medium':'high'):v]||quality.high;renderer.setPixelRatio(Math.min(devicePixelRatio,q[0]));renderer.shadowMap.enabled=q[1];renderer.shadowMap.type=THREE.PCFSoftShadowMap;camera.far=q[2];camera.updateProjectionMatrix();}
const hemi=new THREE.HemisphereLight(0xffe2b8,0x806044,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd49a,3);sun.position.set(-180,240,100);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-220,right:220,top:220,bottom:-220,near:1,far:600});sun.shadow.bias=-.00015;scene.add(sun);
const mats={sand:new THREE.MeshStandardMaterial({color:0xc9a16d,roughness:1}),stone:new THREE.MeshStandardMaterial({color:0xd9bd91,roughness:.92}),pale:new THREE.MeshStandardMaterial({color:0xe4cca5,roughness:.9}),worn:new THREE.MeshStandardMaterial({color:0xb99a70,roughness:1}),dark:new THREE.MeshStandardMaterial({color:0x51402e,roughness:1}),palm:new THREE.MeshStandardMaterial({color:0x56633b,roughness:1})};
function add(mesh,x,y,z){mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;}
function block(x,y,z,w,h,d,mat=mats.stone){return add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat),x,y,z);}
// Textura multiescala de arena creada localmente para evitar una superficie plana.
const sandCanvas=document.createElement('canvas');sandCanvas.width=sandCanvas.height=1024;
const sandCtx=sandCanvas.getContext('2d'),sandPixels=sandCtx.createImageData(1024,1024);
let sandSeed=98173;const sandRand=()=>{sandSeed=(sandSeed*1664525+1013904223)>>>0;return sandSeed/4294967296;};
const sandNoise=new Float32Array(1024*1024);for(let i=0;i<sandNoise.length;i++)sandNoise[i]=sandRand();
for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){const i=(y*1024+x)*4,n=sandNoise[y*1024+x],grain=(sandRand()-.5)*17,wave=Math.sin(y*.045+Math.sin(x*.018)*2)*3,v=Math.max(0,Math.min(255,190+(n-.5)*32+grain+wave));sandPixels.data[i]=v;sandPixels.data[i+1]=Math.max(0,v-27);sandPixels.data[i+2]=Math.max(0,v-61);sandPixels.data[i+3]=255;}
sandCtx.putImageData(sandPixels,0,0);const sandTexture=new THREE.CanvasTexture(sandCanvas);sandTexture.colorSpace=THREE.SRGBColorSpace;sandTexture.wrapS=sandTexture.wrapT=THREE.RepeatWrapping;sandTexture.repeat.set(28,28);sandTexture.anisotropy=renderer.capabilities.getMaxAnisotropy();
mats.sand.map=sandTexture;mats.sand.color.set(0xffffff);mats.sand.needsUpdate=true;
const terrainGeometry=new THREE.PlaneGeometry(2200,2200,180,180);const terrainPositions=terrainGeometry.attributes.position;for(let i=0;i<terrainPositions.count;i++){const x=terrainPositions.getX(i),z=terrainPositions.getY(i),distance=Math.hypot(x,z),amplitude=distance<260?0.35:1.6,height=(Math.sin(x*.012+Math.sin(z*.008)*1.8)+Math.sin(z*.021+x*.004)*.45)*amplitude;terrainPositions.setZ(i,height);}terrainGeometry.computeVertexNormals();const ground=add(new THREE.Mesh(terrainGeometry,mats.sand),0,-.16,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false;
function addPyramidModel(x,z,targetWidth,rotation=0){const model=pyramidAsset.clone(true);fitModel(model,targetWidth);model.position.x+=x;model.position.z+=z;model.rotation.y=rotation;scene.add(model);}
let pyramidAsset=null;
loadGLB('./assets/great-pyramid.glb',model=>{pyramidAsset=model;assetStatus.pyramid=true;addPyramidModel(0,-122,96,Math.PI/4);addPyramidModel(-82,-151,60,Math.PI/4);addPyramidModel(78,-160,50,Math.PI/4);addPyramidModel(-151,-211,28,Math.PI/4);addPyramidModel(145,-222,24,Math.PI/4);},()=>assetError('Gran Pirámide'));
// Escaneo fotogramétrico de la Esfinge, servido desde el propio sitio.
loadGLB('./assets/great-sphinx.glb',model=>{fitModel(model,15);model.position.x+=27;model.position.z-=54;model.rotation.y=Math.PI;scene.add(model);assetStatus.sphinx=true;},()=>assetError('Esfinge'));
// Modelos arqueológicos adicionales, descargados y servidos localmente.
loadGLB('./assets/karnak-column.glb',model=>{fitModel(model,10);model.position.set(500,0,-300);model.rotation.y=-Math.PI/2;scene.add(model);for(let i=0;i<8;i++){const a=i*Math.PI/4;const plinth=new THREE.Mesh(new THREE.BoxGeometry(3,.5,3),mats.worn);plinth.position.set(500+Math.cos(a)*12,.25,-300+Math.sin(a)*12);scene.add(plinth);}},()=>assetError('Columna de Karnak'));
loadGLB('./assets/abu-simbel.glb',model=>{fitModel(model,44);model.position.set(-500,0,-300);scene.add(model);},()=>assetError('Abu Simbel'));

for(let i=0;i<18;i++)block(-5,.08,-12-i*4,11,.16,2.5,mats.worn);
for(const side of [-1,1])for(let i=0;i<7;i++){const z=-18-i*5;block(side*13,1.8,z,1.5,3.6,1.5,mats.pale);block(side*13,3.75,z,2.1,.35,2.1,mats.worn);block(side*13,.25,z,2,.5,2,mats.worn);}
function palm(x,z,h=8){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28,.48,h,8),mats.worn);add(trunk,x,h/2,z);for(let i=0;i<9;i++){const a=i*Math.PI*2/9,fx=x+Math.cos(a)*h*.28,fz=z+Math.sin(a)*h*.28;const frond=new THREE.Mesh(new THREE.ConeGeometry(.42,h*.52,5),mats.palm);frond.rotation.z=Math.PI/2;frond.rotation.y=a;add(frond,fx,h*.92+Math.sin(a)*.35,fz);}}
for(const p of [[-34,18,8],[-43,27,7],[49,22,9],[57,30,7],[-58,4,6]])palm(...p);
let seed=7351;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const rockGeometry=new THREE.SphereGeometry(1,14,10);const rockPositions=rockGeometry.attributes.position;for(let i=0;i<rockPositions.count;i++){const x=rockPositions.getX(i),y=rockPositions.getY(i),z=rockPositions.getZ(i),k=1+.09*Math.sin(x*13.7+y*8.1+z*4.3)+.045*Math.sin(y*21+z*11);rockPositions.setXYZ(i,x*k,y*k,z*k);}rockGeometry.computeVertexNormals();for(let i=0;i<115;i++){const x=(random()-.5)*420,z=(random()-.5)*420;if(Math.abs(x)<8&&z>-35)continue;const scale=.2+random()*1.1,rock=new THREE.Mesh(rockGeometry,random()>.5?mats.worn:mats.stone);rock.scale.set(scale*(.8+random()*.6),scale*(.35+random()*.3),scale*(.8+random()*.5));rock.rotation.set(random(),random()*3,random());add(rock,x,scale*.18,z);}
const sunDisc=add(new THREE.Mesh(new THREE.SphereGeometry(9,24,16),new THREE.MeshBasicMaterial({color:0xffe0a1})),-250,145,-560);sunDisc.castShadow=false;sunDisc.receiveShadow=false;

const eraNames={predynastic:'PERÍODO PREDINÁSTICO',early:'PERÍODO TINITA',old:'IMPERIO ANTIGUO',first:'PRIMER PERÍODO INTERMEDIO',middle:'IMPERIO MEDIO',second:'SEGUNDO PERÍODO INTERMEDIO',new:'IMPERIO NUEVO',third:'TERCER PERÍODO INTERMEDIO',late:'PERÍODO TARDÍO',ptolemaic:'PERÍODO PTOLEMAICO',roman:'EGIPTO ROMANO'};
const eraNotes={predynastic:'Antes de los faraones: comunidades agrícolas y los primeros centros de poder del valle del Nilo.',early:'La unificación del Alto y Bajo Egipto dio comienzo a la primera etapa dinástica.',old:'La época de las grandes pirámides. Guiza fue una necrópolis real de la IV dinastía.',first:'Una etapa de fragmentación política y transformación regional.',middle:'Reunificación del país, expansión administrativa y florecimiento artístico.',second:'Dinastías rivales y presencia de gobernantes hicsos en el delta oriental.',new:'La gran era imperial: templos monumentales, expediciones y faraones poderosos.',third:'Fragmentación del poder y nuevas dinastías en el valle del Nilo.',late:'Renovación cultural y sucesivas dinastías locales y extranjeras.',ptolemaic:'Egipto bajo la dinastía de los Ptolomeos, con capital en Alejandría.',roman:'Egipto se convirtió en una provincia del Imperio romano.'};
let activeMode='explore',activeEra='old';
let currentDestination='giza';
const destinations={
 giza:{name:'Gran Pirámide de Guiza',position:[0,2,-91],look:[0,8,-122],place:'GRAN PIRÁMIDE · GUIZA'},
 sphinx:{name:'Gran Esfinge de Guiza',position:[27,2,-24],look:[27,4,-54],place:'GRAN ESFINGE · GUIZA'},
 karnak:{name:'Columna del templo de Karnak',position:[500,2,-276],look:[500,5,-300],place:'KARNAK · LUXOR'},
 abu:{name:'Templo de Abu Simbel',position:[-500,2,-245],look:[-500,8,-300],place:'ABU SIMBEL · NUBIA'}
};
function travelToDestination(id){const d=destinations[id];if(!d)return;currentDestination=id;camera.position.set(...d.position);camera.lookAt(...d.look);camera.rotation.order='YXZ';$('#place').textContent=d.place;$('#destination-panel').classList.add('hidden');$('#destination-select').value=id;$('#objective').textContent='Has viajado a '+d.name+'. Explora el entorno y acércate al monumento.';}
$('#destination-go').addEventListener('click',()=>travelToDestination($('#destination-select').value));
$('#destinations').addEventListener('click',()=>$('#destination-panel').classList.toggle('hidden'));

function updateEra(){activeEra=$('#era').value;$('#period').textContent=eraNames[activeEra];if(activeMode==='guided')$('#objective').textContent=eraNotes[activeEra];}
function updateMode(){activeMode=$('#mode').value;const messages={explore:'Explora a tu ritmo. Acércate a la Esfinge y a las pirámides para observar sus detalles.',guided:eraNotes[activeEra],adventure:'Misión: encuentra los tres hitos de la meseta — la Gran Pirámide, la Esfinge y el templo.'};$('#objective').textContent=messages[activeMode];}
$('#era').addEventListener('change',updateEra);$('#mode').addEventListener('change',updateMode);$('#quality').addEventListener('change',e=>setQuality(e.target.value));setQuality($('#quality').value);
$('#start').addEventListener('click',()=>{$('#welcome').classList.add('hidden');$('#hud').classList.remove('hidden');updateEra();updateMode();if(innerWidth>700)pointer.lock();});
$('#menu').addEventListener('click',()=>{$('#welcome').classList.remove('hidden');$('#hud').classList.add('hidden');pointer.unlock();});
$('#help').addEventListener('click',()=>$('#controls').classList.toggle('hidden'));
renderer.domElement.addEventListener('click',()=>{if($('#welcome').classList.contains('hidden')&&innerWidth>700&&!pointer.isLocked&&!renderer.xr.isPresenting)pointer.lock();});
pointer.addEventListener('lock',()=>$('#controls').classList.add('hidden'));
const vrButton=VRButton.createButton(renderer);vrButton.classList.add('glass','vr-native');vrButton.textContent='◈ ENTRAR EN VR';$('#vr').replaceWith(vrButton);
const keys={};window.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});window.addEventListener('keyup',e=>keys[e.code]=false);window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
const touchMove={forward:false,back:false,left:false,right:false};
// Evita que Android abra el menú contextual al mantener pulsados los controles táctiles.
for(const el of [canvas,$('.mobile-pad'),$('#look-zone')])el?.addEventListener('contextmenu',e=>e.preventDefault());
document.querySelectorAll('[data-move]').forEach(btn=>{btn.addEventListener('contextmenu',e=>e.preventDefault());const key=btn.dataset.move;const down=e=>{e.preventDefault();touchMove[key]=true;};const up=e=>{e.preventDefault();touchMove[key]=false;};btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);});
let touchX=0,touchY=0,touching=false;
$('#look-zone').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;touching=true;touchX=e.clientX;touchY=e.clientY;$('#look-zone').setPointerCapture(e.pointerId);});
$('#look-zone').addEventListener('pointermove',e=>{if(!touching)return;const dx=e.clientX-touchX,dy=e.clientY-touchY;touchX=e.clientX;touchY=e.clientY;camera.rotation.order='YXZ';camera.rotation.y-=dx*.004;camera.rotation.x=Math.max(-1.35,Math.min(1.35,camera.rotation.x-dy*.004));});
$('#look-zone').addEventListener('pointerup',()=>touching=false);$('#look-zone').addEventListener('pointercancel',()=>touching=false);
const clock=new THREE.Clock(),direction=new THREE.Vector3(),forward=new THREE.Vector3(),right=new THREE.Vector3();
function move(dt){const speed=(keys.ShiftLeft||keys.ShiftRight?19:9)*dt;const f=keys.KeyW||keys.ArrowUp||touchMove.forward?1:0,b=keys.KeyS||keys.ArrowDown||touchMove.back?1:0,l=keys.KeyA||keys.ArrowLeft||touchMove.left?1:0,r=keys.KeyD||keys.ArrowRight||touchMove.right?1:0;if(!(f||b||l||r))return;camera.getWorldDirection(forward);forward.y=0;forward.normalize();right.crossVectors(forward,camera.up).normalize();direction.set(0,0,0).addScaledVector(forward,f-b).addScaledVector(right,r-l).normalize();camera.position.addScaledVector(direction,speed);camera.position.y=2;camera.position.x=THREE.MathUtils.clamp(camera.position.x,-650,650);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-650,110);}
function animate(){const dt=Math.min(clock.getDelta(),.05);if(!renderer.xr.isPresenting)move(dt);const ds=camera.position.distanceTo(new THREE.Vector3(27,2,-54)),dp=camera.position.distanceTo(new THREE.Vector3(0,2,-122));if(activeMode==='adventure'){const count=(ds<18?1:0)+(dp<24?1:0)+(camera.position.z< -95?1:0);$('#objective').textContent=count>=3?'Misión completada: has explorado los tres hitos de Guiza.':'Misión: descubre los tres hitos de la meseta · '+count+'/3';}else if(activeMode==='explore'&&(currentDestination==='giza'||currentDestination==='sphinx'))$('#place').textContent=ds<22?'LA GRAN ESFINGE':dp<50?'LAS GRANDES PIRÁMIDES':'MESETA DE GUIZA';renderer.render(scene,camera);}
renderer.setAnimationLoop(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);setQuality($('#quality').value);});
$('#support').textContent='VR requiere navegador y visor compatibles con WebXR y conexión HTTPS. Modelos 3D locales: Gran Pirámide (Innerscene, CC0) y Esfinge (Scan the World / Zenodo, CC BY-NC-SA 4.0).';
