import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const $=s=>document.querySelector(s), canvas=$('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.xr.enabled=true;renderer.localClippingEnabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.setSize(innerWidth,innerHeight);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xb9cbd0);scene.fog=new THREE.FogExp2(0xc8b995,.00055);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,4500);camera.rotation.order='YXZ';camera.position.set(350,2,1000);camera.lookAt(-180,4,210);
const pointer=new PointerLockControls(camera,renderer.domElement);scene.add(camera);
const quality={low:[1,false,2400,512],medium:[1.1,true,3200,768],high:[1.4,true,4000,1024],ultra:[1.75,true,4500,2048]};
const gltfLoader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const assetStatus={khufu:false,khafre:false,menkaure:false,sphinx:false};
function assetError(name){console.error('No se pudo cargar el modelo local:',name);const support=$('#support');if(support)support.textContent='Error al cargar el modelo '+name+'. La publicación no contiene el recurso 3D esperado.';}
function loadGLB(url,onReady,onError){gltfLoader.load(url,g=>onReady(g.scene),undefined,e=>{console.warn('No se pudo cargar el modelo 3D:',url,e);onError?.(e);});}
function fitModel(object,targetSize){const bounds=new THREE.Box3().setFromObject(object),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());const factor=targetSize/Math.max(size.x,size.y,size.z);object.scale.setScalar(factor);object.position.set(-center.x*factor,-bounds.min.y*factor,-center.z*factor);object.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;if(n.material){const wasArray=Array.isArray(n.material),materials=wasArray?n.material:[n.material];const updated=materials.map(material=>{material.side=THREE.DoubleSide;material.needsUpdate=true;return material;});n.material=wasArray?updated:updated[0];}}});return object;}
function setQuality(v){const q=quality[v==='auto'?(innerWidth<700?'medium':'high'):v]||quality.medium;renderer.setPixelRatio(Math.min(devicePixelRatio,q[0]));renderer.shadowMap.enabled=q[1];renderer.shadowMap.type=THREE.PCFSoftShadowMap;sun.shadow.mapSize.set(q[3],q[3]);sun.shadow.needsUpdate=true;camera.far=q[2];camera.updateProjectionMatrix();}
const hemi=new THREE.HemisphereLight(0xdce9ed,0x76604a,1.55);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdfb0,3.8);sun.position.set(-650,520,250);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-1100,right:1100,top:1100,bottom:-1100,near:1,far:1800});sun.shadow.bias=-.00015;scene.add(sun);
const mats={sand:new THREE.MeshStandardMaterial({color:0xc9a16d,roughness:1}),stone:new THREE.MeshStandardMaterial({color:0xd9bd91,roughness:.92}),pale:new THREE.MeshStandardMaterial({color:0xe4cca5,roughness:.9}),worn:new THREE.MeshStandardMaterial({color:0xb99a70,roughness:1}),dark:new THREE.MeshStandardMaterial({color:0x51402e,roughness:1}),palm:new THREE.MeshStandardMaterial({color:0x56633b,roughness:1}),granite:new THREE.MeshStandardMaterial({color:0x766b5c,roughness:.88}),brick:new THREE.MeshStandardMaterial({color:0x98724e,roughness:1})};
function add(mesh,x,y,z){mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;}
function block(x,y,z,w,h,d,mat=mats.stone){return add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat),x,y,z);}
// Textura multiescala de arena creada localmente para evitar una superficie plana.
const sandCanvas=document.createElement('canvas');sandCanvas.width=sandCanvas.height=1024;
const sandCtx=sandCanvas.getContext('2d'),sandPixels=sandCtx.createImageData(1024,1024);
let sandSeed=98173;const sandRand=()=>{sandSeed=(sandSeed*1664525+1013904223)>>>0;return sandSeed/4294967296;};
const sandNoise=new Float32Array(1024*1024);for(let i=0;i<sandNoise.length;i++)sandNoise[i]=sandRand();
for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){const i=(y*1024+x)*4,n=sandNoise[y*1024+x],grain=(sandRand()-.5)*17,wave=Math.sin(y*.045+Math.sin(x*.018)*2)*3,v=Math.max(0,Math.min(255,190+(n-.5)*32+grain+wave));sandPixels.data[i]=v;sandPixels.data[i+1]=Math.max(0,v-27);sandPixels.data[i+2]=Math.max(0,v-61);sandPixels.data[i+3]=255;}
sandCtx.putImageData(sandPixels,0,0);const sandTexture=new THREE.CanvasTexture(sandCanvas);sandTexture.colorSpace=THREE.SRGBColorSpace;sandTexture.wrapS=sandTexture.wrapT=THREE.RepeatWrapping;sandTexture.repeat.set(54,54);sandTexture.anisotropy=renderer.capabilities.getMaxAnisotropy();
mats.sand.map=sandTexture;mats.sand.bumpMap=sandTexture;mats.sand.bumpScale=.22;mats.sand.color.set(0xffffff);mats.sand.needsUpdate=true;
const stoneCanvas=document.createElement('canvas');stoneCanvas.width=stoneCanvas.height=512;
const stoneCtx=stoneCanvas.getContext('2d');stoneCtx.fillStyle='#cbb894';stoneCtx.fillRect(0,0,512,512);
let stoneSeed=4421;const stoneRand=()=>{stoneSeed=(stoneSeed*1664525+1013904223)>>>0;return stoneSeed/4294967296;};
for(let row=0;row<8;row++)for(let col=0;col<4;col++){const x=col*128+(row%2)*18,y=row*64,w=128,h=64,tone=176+Math.floor(stoneRand()*38);stoneCtx.fillStyle='rgb('+tone+','+(tone-16)+','+(tone-42)+')';stoneCtx.fillRect(x+1,y+1,w-2,h-2);stoneCtx.strokeStyle='rgba(78,61,42,.35)';stoneCtx.lineWidth=2;stoneCtx.strokeRect(x+1,y+1,w-2,h-2);for(let n=0;n<65;n++){stoneCtx.fillStyle='rgba(80,61,42,'+(stoneRand()*.09)+')';stoneCtx.fillRect(x+stoneRand()*w,y+stoneRand()*h,1+stoneRand()*3,1+stoneRand()*2);}}
const stoneTexture=new THREE.CanvasTexture(stoneCanvas);stoneTexture.colorSpace=THREE.SRGBColorSpace;stoneTexture.wrapS=stoneTexture.wrapT=THREE.RepeatWrapping;stoneTexture.repeat.set(2,2);stoneTexture.anisotropy=renderer.capabilities.getMaxAnisotropy();
for(const material of [mats.stone,mats.pale,mats.worn,mats.granite,mats.brick]){material.map=stoneTexture;material.bumpMap=stoneTexture;material.bumpScale=material===mats.granite?.28:.16;material.needsUpdate=true;}

