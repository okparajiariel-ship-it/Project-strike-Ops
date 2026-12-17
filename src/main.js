import * as THREE from "three";
import { createVanguardModel } from "./operators/vanguard.js";
import "./style.css";

const $ = id => document.getElementById(id);
const boot=$("boot"),hud=$("hud"),errorScreen=$("error-screen");
function showFatal(error){console.error("[Project Strike]",error);$("error-message").textContent=`${error?.name||"Error"}: ${error?.message||String(error)}\n${error?.stack||""}`;errorScreen.classList.remove("hidden");boot.classList.add("hidden");}
window.addEventListener("error",e=>{if(e.error)showFatal(e.error)});
window.addEventListener("unhandledrejection",e=>showFatal(e.reason));

try{
 const canvas=$("game");
 const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:"high-performance",failIfMajorPerformanceCaveat:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x9db9c6);scene.fog=new THREE.Fog(0x9db9c6,48,105);
 const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,140);camera.rotation.order="YXZ";
 scene.add(new THREE.HemisphereLight(0xd9efff,0x59604e,1.8));
 const sun=new THREE.DirectionalLight(0xffe2bd,2.1);sun.position.set(-12,22,10);scene.add(sun);
 const mat=(c,e=0,i=0,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:i,roughness:r,metalness:m});
 const groundMat=mat(0x64765e),roadMat=mat(0x424b50),wallMat=mat(0xc7c4b9),darkMat=mat(0x252e34),glassMat=new THREE.MeshStandardMaterial({color:0x6eabb9,metalness:.35,roughness:.16,transparent:true,opacity:.48}),woodMat=mat(0x76543b),leafMat=mat(0x315b3d),leaf2Mat=mat(0x477447),metalMat=mat(0x3a454b,.0,0,.42,.7),cyanMat=mat(0x20dfff,0x007c99,1.8),orangeMat=mat(0xffa45a,0x9c3500,1.5),warningMat=mat(0xffb12b,0xff6800,2.4),projectileMat=mat(0x7cecff,0x00bfff,3.2);
 function box(parent,w,h,d,x,y,z,material){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);parent.add(o);return o;}
 function cylinder(parent,rt,rb,h,x,y,z,material,segments=9){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);o.position.set(x,y,z);parent.add(o);return o;}
 const arena=new THREE.Group();scene.add(arena);
 box(arena,54,.25,54,0,-.18,0,groundMat);
 const road=box(arena,9,.04,48,0,-.035,0,roadMat);
 const grid=new THREE.GridHelper(54,27,0x8ba39a,0x71877e);grid.position.y=-.045;arena.add(grid);
 // Perimeter and simple training-sector structures
 for(let i=-1;i<=1;i++){box(arena,2.6,5,.8,i*13,2.5,-25,wallMat);box(arena,2.6,5,.8,i*13,2.5,25,wallMat);box(arena,.8,5,2.6,-25,2.5,i*13,wallMat);box(arena,.8,5,2.6,25,2.5,i*13,wallMat);}
 for(const [x,z] of [[-18,-17],[18,-17],[-18,17],[18,17],[-8,0],[8,0]]){box(arena,1.5,5,1.5,x,2.5,z,darkMat);box(arena,1.62,.12,1.62,x,4.8,z,cyanMat);}
 // Modern two-storey reference house: broad facade, glass openings, garage, warm interior
 const house=new THREE.Group();house.position.set(0,0,-14);scene.add(house);
 const houseBase=box(house,14,.35,11,0,.18,0,wallMat);
 box(house,14,.25,11,0,3.45,0,wallMat); // upper slab
 // ground floor side and rear walls, with open front doorway
 box(house,.35,3.25,11,-6.85,1.8,0,wallMat);box(house,.35,3.25,11,6.85,1.8,0,wallMat);box(house,14,3.25,.35,0,1.8,-5.35,wallMat);
 // front facade segments leave central entry opening and wide garage bay
 box(house,2.4,3.25,.35,-5.8,1.8,5.35,wallMat);box(house,2.2,3.25,.35,5.9,1.8,5.35,wallMat);
 box(house,3.1,.55,.35,-2.8,3.15,5.35,wallMat);box(house,3.1,.55,.35,2.8,3.15,5.35,wallMat);
 // garage opening and frame, large glazing
 box(house,4.5,.18,.22,-5.0,.12,5.48,darkMat);box(house,.18,2.9,.22,-7.1,1.55,5.48,darkMat);box(house,.18,2.9,.22,-2.9,1.55,5.48,darkMat);
 box(house,3.9,2.6,.08,-5,1.55,5.58,glassMat);
 // front entrance glass panels and frame
 box(house,.12,2.65,.12,-1.35,1.5,5.48,darkMat);box(house,.12,2.65,.12,1.35,1.5,5.48,darkMat);
 box(house,2.5,2.5,.07,0,1.55,5.52,glassMat);
 // upper storey walls and glass
 box(house,14,2.8,.35,0,4.95,-5.35,wallMat);box(house,14,2.8,.35,0,4.95,5.35,wallMat);
 box(house,.35,2.8,11,-6.85,4.95,0,wallMat);box(house,.35,2.8,11,6.85,4.95,0,wallMat);
 box(house,7.2,1.65,.08,-2.4,5.0,5.56,glassMat);box(house,5.1,1.65,.08,4.0,5.0,5.56,glassMat);
 box(house,14,.24,11,0,6.42,0,darkMat);box(house,14.5,.22,11.5,0,6.56,0,wallMat);
 // interior ground floor partitions, leave passages
 box(house,.16,2.8,3.2,-2.2,1.55,1.7,wallMat);box(house,4.1,2.8,.16,4.7,1.55,1.6,wallMat);
 // furniture / kitchen counter / sofa / table / staircase
 box(house,2.6,.65,1.0,-4.7,.55,1.8,mat(0x45515b));box(house,2.6,.65,.18,-4.7,.95,2.25,mat(0x68747c));
 box(house,1.8,.55,.9,3.8,.42,3.4,woodMat);cylinder(house,.07,.07,.75,3.2,.4,3.0,darkMat,8);
 box(house,2.4,.16,1.1,3.9,1.0,-1.4,woodMat);
 // staircase as stepped blocks, safe walkable visual
 for(let i=0;i<9;i++)box(house,2.0,.18,.55,5.0,.18+i*.25,2.6-i*.55,wallMat);
 // upper floor visible interior furnishings
 box(house,5,.18,3,2.8,3.72,1.6,woodMat);box(house,2.1,.65,1.2,2.8,4.12,1.6,mat(0x53606c));
 // warm practical lights
 for(const [x,y,z] of [[-4,2.7,0],[3,2.7,2],[0,5.9,0]]){const l=new THREE.PointLight(0xffc987,1.1,10);l.position.set(x,y,z);house.add(l);}
 // front steps / walkway
 box(arena,5,.12,2.6,0,-.02,-7.2,wallMat);
 // Tree clusters: low-poly trunks and animated foliage groups
 const trees=[];
 function makeTree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);cylinder(g,.22*s,.34*s,2.2*s,0,1.1*s,0,woodMat,7);const crown=new THREE.Group();cylinder(crown,0,.95*s,2.0*s,0,2.6*s,0,leafMat,7);const a=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05*s,1),leaf2Mat);a.position.set(.0,3.15*s,0);crown.add(a);g.add(crown);scene.add(g);trees.push({crown,phase:x*.3+z*.2});}
 for(const p of [[-19,-18,1.1],[-17,-7,.85],[-20,8,1.2],[-16,20,.9],[18,-20,1.1],[20,-5,.9],[18,13,1.15],[12,22,.8],[-9,-23,.8],[9,-23,.8]])makeTree(...p);
 // Bushes
 for(const [x,z] of [[-10,-20],[-12,-18],[10,-20],[12,-18],[-20,0],[20,2]]){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),leafMat);b.position.set(x,.55,z);b.scale.set(1.5,.8,1);scene.add(b);}
 // Damaged abandoned car in a corner
 const car=new THREE.Group();car.position.set(19,0,19);car.rotation.y=-.55;scene.add(car);
 box(car,4.2,.8,2.0,0,.85,0,metalMat);box(car,2.25,.85,1.65,-.1,1.55,0,mat(0x46545b));box(car,1.8,.72,.06,-.1,1.55,-.84,glassMat);
 box(car,.65,.5,.08,-1.35,1.0,-1.04,mat(0x20282d));box(car,.65,.5,.08,1.35,1.0,-1.04,mat(0x20282d));
 for(const x of [-1.35,1.35])for(const z of [-.85,.85]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.22,12),darkMat);w.rotation.z=Math.PI/2;w.position.set(x,.48,z);car.add(w);}
 box(car,.55,.12,.55,.5,2.0,.2,mat(0x6b3d2d)); // bent damaged panel
 // // Player — Vanguard operator model (modular Three.js geometry)
 const player=new THREE.Group();scene.add(player);
 player.add(createVanguardModel(THREE));
 player.position.set(0,0,8);
 // Drone squad: 10 staggered patrols around arena and house approach
 const drones=[],projectiles=[],droneGeo=new THREE.IcosahedronGeometry(.58,1),ringGeo=new THREE.TorusGeometry(.78,.035,6,20);
 function makeDrone(x,z,phase,index){const group=new THREE.Group(),shell=new THREE.Mesh(droneGeo,mat(0x344b5a)),core=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),orangeMat),ring=new THREE.Mesh(ringGeo,cyanMat);ring.rotation.x=Math.PI/2;group.add(shell,core,ring);
  for(const side of [-1,1]){const fin=new THREE.Mesh(new THREE.BoxGeometry(.85,.1,.22),darkMat);fin.position.x=side*.68;group.add(fin);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.07,6,6),cyanMat);lamp.position.x=side*.95;group.add(lamp);}
  const warning=new THREE.Mesh(new THREE.TorusGeometry(1.05,.11,6,20),warningMat);warning.rotation.x=Math.PI/2;warning.visible=false;group.add(warning);group.position.set(x,2.2,z);scene.add(group);
  drones.push({group,x,z,phase,index,tagged:false,cooldown:2.5+(index%5)*.55,warningTime:0,warning,core});}
 [[-10,-10],[-4,-18],[7,-20],[13,-9],[17,1],[12,11],[4,17],[-7,15],[-16,7],[-15,-4]].forEach((p,i)=>makeDrone(p[0],p[1],i*.83,i));
 const state={started:false,paused:false,failed:false,score:0,tags:0,yaw:0,pitch:0,view:"FPS",jumpVelocity:0,grounded:true,moveX:0,moveY:0,keys:new Set(),lastToast:0,integrity:100,shield:100,regenWait:0,damageFlash:0,sprintToggle:false,sliding:false,slideTime:0,slideVX:0,slideVZ:0};
 const clock=new THREE.Clock();let accumulator=0,simTime=0;const fixedStep=1/60;
 function toast(t){$("toast").textContent=t;state.lastToast=1.25;}
 function updateHud(){$("score").textContent=`SCORE ${String(state.score).padStart(4,"0")}`;$("target-count").textContent=`TAGS ${String(state.tags).padStart(2,"0")} / 10`;$("integrity-value").textContent=`${Math.ceil(state.integrity)}%`;$("shield-value").textContent=`${Math.ceil(state.shield)}%`;$("integrity-fill").style.width=`${state.integrity}%`;$("shield-fill").style.width=`${state.shield}%`;}
 function setView(v){state.view=v;player.visible=v==="TPS";$("view-button").textContent=v==="FPS"?"TPS":"FPS";}
 function tagTarget(){if(!state.started||state.paused||state.failed)return;const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(drones.filter(d=>!d.tagged).map(d=>d.group),true);if(!hits.length||hits[0].distance>35){toast("NO DRONE IN SIGHT");return;}let root=hits[0].object;while(root.parent&&!drones.some(d=>d.group===root))root=root.parent;const target=drones.find(d=>d.group===root);if(target&&!target.tagged){target.tagged=true;target.group.visible=false;state.score+=100;state.tags++;updateHud();toast(state.tags===10?"DRILL COMPLETE // 1000 POINTS":"+100 // DRONE TAGGED");}}
 function blocked(x,z){ // solid exterior boundaries and house walls; central front doorway remains open
  if(Math.abs(x)>24||Math.abs(z)>24)return true;
  const inside=x>-6.5&&x<6.5&&z>-5.0&&z<5.0; // local house coordinates after offset z=-14
  const hx=x,hz=z+14;
  if(hx>-7&&hx<7&&hz>-5.7&&hz<5.7){
   // Side and rear walls; front wall has an entrance between x=-1.35 and 1.35
   if(Math.abs(hx)>6.45||hz< -5.0)return true;
   if(hz>5.0&&!(Math.abs(hx)<1.35))return true;
   // partition walls, leaving passage openings
   if(Math.abs(hx+2.2)<.25&&hz>-.0&&hz<3.3)return true;
   if(Math.abs(hz-1.6)<.22&&hx>2.5&&hx<6.7)return true;
   // furniture collision
   if(hx> -6&&hx< -3.4&&hz>1.0&&hz<2.6)return true;
   if(hx>2.7&&hx<5.1&&hz>2.7&&hz<4.0)return true;
  }
  return false;
 }
 PROJECT STRIKE — VANGUARD SCALE PASS v0.4

