import * as THREE from "three";
import "./style.css";

const $ = (id) => document.getElementById(id);
const boot = $("boot"), hud = $("hud"), errorScreen = $("error-screen");
function showFatal(error) {
  console.error("[Project Strike boot]", error);
  $("error-message").textContent = `${error?.name || "Error"}: ${error?.message || String(error)}\n\n${error?.stack || "No stack trace available."}`;
  errorScreen.classList.remove("hidden"); boot.classList.add("hidden");
}
window.addEventListener("error", e => { if (e.error) showFatal(e.error); });
window.addEventListener("unhandledrejection", e => showFatal(e.reason));

try {
  const canvas = $("game");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x07111c, 1);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07111c); scene.fog = new THREE.Fog(0x07111c, 28, 85);
  const camera = new THREE.PerspectiveCamera(76, innerWidth / innerHeight, 0.1, 120); camera.rotation.order = "YXZ";
  scene.add(new THREE.HemisphereLight(0x9bdfff, 0x14202b, 1.7));
  const keyLight = new THREE.DirectionalLight(0xc5eaff, 2); keyLight.position.set(-8, 16, 7); scene.add(keyLight);
  const arena = new THREE.Group(); scene.add(arena);
  const mat = (color, emissive=0x000000, intensity=0) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity:intensity, metalness:.3, roughness:.55 });
  const floorMat=mat(0x1b2c3b), wallMat=mat(0x263b4b), darkMat=mat(0x0b1722), cyanMat=mat(0x20dfff,0x007c99,1.8), orangeMat=mat(0xffa45a,0x9c3500,1.5), warningMat=mat(0xffb12b,0xff6800,2.4), projectileMat=mat(0x7cecff,0x00bfff,3.2);
  function addBox(parent,w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m;}
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(54,54),floorMat); floor.rotation.x=-Math.PI/2; floor.position.y=-.08; arena.add(floor);
  const grid=new THREE.GridHelper(54,54,0x24758b,0x244052); grid.position.y=-.04; arena.add(grid);
  for(let i=-1;i<=1;i++){addBox(arena,2.6,5,.8,i*13,2.5,-19,wallMat);addBox(arena,2.6,5,.8,i*13,2.5,19,wallMat);addBox(arena,.8,5,2.6,-19,2.5,i*13,wallMat);addBox(arena,.8,5,2.6,19,2.5,i*13,wallMat);}
  for(let x=-18;x<=18;x+=6)addBox(arena,.12,.1,38,x,.02,0,cyanMat);
  for(let z=-18;z<=18;z+=6)addBox(arena,38,.1,.12,0,.02,z,cyanMat);
  for(const [x,z] of [[-14,-13],[14,-13],[-14,13],[14,13],[-7,0],[7,0]]){addBox(arena,1.5,6,1.5,x,3,z,darkMat);addBox(arena,1.62,.12,1.62,x,5.2,z,cyanMat);}
  addBox(arena,30,.45,.7,0,7,-20,darkMat);

  const player=new THREE.Group();scene.add(player);
  const suitMat=mat(0x34536a),visorMat=mat(0x06131d,0x006b86,1.1);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.65,4,8),suitMat);torso.position.y=1;player.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),suitMat);head.position.y=1.75;player.add(head);
  const visor=new THREE.Mesh(new THREE.BoxGeometry(.34,.1,.08),visorMat);visor.position.set(0,1.77,-.2);player.add(visor);player.position.set(0,0,8);

  const drones=[], projectiles=[];
  const droneGeo=new THREE.IcosahedronGeometry(.58,1),ringGeo=new THREE.TorusGeometry(.78,.035,6,24);
  function makeDrone(x,z,phase,index){
    const group=new THREE.Group(),shell=new THREE.Mesh(droneGeo,wallMat),core=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),orangeMat),ring=new THREE.Mesh(ringGeo,cyanMat);ring.rotation.x=Math.PI/2;group.add(shell,core,ring);
    for(const side of [-1,1]){const fin=new THREE.Mesh(new THREE.BoxGeometry(.85,.1,.22),darkMat);fin.position.x=side*.68;group.add(fin);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),cyanMat);lamp.position.x=side*.95;group.add(lamp);}
    const warning=new THREE.Mesh(new THREE.TorusGeometry(1.05,.11,8,28),warningMat);warning.rotation.x=Math.PI/2;warning.visible=false;group.add(warning);
    group.position.set(x,2.2,z);scene.add(group);
    drones.push({group,x,z,phase,index,tagged:false,cooldown:2.2+index*.75,warningTime:0,warning,core});
  }
  makeDrone(-8,-9,0,0);makeDrone(7,-12,1.8,1);makeDrone(11,3,3.1,2);makeDrone(-10,7,4.5,3);makeDrone(0,-16,2.4,4);

  const state={started:false,paused:false,failed:false,score:0,tags:0,yaw:0,pitch:0,view:"FPS",jumpVelocity:0,grounded:true,moveX:0,moveY:0,keys:new Set(),lastToast:0,integrity:100,shield:100,regenWait:0,damageFlash:0};
  const clock=new THREE.Clock();let accumulator=0,simTime=0;const fixedStep=1/60;
  function toast(message){$("toast").textContent=message;state.lastToast=1.2;}
  function updateHud(){
    $("score").textContent=`SCORE ${String(state.score).padStart(4,"0")}`;$("target-count").textContent=`TAGS ${String(state.tags).padStart(2,"0")} / 05`;
    $("integrity-value").textContent=`${Math.ceil(state.integrity)}%`;$("shield-value").textContent=`${Math.ceil(state.shield)}%`;
    $("integrity-fill").style.width=`${state.integrity}%`;$("shield-fill").style.width=`${state.shield}%`;
  }
  function setView(view){state.view=view;player.visible=view==="TPS";$("view-button").textContent=view==="FPS"?"TPS":"FPS";}
  function tagTarget(){if(!state.started||state.paused||state.failed)return;const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(drones.filter(d=>!d.tagged).map(d=>d.group),true);if(!hits.length||hits[0].distance>32){toast("NO DRONE IN SIGHT");return;}let root=hits[0].object;while(root.parent&&!drones.some(d=>d.group===root))root=root.parent;const target=drones.find(d=>d.group===root);if(target&&!target.tagged){target.tagged=true;target.group.visible=false;state.score+=100;state.tags++;updateHud();toast(state.tags===5?"DRILL COMPLETE // 500 POINTS":"+100 // DRONE TAGGED");}}
  function updatePlayer(dt){const keyX=(state.keys.has("KeyD")||state.keys.has("ArrowRight")?1:0)-(state.keys.has("KeyA")||state.keys.has("ArrowLeft")?1:0),keyY=(state.keys.has("KeyW")||state.keys.has("ArrowUp")?1:0)-(state.keys.has("KeyS")||state.keys.has("ArrowDown")?1:0);const x=state.moveX||keyX,y=state.moveY||keyY;const fx=Math.sin(state.yaw),fz=-Math.cos(state.yaw),rx=Math.cos(state.yaw),rz=Math.sin(state.yaw);let dx=fx*y+rx*x,dz=fz*y+rz*x,len=Math.hypot(dx,dz);if(len>1){dx/=len;dz/=len;}player.position.x=THREE.MathUtils.clamp(player.position.x+dx*5.2*dt,-17,17);player.position.z=THREE.MathUtils.clamp(player.position.z+dz*5.2*dt,-17,17);if(!state.grounded){player.position.y+=state.jumpVelocity*dt;state.jumpVelocity-=17*dt;if(player.position.y<=0){player.position.y=0;state.jumpVelocity=0;state.grounded=true;}}player.rotation.y=state.yaw;}
  function jump(){if(state.started&&!state.paused&&!state.failed&&state.grounded){state.jumpVelocity=6.2;state.grounded=false;}}
  function updateCamera(dt){const eye=new THREE.Vector3(player.position.x,player.position.y+1.62,player.position.z),forward=new THREE.Vector3(Math.sin(state.yaw),0,-Math.cos(state.yaw));if(state.view==="FPS"){camera.position.copy(eye);camera.rotation.set(state.pitch,state.yaw,0);}else{const desired=eye.clone().addScaledVector(forward,-5.2).add(new THREE.Vector3(0,1.15,0));camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(eye.clone().addScaledVector(forward,4));}}
  function spawnProjectile(drone){const start=drone.group.position.clone();const target=new THREE.Vector3(player.position.x,player.position.y+1.0,player.position.z);const direction=target.sub(start).normalize();const mesh=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),projectileMat);mesh.position.copy(start);scene.add(mesh);projectiles.push({mesh,velocity:direction.multiplyScalar(8.5),life:4});}
  function takeDamage(amount){if(state.failed)return;let remaining=amount;if(state.shield>0){const absorbed=Math.min(state.shield,remaining);state.shield-=absorbed;remaining-=absorbed;}if(remaining>0)state.integrity=Math.max(0,state.integrity-remaining);state.regenWait=3;state.damageFlash=.22;$("damage-flash").classList.add("active");updateHud();toast("SIMULATION HIT // SHIELD IMPACT");if(state.integrity<=0){state.failed=true;state.paused=true;$("failure-screen").classList.remove("hidden");}}
  function fixedUpdate(dt){if(!state.started||state.paused||state.failed)return;simTime+=dt;updatePlayer(dt);
    for(const d of drones){if(d.tagged)continue;d.group.position.x=d.x+Math.sin(simTime*.8+d.phase)*1.8;d.group.position.y=2.2+Math.sin(simTime*1.5+d.phase)*.25;d.group.rotation.y+=dt*.55;
      if(d.warningTime>0){d.warningTime-=dt;d.warning.visible=true;d.warning.rotation.z+=dt*1.8;d.core.material=warningMat;if(d.warningTime<=0){d.warning.visible=false;d.core.material=orangeMat;spawnProjectile(d);d.cooldown=3.4+(d.index%3)*.8;}}
      else{d.cooldown-=dt;if(d.cooldown<=0){d.warningTime=1.05;d.warning.visible=true;}}
    }
    for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;const playerPoint=new THREE.Vector3(player.position.x,player.position.y+1,player.position.z);if(p.mesh.position.distanceTo(playerPoint)<.85){if(player.position.y<.35)takeDamage(22);scene.remove(p.mesh);projectiles.splice(i,1);continue;}if(p.life<=0){scene.remove(p.mesh);projectiles.splice(i,1);}}
    if(state.regenWait>0)state.regenWait-=dt;else if(state.shield<100)state.shield=Math.min(100,state.shield+18*dt);
    if(state.damageFlash>0){state.damageFlash-=dt;if(state.damageFlash<=0)$("damage-flash").classList.remove("active");}
    if(state.lastToast>0){state.lastToast-=dt;if(state.lastToast<=0)$("toast").textContent="";}updateHud();
  }
  function frame(){const dt=Math.min(clock.getDelta(),.1);if(state.started&&!state.paused){accumulator+=dt;while(accumulator>=fixedStep){fixedUpdate(fixedStep);accumulator-=fixedStep;}updateCamera(dt);}renderer.render(scene,camera);}
  renderer.setAnimationLoop(frame);
  function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}addEventListener("resize",resize);addEventListener("orientationchange",resize);
  addEventListener("keydown",e=>{state.keys.add(e.code);if(e.code==="Space"){e.preventDefault();tagTarget();}if(e.code==="KeyE")jump();if(e.code==="KeyV")setView(state.view==="FPS"?"TPS":"FPS");if(e.code==="Escape"&&state.started&&!state.failed)togglePause();});addEventListener("keyup",e=>state.keys.delete(e.code));addEventListener("blur",()=>state.keys.clear());
  let lookId=null,lastX=0,lastY=0;canvas.addEventListener("pointerdown",e=>{if(!state.started||state.paused||e.clientX<innerWidth*.4)return;lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener("pointermove",e=>{if(e.pointerId!==lookId)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;state.yaw-=dx*.004;state.pitch=THREE.MathUtils.clamp(state.pitch-dy*.003,-1.15,1.15);});const endLook=e=>{if(e.pointerId===lookId)lookId=null;};canvas.addEventListener("pointerup",endLook);canvas.addEventListener("pointercancel",endLook);canvas.addEventListener("lostpointercapture",endLook);
  const zone=$("move-zone"),stick=$("stick");let stickId=null;function moveStick(e){const r=zone.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=30,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}stick.style.transform=`translate(${dx}px,${dy}px)`;state.moveX=dx/max;state.moveY=-dy/max;}zone.addEventListener("pointerdown",e=>{if(!state.started||state.paused)return;stickId=e.pointerId;zone.setPointerCapture(e.pointerId);moveStick(e);});zone.addEventListener("pointermove",e=>{if(e.pointerId===stickId)moveStick(e);});function releaseStick(e){if(e.pointerId!==stickId)return;stickId=null;state.moveX=state.moveY=0;stick.style.transform="translate(0,0)";}zone.addEventListener("pointerup",releaseStick);zone.addEventListener("pointercancel",releaseStick);zone.addEventListener("lostpointercapture",releaseStick);
  function togglePause(){if(!state.started||state.failed)return;state.paused=!state.paused;$("pause-screen").classList.toggle("hidden",!state.paused);}
  $("start-button").addEventListener("click",()=>{state.started=true;boot.classList.add("hidden");hud.classList.remove("hidden");updateHud();updateCamera(1/60);});$("tag-button").addEventListener("pointerdown",e=>{e.preventDefault();tagTarget();});$("jump-button").addEventListener("pointerdown",e=>{e.preventDefault();jump();});$("view-button").addEventListener("click",()=>setView(state.view==="FPS"?"TPS":"FPS"));$("pause-button").addEventListener("click",togglePause);$("resume-button").addEventListener("click",togglePause);$("restart-button").addEventListener("click",()=>location.reload());$("failure-restart").addEventListener("click",()=>location.reload());
  $("boot-status").textContent="READY // THREE.JS COMBAT SYSTEM ONLINE";
} catch(error){showFatal(error);}