const terrainGeometry=new THREE.PlaneGeometry(4200,4200,480,480);const terrainPositions=terrainGeometry.attributes.position;for(let i=0;i<terrainPositions.count;i++){const x=terrainPositions.getX(i),z=terrainPositions.getY(i),edge=Math.max(Math.abs(x+140),Math.abs(z-240)),plateau=THREE.MathUtils.smoothstep(1050-edge,0,360),noise=Math.sin(x*.012+Math.sin(z*.008)*1.8)*1.8+Math.sin(z*.021+x*.004)*.8+Math.sin(x*.045+z*.027)*.35,height=plateau*1.65+noise*.42+Math.sin(x*.0035+z*.002)*.65;terrainPositions.setZ(i,height);}terrainGeometry.computeVertexNormals();const ground=add(new THREE.Mesh(terrainGeometry,mats.sand),0,-.16,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false;
// Escaneos fotogramétricos independientes de las tres pirámides de Guiza.
// Transformaciones publicadas por el proyecto Inside Ancient Egypt; unidades finales en metros.
function placePyramidScan(source,spec){
 const inner=source.clone(true);
 const alignment=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...spec.up).normalize(),new THREE.Vector3(0,1,0));
 inner.quaternion.copy(alignment);
 inner.position.copy(new THREE.Vector3(...spec.centre).applyQuaternion(alignment).negate());
 inner.traverse(node=>{if(!node.isMesh)return;node.castShadow=true;node.receiveShadow=true;const wasArray=Array.isArray(node.material),materials=wasArray?node.material:[node.material];const planes=[new THREE.Plane(new THREE.Vector3(0,1,0),.3),new THREE.Plane(new THREE.Vector3(-1,0,0),spec.at[0]+spec.radius),new THREE.Plane(new THREE.Vector3(1,0,0),-spec.at[0]+spec.radius),new THREE.Plane(new THREE.Vector3(0,0,-1),spec.at[2]+spec.radius),new THREE.Plane(new THREE.Vector3(0,0,1),-spec.at[2]+spec.radius)];const updated=materials.map(material=>{const copy=material.clone();copy.side=THREE.DoubleSide;copy.metalness=0;copy.roughness=1;copy.clippingPlanes=planes;copy.clipShadows=true;copy.needsUpdate=true;return copy;});node.material=wasArray?updated:updated[0];});
 const turn=new THREE.Group();turn.rotation.y=spec.rotation||0;turn.add(inner);
 const positioned=new THREE.Group();positioned.scale.setScalar(spec.scale);positioned.position.set(...spec.at);positioned.add(turn);scene.add(positioned);
}
const pyramidScans=[
 {file:'khufu-photogrammetry.glb',name:'Pirámide de Keops',at:[0,0,-122],centre:[2.8575,-1.4538,.4399],up:[-.0305,.9991,.0306],scale:123.23,radius:124,rotation:0,key:'khufu'},
 {file:'khafre-photogrammetry.glb',name:'Pirámide de Kefrén',at:[-322,0,218],centre:[-1.1176,1.1068,1.5344],up:[-.0389,.9987,.0337],scale:132.36,radius:117,rotation:-.7168,key:'khafre'},
 {file:'menkaure-photogrammetry.glb',name:'Pirámide de Micerino',at:[-588,0,620],centre:[-26.7574,9.7189,4.8773],up:[.0095,.9999,.0086],scale:1.2869,radius:61,rotation:1.5734,key:'menkaure'}
];
for(const spec of pyramidScans)loadGLB('./assets/'+spec.file,model=>{placePyramidScan(model,spec);assetStatus[spec.key]=true;},()=>assetError(spec.name));
// Escaneo fotogramétrico de la Esfinge, servido desde el propio sitio.
loadGLB('./assets/great-sphinx.glb',model=>{fitModel(model,73);model.position.x+=300;model.position.z+=308;model.rotation.y=Math.PI;scene.add(model);assetStatus.sphinx=true;},()=>assetError('Esfinge'));
// Modelos arqueológicos adicionales, descargados y servidos localmente.
loadGLB('./assets/karnak-column.glb',model=>{fitModel(model,12);for(let row=0;row<5;row++)for(let col=0;col<5;col++){const instance=model.clone(true);instance.position.set(1450+(col-2)*9,0,-500+(row-2)*9);instance.rotation.y=-Math.PI/2;scene.add(instance);const plinth=new THREE.Mesh(new THREE.BoxGeometry(4,.6,4),mats.worn);plinth.position.set(1450+(col-2)*9,.3,-500+(row-2)*9);scene.add(plinth);}},()=>assetError('Columna de Karnak'));
loadGLB('./assets/abu-simbel.glb',model=>{fitModel(model,65);model.position.set(-1450,0,-500);scene.add(model);},()=>assetError('Abu Simbel'));