1) Replace src/operators/vanguard.js with the included file. It uniformly scales the existing 2.15 m procedural Vanguard to approximately 1.9 m, retaining the feet-level pivot.

2) In src/main.js, inside updateCamera(dt), change the eye height and third-person framing as follows:

const low = state.sliding ? 0.78 : 0;
const eye = new THREE.Vector3(
  player.position.x,
  player.position.y + 1.58 - low,
  player.position.z
);

In the third-person branch, change:
  camera.fov = 68;
to:
  camera.fov = 64;

Change the desired camera offset from:
  .addScaledVector(forward, -3.85)
  .add(new THREE.Vector3(0, 0.82, 0));
to:
  .addScaledVector(forward, -3.15)
  .add(new THREE.Vector3(0, 0.68, 0));

Change the focus offset from:
  .addScaledVector(forward, 2.1)
  .add(new THREE.Vector3(0, -0.18, 0));
to:
  .addScaledVector(forward, 1.85)
  .add(new THREE.Vector3(0, -0.10, 0));

3) Optional but recommended: change projectile/player target and hit-check height from player.position.y + 1 to player.position.y + 0.95 in both spawnProjectile() and fixedUpdate(). This aligns the hit point with the new 1.9 m character.

4) The included src/style.css is an ADD-ON. Append it to the bottom of the existing stylesheet; do not replace the full file. It fixes portrait HUD number wrapping.