for(let i=0;i<18;i++)block(-5,.08,-12-i*4,11,.16,2.5,mats.worn);
for(const side of [-1,1])for(let i=0;i<7;i++){const z=-18-i*5;block(side*13,1.8,z,1.5,3.6,1.5,mats.pale);block(side*13,3.75,z,2.1,.35,2.1,mats.worn);block(side*13,.25,z,2,.5,2,mats.worn);}
function palm(x,z,h=8){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28,.48,h,8),mats.worn);add(trunk,x,h/2,z);for(let i=0;i<9;i++){const a=i*Math.PI*2/9,fx=x+Math.cos(a)*h*.28,fz=z+Math.sin(a)*h*.28;const frond=new THREE.Mesh(new THREE.ConeGeometry(.42,h*.52,5),mats.palm);frond.rotation.z=Math.PI/2;frond.rotation.y=a;add(frond,fx,h*.92+Math.sin(a)*.35,fz);}}
for(const p of [[820,250,10],[850,280,9],[880,310,9],[910,340,8],[940,370,9],[970,400,8],[1000,430,9],[1030,460,8],[1060,490,9],[1090,520,8]])palm(...p);
let seed=7351;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const rockGeometry=new THREE.IcosahedronGeometry(1,2);const rockPositions=rockGeometry.attributes.position;for(let i=0;i<rockPositions.count;i++){const x=rockPositions.getX(i),y=rockPositions.getY(i),z=rockPositions.getZ(i),k=1+.09*Math.sin(x*13.7+y*8.1+z*4.3)+.045*Math.sin(y*21+z*11);rockPositions.setXYZ(i,x*k,y*k,z*k);}rockGeometry.computeVertexNormals();const rockInstances=new THREE.InstancedMesh(rockGeometry,mats.worn,1450),rockDummy=new THREE.Object3D(),rockColor=new THREE.Color();for(let i=0;i<1450;i++){const x=(random()-.5)*1650-120,z=(random()-.5)*1650+250;if(Math.abs(x)<130&&z>-250&&z<10)continue;const scale=.12+random()*2.8;rockDummy.position.set(x,.55+scale*.18,z);rockDummy.scale.set(scale*(.8+random()*.6),scale*(.25+random()*.42),scale*(.8+random()*.5));rockDummy.rotation.set(random(),random()*3,random());rockDummy.updateMatrix();rockInstances.setMatrixAt(i,rockDummy.matrix);rockColor.setHex(random()>.5?0x9f805b:0xc2a47a);rockInstances.setColorAt(i,rockColor);}rockInstances.instanceMatrix.needsUpdate=true;if(rockInstances.instanceColor)rockInstances.instanceColor.needsUpdate=true;add(rockInstances,0,0,0);

// Reconstrucción ambiental ampliada de la necrópolis de Guiza.
// Las posiciones de las tres pirámides principales siguen las coordenadas del yacimiento; las estructuras auxiliares son reconstrucciones interpretativas.
function buildCauseway(ax,az,bx,bz,width=8){
 const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz),angle=Math.atan2(dx,dz),count=Math.ceil(length/7),dummy=new THREE.Object3D();
 const floor=new THREE.InstancedMesh(new THREE.BoxGeometry(width,.5,7.2),mats.pale,count);
 const wall=new THREE.InstancedMesh(new THREE.BoxGeometry(1.6,2.2,7.2),mats.worn,count*2);
 for(let i=0;i<count;i++){const t=(i+.5)/count,x=ax+dx*t,z=az+dz*t;dummy.position.set(x,.82,z);dummy.rotation.set(0,angle,0);dummy.updateMatrix();floor.setMatrixAt(i,dummy.matrix);
  for(const side of [-1,1]){const n=i*2+(side===1?1:0);dummy.position.set(x+Math.cos(angle)*side*(width/2+0.5),1.92,z-Math.sin(angle)*side*(width/2+0.5));dummy.updateMatrix();wall.setMatrixAt(n,dummy.matrix);}
 }
 floor.castShadow=true;floor.receiveShadow=true;wall.castShadow=true;wall.receiveShadow=true;floor.instanceMatrix.needsUpdate=true;wall.instanceMatrix.needsUpdate=true;scene.add(floor,wall);
}
function buildTemple(cx,cz,w,d,variant='mortuary'){
 block(cx,.35,cz,w+8,.7,d+8,mats.worn);
 block(cx,.85,cz,w,.35,d,mats.granite);
 const wallH=variant==='valley'?8:6.5,th=3;
 block(cx-wallH*0,.85+wallH/2,cz-d/2+th/2,w,wallH,th,mats.stone);
 const gateWidth=variant==='valley'?13:11;block(cx-(w-gateWidth)/4,.85+wallH/2,cz+d/2-th/2,(w-gateWidth)/2,wallH,th,mats.stone);block(cx+(w-gateWidth)/4,.85+wallH/2,cz+d/2-th/2,(w-gateWidth)/2,wallH,th,mats.stone);block(cx,.85+wallH-.55,cz+d/2-th/2,gateWidth,.9,th,mats.granite);
 block(cx-w/2+th/2,.85+wallH/2,cz,th,wallH,d,mats.stone);
 block(cx+w/2-th/2,.85+wallH/2,cz-d*.22,th,wallH,d*.56,mats.stone);
 // Pórtico monumental y dintel de granito.
 for(const side of [-1,1]){const tower=block(cx+side*w*.22,wallH/2+1,cz+d/2+2,w*.16,wallH+2,5,mats.worn);tower.rotation.z=side*.035;}
 block(cx,.85+wallH+1,cz+d/2+2,w*.49,2.2,5,mats.granite);
 // Sala hipóstila abierta: basas, fustes y capiteles de piedra.
 const shaft=new THREE.CylinderGeometry(1.05,1.32,wallH-1,12),capital=new THREE.CylinderGeometry(1.8,1.25,1.5,12),base=new THREE.CylinderGeometry(1.55,1.55,.7,12);
 const rows=variant==='valley'?3:2,cols=variant==='valley'?4:5;
 for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){
  const x=cx+(col-(cols-1)/2)*Math.min(10,w/(cols+1)),z=cz+(r-(rows-1)/2)*Math.min(10,d/(rows+1));
  const b=new THREE.Mesh(base,mats.granite);b.position.set(x,1.35,z);add(b,x,1.35,z);
  const s=new THREE.Mesh(shaft,mats.pale);add(s,x,1.35+(wallH-1)/2,z);
  const cap=new THREE.Mesh(capital,mats.pale);add(cap,x,1.35+(wallH-1)+.75,z);
 }
 // Zócalos y bandas de sillería en los muros.
 for(let y=2.1;y<wallH;y+=1.55){block(cx,y,cz-d/2+th+.1,w-8,.13,.2,mats.worn);block(cx,y,cz+d/2-th-.1,w-8,.13,.2,mats.worn);}
 // Patio delantero con losas y dos estatuas sedentes esquemáticas.
 for(let i=0;i<8;i++){const slab=new THREE.Mesh(new THREE.BoxGeometry(4,.18,4),mats.pale);add(slab,cx-w*.38+i*(w*.76/7),.64,cz+d/2+13);}
 for(const side of [-1,1]){
  const seat=block(cx+side*w*.31,1.5,cz+d/2+18,3,3,3,mats.granite);
  const torso=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.35,4.5,8),mats.worn);add(torso,cx+side*w*.31,5,cz+d/2+18);
  const head=new THREE.Mesh(new THREE.SphereGeometry(1.1,12,10),mats.worn);add(head,cx+side*w*.31,7.8,cz+d/2+18);
 }
}
function createMastabaFrustum(){
 const g=new THREE.BufferGeometry(),v=[-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5,-.43,1,-.43,.43,1,-.43,.43,1,.43,-.43,1,.43];
 g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
 g.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]);g.computeVertexNormals();return g;
}
function buildMastabaFields(){
 const clusters=[{x:-245,z:-135,rows:5,cols:7,sx:17,sz:13},{x:175,z:-140,rows:4,cols:6,sx:16,sz:13},{x:-775,z:575,rows:4,cols:6,sx:16,sz:13},{x:-420,z:355,rows:3,cols:5,sx:17,sz:13}];
 const items=[];for(const c of clusters)for(let r=0;r<c.rows;r++)for(let col=0;col<c.cols;col++){const w=9+(r*col%4)*1.4,d=6.5+(col%3)*.8,h=3.1+(r%3)*.65;items.push({x:c.x+(col-(c.cols-1)/2)*c.sx,z:c.z+(r-(c.rows-1)/2)*c.sz,w,d,h,rot:(r+col)%2?Math.PI/2:0});}
 const body=new THREE.InstancedMesh(createMastabaFrustum(),mats.worn,items.length),plinth=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.42,1),mats.granite,items.length),cap=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.22,1),mats.pale,items.length),door=new THREE.InstancedMesh(new THREE.BoxGeometry(1.15,1.55,.16),mats.dark,items.length),jamb=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,1.9,.35),mats.pale,items.length*2),lintel=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,.24,.38),mats.granite,items.length);
 const temp=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
 items.forEach((p,i)=>{
  temp.position.set(p.x,1.0,p.z);temp.rotation.set(0,p.rot,0);temp.scale.set(p.w,p.h,p.d);temp.updateMatrix();body.setMatrixAt(i,temp.matrix);
  temp.position.set(p.x,.79,p.z);temp.scale.set(p.w*1.08,.42,p.d*1.08);temp.updateMatrix();plinth.setMatrixAt(i,temp.matrix);
  temp.position.set(p.x,p.h+1.11,p.z);temp.scale.set(p.w*.9,.22,p.d*.9);temp.updateMatrix();cap.setMatrixAt(i,temp.matrix);
  const front=new THREE.Vector3(0,0,p.d*.51).applyAxisAngle(up,p.rot),centerX=p.x+front.x,centerZ=p.z+front.z;
  temp.position.set(centerX,p.h*.35+1.0,centerZ);temp.rotation.set(0,p.rot,0);temp.scale.set(1,1,1);temp.updateMatrix();door.setMatrixAt(i,temp.matrix);
  for(const side of [-1,1]){const offset=new THREE.Vector3(side*.78,0,p.d*.51).applyAxisAngle(up,p.rot);temp.position.set(p.x+offset.x,p.h*.35+1.0,p.z+offset.z);temp.scale.set(1,1,1);temp.updateMatrix();jamb.setMatrixAt(i*2+(side===1?1:0),temp.matrix);}
  temp.position.set(centerX,p.h*.35+2.02,centerZ);temp.scale.set(1,1,1);temp.updateMatrix();lintel.setMatrixAt(i,temp.matrix);
 });
 for(const mesh of [body,plinth,cap,door,jamb,lintel]){mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);}
}
function buildQuarry(cx,cz,w,d){
 // Cantera abierta con frentes escalonados, huellas de extracción y bloques abandonados.
 block(cx,-1.2,cz,w,.5,d,mats.dark);
 for(let level=0;level<4;level++){const inset=level*5,h=2.5,y=level*2.35;block(cx-w/2+inset+w/2, y,cz-d/2+inset+1,w-inset*2,h,2,mats.worn);block(cx-w/2+inset+w/2,y,cz+d/2-inset-1,w-inset*2,h,2,mats.stone);block(cx-w/2+inset+1,y,cz,2,h,d-inset*2,mats.worn);block(cx+w/2-inset-1,y,cz,2,h,d-inset*2,mats.worn);}
 for(let i=0;i<20;i++){const b=block(cx+(Math.random()-.5)*w*.7,.6,cz+(Math.random()-.5)*d*.7,2+Math.random()*3,1+Math.random()*1.5,2+Math.random()*3,mats.pale);b.rotation.y=Math.random()*Math.PI;}
}
function buildGizaComplex(){
 // Templos funerarios y del valle, con patios, pórticos y salas de columnas.
 buildTemple(75,12,72,48,'mortuary');
 buildTemple(-160,220,82,58,'mortuary');
 buildTemple(250,432,82,62,'valley');
 buildTemple(-575,760,62,46,'valley');
 buildCauseway(-120,245,210,405,9);
 buildCauseway(90,45,210,390,7);
 buildCauseway(-555,790,-520,690,7);
 // Templo y recinto de la Esfinge.
 block(300,.55,366,66,1.1,54,mats.granite);
 for(const side of [-1,1]){block(300+side*32,4,366,3,7,54,mats.worn);block(300,4,366+side*26,66,7,3,mats.worn);}
 for(let i=0;i<7;i++){const col=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.4,6,12),mats.granite);add(col,276+i*8,4,366);}
 // Avenida ceremonial y bloques trabajados dispersos.
 buildCauseway(300,395,300,525,12);
 for(let i=0;i<14;i++){const z=395+i*8;for(const side of [-1,1]){const base=new THREE.Mesh(new THREE.BoxGeometry(3,.55,3),mats.worn);add(base,300+side*11,.3,z);const sphinx=new THREE.Mesh(new THREE.SphereGeometry(1.3,12,10),mats.pale);sphinx.scale.set(1.9,.8,1);add(sphinx,300+side*11,1.3,z);}}
 buildMastabaFields();
 buildQuarry(-430,-210,155,115);
 // Poblado de trabajadores al pie de la meseta: recintos de adobe, patios y almacenes.
 for(let r=0;r<4;r++)for(let col=0;col<6;col++){
  const x=-940+col*24,z=790+r*21,w=18,d=14;
  block(x,.9,z-d/2,w,1.8,1.2,mats.brick);block(x,.9,z+d/2,w,1.8,1.2,mats.brick);
  block(x-w/2,.9,z,1.2,1.8,d,mats.brick);block(x+w/2,.9,z,1.2,1.8,d,mats.brick);
  block(x,.22,z,w*.72,.35,d*.72,mats.worn);
 }
}
buildGizaComplex();