NOTES
- Existing player movement, jump, sprint, slide, FPS/TPS switching, drone tagging, pause, restart, and shield/integrity logic are retained.
- This is still a procedural model, not a skinned GLB. The uploaded Three.js archive confirms the project can later load a GLB with GLTFLoader and animate it with AnimationMixer.
- No paid 3D generation was run: the connected Vibedgames generation balance is $0.00, and a Meshy 7.1 text-to-3D generation is priced at $0.80.
 }
 function jump(){if(state.started&&!state.paused&&!state.failed&&state.grounded){state.sliding=false;player.scale.y=1;state.jumpVelocity=6.2;state.grounded=false;}}
 function slide(){if(!state.started||state.paused||state.failed||state.sliding||!state.grounded)return;const k=state.keys;const sprinting=state.sprintToggle||k.has("ShiftLeft")||k.has("ShiftRight")||Math.hypot(state.moveX,state.moveY)>.94;if(!sprinting){toast("SPRINT TO SLIDE");return;}const fx=Math.sin(state.yaw),fz=-Math.cos(state.yaw),rx=Math.cos(state.yaw),rz=Math.sin(state.yaw);let x=state.moveX,y=state.moveY;if(Math.hypot(x,y)<.1){x=0;y=1;}let dx=fx*y+rx*x,dz=fz*y+rz*x,l=Math.hypot(dx,dz)||1;state.slideVX=dx/l*12;state.slideVZ=dz/l*12;state.slideTime=.72;state.sliding=true;player.scale.y=.62;toast("SLIDE");}
 function updateCamera(dt) {
  const low = state.sliding ? 0.82 : 0;
  const eye = new THREE.Vector3(
    player.position.x,
    player.position.y + 1.62 - low,
    player.position.z
  );
  const forward = new THREE.Vector3(
    Math.sin(state.yaw), 0, -Math.cos(state.yaw)
  );

  if (state.view === "FPS") {
    camera.fov = 76;
    camera.position.copy(eye);
    camera.rotation.set(state.pitch, state.yaw, 0);
  } else {
    camera.fov = 68;

    const desired = eye.clone()
      .addScaledVector(forward, -3.85)
      .add(new THREE.Vector3(0, 0.82, 0));

    camera.position.lerp(desired, 1 - Math.pow(0.001, dt));

    const focus = eye.clone()
      .addScaledVector(forward, 2.1)
      .add(new THREE.Vector3(0, -0.18, 0));

    camera.lookAt(focus);
  }

  camera.updateProjectionMatrix();
 }
 function spawnProjectile(d){const start=d.group.position.clone(),target=new THREE.Vector3(player.position.x,player.position.y+1,player.position.z),direction=target.sub(start).normalize(),mesh=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),projectileMat);mesh.position.copy(start);scene.add(mesh);projectiles.push({mesh,velocity:direction.multiplyScalar(8.5),life:4});}
 function takeDamage(amount){if(state.failed)return;let rem=amount;if(state.shield>0){const a=Math.min(state.shield,rem);state.shield-=a;rem-=a;}if(rem>0)state.integrity=Math.max(0,state.integrity-rem);state.regenWait=3;state.damageFlash=.22;$("damage-flash").classList.add("active");updateHud();toast("SIMULATION HIT // SHIELD IMPACT");if(state.integrity<=0){state.failed=true;state.paused=true;$("failure-screen").classList.remove("hidden");}}
 function fixedUpdate(dt){if(!state.started||state.paused||state.failed)return;simTime+=dt;updatePlayer(dt);
  for(const d of drones){if(d.tagged)continue;d.group.position.x=d.x+Math.sin(simTime*.8+d.phase)*1.7;d.group.position.y=2.2+Math.sin(simTime*1.5+d.phase)*.25;d.group.rotation.y+=dt*.55;if(d.warningTime>0){d.warningTime-=dt;d.warning.visible=true;d.warning.rotation.z+=dt*1.8;d.core.material=warningMat;if(d.warningTime<=0){d.warning.visible=false;d.core.material=orangeMat;spawnProjectile(d);d.cooldown=3.4+(d.index%4)*.65;}}else{d.cooldown-=dt;if(d.cooldown<=0){d.warningTime=1.05;d.warning.visible=true;}}}
  for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;const pp=new THREE.Vector3(player.position.x,player.position.y+1,player.position.z);if(p.mesh.position.distanceTo(pp)<.85){if(player.position.y<.35)takeDamage(22);scene.remove(p.mesh);projectiles.splice(i,1);continue;}if(p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1);}}
  trees.forEach(t=>{t.crown.rotation.z=Math.sin(simTime*.7+t.phase)*.035;t.crown.rotation.x=Math.cos(simTime*.55+t.phase)*.025;});
  if(state.regenWait>0)state.regenWait-=dt;else if(state.shield<100)state.shield=Math.min(100,state.shield+18*dt);
  if(state.damageFlash>0){state.damageFlash-=dt;if(state.damageFlash<=0)$("damage-flash").classList.remove("active");}
  if(state.lastToast>0){state.lastToast-=dt;if(state.lastToast<=0)$("toast").textContent="";}updateHud();
 }
 function frame(){const dt=Math.min(clock.getDelta(),.1);if(state.started&&!state.paused){accumulator+=dt;while(accumulator>=fixedStep){fixedUpdate(fixedStep);accumulator-=fixedStep;}updateCamera(dt);}renderer.render(scene,camera);}
 renderer.setAnimationLoop(frame);
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}addEventListener("resize",resize);addEventListener("orientationchange",resize);
 addEventListener("keydown",e=>{state.keys.add(e.code);if(e.code==="Space"){e.preventDefault();tagTarget();}if(e.code==="KeyE")jump();if(e.code==="KeyV")setView(state.view==="FPS"?"TPS":"FPS");if(e.code==="KeyC")slide();if(e.code==="Escape"&&state.started&&!state.failed)togglePause();});
 addEventListener("keyup",e=>state.keys.delete(e.code));addEventListener("blur",()=>state.keys.clear());
 let lookId=null,lastX=0,lastY=0;canvas.addEventListener("pointerdown",e=>{if(!state.started||state.paused||e.clientX<innerWidth*.4)return;lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(e.pointerId!==lookId)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;state.yaw-=dx*.004;state.pitch=THREE.MathUtils.clamp(state.pitch-dy*.003,-1.15,1.15);});
 const endLook=e=>{if(e.pointerId===lookId)lookId=null;};canvas.addEventListener("pointerup",endLook);canvas.addEventListener("pointercancel",endLook);canvas.addEventListener("lostpointercapture",endLook);
 const zone=$("move-zone"),stick=$("stick");let stickId=null;function moveStick(e){const r=zone.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=30,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}stick.style.transform=`translate(${dx}px,${dy}px)`;state.moveX=dx/max;state.moveY=-dy/max;}
 zone.addEventListener("pointerdown",e=>{if(!state.started||state.paused)return;stickId=e.pointerId;zone.setPointerCapture(e.pointerId);moveStick(e);});zone.addEventListener("pointermove",e=>{if(e.pointerId===stickId)moveStick(e);});
 function releaseStick(e){if(e.pointerId!==stickId)return;stickId=null;state.moveX=state.moveY=0;stick.style.transform="translate(0,0)";}zone.addEventListener("pointerup",releaseStick);zone.addEventListener("pointercancel",releaseStick);zone.addEventListener("lostpointercapture",releaseStick);
 function togglePause(){if(!state.started||state.failed)return;state.paused=!state.paused;$("pause-screen").classList.toggle("hidden",!state.paused);}
 $("start-button").addEventListener("click",()=>{state.started=true;boot.classList.add("hidden");hud.classList.remove("hidden");updateHud();updateCamera(1/60);});
 $("tag-button").addEventListener("pointerdown",e=>{e.preventDefault();tagTarget();});$("jump-button").addEventListener("pointerdown",e=>{e.preventDefault();jump();});$("slide-button").addEventListener("pointerdown",e=>{e.preventDefault();slide();});
 $("sprint-button").addEventListener("click",()=>{state.sprintToggle=!state.sprintToggle;$("sprint-button").classList.toggle("active",state.sprintToggle);});
 $("view-button").addEventListener("click",()=>setView(state.view==="FPS"?"TPS":"FPS"));$("pause-button").addEventListener("click",togglePause);$("resume-button").addEventListener("click",togglePause);$("restart-button").addEventListener("click",()=>location.reload());$("failure-restart").addEventListener("click",()=>location.reload());
 $("boot-status").textContent="READY // 10-DRONE TRAINING SECTOR";
}catch(error){showFatal(error);}