const sunDisc=add(new THREE.Mesh(new THREE.SphereGeometry(12,24,16),new THREE.MeshBasicMaterial({color:0xffe4b7})),-950,430,-1250);sunDisc.castShadow=false;sunDisc.receiveShadow=false;

const eraNames={predynastic:'PERÍODO PREDINÁSTICO',early:'PERÍODO TINITA',old:'IMPERIO ANTIGUO',first:'PRIMER PERÍODO INTERMEDIO',middle:'IMPERIO MEDIO',second:'SEGUNDO PERÍODO INTERMEDIO',new:'IMPERIO NUEVO',third:'TERCER PERÍODO INTERMEDIO',late:'PERÍODO TARDÍO',ptolemaic:'PERÍODO PTOLEMAICO',roman:'EGIPTO ROMANO'};
const eraNotes={predynastic:'Antes de los faraones: comunidades agrícolas y los primeros centros de poder del valle del Nilo.',early:'La unificación del Alto y Bajo Egipto dio comienzo a la primera etapa dinástica.',old:'La época de las grandes pirámides. Guiza fue una necrópolis real de la IV dinastía.',first:'Una etapa de fragmentación política y transformación regional.',middle:'Reunificación del país, expansión administrativa y florecimiento artístico.',second:'Dinastías rivales y presencia de gobernantes hicsos en el delta oriental.',new:'La gran era imperial: templos monumentales, expediciones y faraones poderosos.',third:'Fragmentación del poder y nuevas dinastías en el valle del Nilo.',late:'Renovación cultural y sucesivas dinastías locales y extranjeras.',ptolemaic:'Egipto bajo la dinastía de los Ptolomeos, con capital en Alejandría.',roman:'Egipto se convirtió en una provincia del Imperio romano.'};
let activeMode='explore',activeEra='old';
let currentDestination='giza';
const destinations={
 giza:{name:'Gran Pirámide de Guiza',position:[0,2,-290],look:[0,42,-122],place:'GRAN PIRÁMIDE · GUIZA'},
 sphinx:{name:'Gran Esfinge de Guiza',position:[390,2,420],look:[300,7,308],place:'GRAN ESFINGE · GUIZA'},
 karnak:{name:'Complejo de Karnak',position:[1450,2,-565],look:[1450,10,-500],place:'KARNAK · LUXOR'},
 abu:{name:'Templo de Abu Simbel',position:[-1450,2,-610],look:[-1450,14,-500],place:'ABU SIMBEL · NUBIA'}
};
function travelToDestination(id){const d=destinations[id];if(!d)return;currentDestination=id;camera.rotation.order='YXZ';camera.position.set(...d.position);camera.lookAt(...d.look);$('#place').textContent=d.place;$('#destination-panel').classList.add('hidden');$('#destination-select').value=id;$('#objective').textContent='Has viajado a '+d.name+'. Explora el entorno y acércate al monumento.';}
$('#destination-go').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();travelToDestination($('#destination-select').value);});
$('#destinations').addEventListener('click',()=>{$('#controls').classList.add('hidden');$('#destination-panel').classList.toggle('hidden');});
document.addEventListener('pointerdown',e=>{if($('#destination-panel').classList.contains('hidden'))return;if(!$('#destination-panel').contains(e.target)&&!$('#destinations').contains(e.target))$('#destination-panel').classList.add('hidden');});

function updateEra(){activeEra=$('#era').value;$('#period').textContent=eraNames[activeEra];if(activeMode==='guided')$('#objective').textContent=eraNotes[activeEra];}
function updateMode(){activeMode=$('#mode').value;const messages={explore:'Explora a tu ritmo. Acércate a la Esfinge y a las pirámides para observar sus detalles.',guided:eraNotes[activeEra],adventure:'Misión: encuentra los tres hitos de la meseta — la Gran Pirámide, la Esfinge y el templo.'};$('#objective').textContent=messages[activeMode];}
$('#era').addEventListener('change',updateEra);$('#mode').addEventListener('change',updateMode);$('#quality').addEventListener('change',e=>setQuality(e.target.value));setQuality($('#quality').value);
$('#start').addEventListener('click',()=>{$('#welcome').classList.add('hidden');$('#hud').classList.remove('hidden');$('#destination-panel').classList.add('hidden');$('#controls').classList.add('hidden');updateEra();updateMode();if(innerWidth>700)pointer.lock();});
$('#menu').addEventListener('click',()=>{$('#destination-panel').classList.add('hidden');$('#controls').classList.add('hidden');$('#welcome').classList.remove('hidden');$('#hud').classList.add('hidden');pointer.unlock();});
$('#help').addEventListener('click',()=>{$('#destination-panel').classList.add('hidden');$('#controls').classList.toggle('hidden');});
renderer.domElement.addEventListener('click',()=>{if($('#welcome').classList.contains('hidden')&&innerWidth>700&&!pointer.isLocked&&!renderer.xr.isPresenting)pointer.lock();});
pointer.addEventListener('lock',()=>$('#controls').classList.add('hidden'));
const vrButton=VRButton.createButton(renderer);vrButton.classList.add('glass','vr-native');vrButton.textContent='VR';$('#vr').replaceWith(vrButton);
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
function move(dt){const speed=(keys.ShiftLeft||keys.ShiftRight?19:9)*dt;const f=keys.KeyW||keys.ArrowUp||touchMove.forward?1:0,b=keys.KeyS||keys.ArrowDown||touchMove.back?1:0,l=keys.KeyA||keys.ArrowLeft||touchMove.left?1:0,r=keys.KeyD||keys.ArrowRight||touchMove.right?1:0;if(!(f||b||l||r))return;camera.getWorldDirection(forward);forward.y=0;forward.normalize();right.crossVectors(forward,camera.up).normalize();direction.set(0,0,0).addScaledVector(forward,f-b).addScaledVector(right,r-l).normalize();camera.position.addScaledVector(direction,speed);camera.position.y=2;camera.position.x=THREE.MathUtils.clamp(camera.position.x,-1800,1800);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-1800,1600);}
function animate(){const dt=Math.min(clock.getDelta(),.05);if(!renderer.xr.isPresenting)move(dt);const ds=camera.position.distanceTo(new THREE.Vector3(300,2,308)),dp=camera.position.distanceTo(new THREE.Vector3(0,2,-122));if(activeMode==='adventure'){const count=(ds<18?1:0)+(dp<24?1:0)+(camera.position.z< -95?1:0);$('#objective').textContent=count>=3?'Misión completada: has explorado los tres hitos de Guiza.':'Misión: descubre los tres hitos de la meseta · '+count+'/3';}else if(activeMode==='explore'&&(currentDestination==='giza'||currentDestination==='sphinx'))$('#place').textContent=ds<22?'LA GRAN ESFINGE':dp<50?'LAS GRANDES PIRÁMIDES':'MESETA DE GUIZA';renderer.render(scene,camera);}
renderer.setAnimationLoop(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);setQuality($('#quality').value);});
$('#support').textContent='VR requiere navegador y visor compatibles con WebXR y conexión HTTPS. La escena carga escaneos fotogramétricos independientes de Keops, Kefrén y Micerino, además del modelo 3D de la Esfinge.';
