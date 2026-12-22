import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, ExtrudeGeometry,
  Group, Mesh, MeshPhysicalMaterial, Path, PerspectiveCamera, PMREMGenerator,
  Scene, Shape, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { buildInstrumentModels } from './displayModels';

// Positions are in screen-relative coordinates so entrances work on narrow screens too.
const heroFlights = [
  { from: [-1.42, .62], bend: [-.85, .94], rest: [-.55, .25], to: [-1.45, -.69], roll: -.88, depth: 1.08, delay: 0 },
  { from: [1.36, -.66], bend: [.76, -.84], rest: [.49, -.38], to: [1.4, .23], roll: .88, depth: .44, delay: .16 },
  { from: [1.28, 1.15], bend: [.83, .83], rest: [.63, .53], to: [1.35, -.94], roll: -.46, depth: -.55, delay: .3 },
  { from: [-1.28, -1.19], bend: [-.78, -.9], rest: [-.63, -.52], to: [-1.42, .35], roll: .98, depth: -.74, delay: .43 },
  { from: [1.55, .09], bend: [1.14, .11], rest: [.76, .03], to: [1.48, .83], roll: -1.18, depth: -.1, delay: .57 },
];

function sculpt(outline, depth, bevel) {
  const geometry = new ExtrudeGeometry(outline, {
    depth, bevelEnabled: true, bevelSegments: 3, bevelSize: bevel,
    bevelThickness: bevel, curveSegments: 22, steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

function createScissors() {
  const steel = new MeshPhysicalMaterial({ color: 0xd6dde5, metalness: .97, roughness: .18, anisotropy: .32, envMapIntensity: 1.38 });
  const polished = new MeshPhysicalMaterial({ color: 0xf0f5ff, metalness: 1, roughness: .08, envMapIntensity: 1.65 });
  const inset = new MeshPhysicalMaterial({ color: 0x303844, metalness: .68, roughness: .34 });
  const ring = new Shape();
  ring.absellipse(-.49, -1.43, .40, .51, 0, Math.PI * 2, false, -.22);
  const hole = new Path();
  hole.absellipse(-.49, -1.43, .292, .397, 0, Math.PI * 2, true, -.22);
  ring.holes.push(hole);
  const ringGeometry = sculpt(ring, .103, .035);

  const body = new Shape();
  body.moveTo(-.60, -1.18);
  body.bezierCurveTo(-.38, -.88, -.31, -.46, -.21, -.14);
  body.bezierCurveTo(-.17, .018, -.10, .14, .005, .20);
  body.bezierCurveTo(.10, .23, .18, .14, .19, .025);
  body.bezierCurveTo(.21, -.13, .08, -.31, .005, -.49);
  body.bezierCurveTo(-.14, -.83, -.20, -1.07, -.27, -1.24);
  body.quadraticCurveTo(-.43, -1.14, -.60, -1.18);
  const shank = sculpt(body, .115, .034);

  const blade = new Shape();
  blade.moveTo(-.173, -.12);
  blade.bezierCurveTo(-.10, .48, .024, 1.40, .29, 1.88);
  blade.quadraticCurveTo(.34, 1.99, .369, 1.92);
  blade.bezierCurveTo(.414, 1.58, .35, .88, .22, .29);
  blade.quadraticCurveTo(.175, .065, .117, -.09);
  blade.quadraticCurveTo(-.025, -.18, -.173, -.12);
  const bladeGeometry = sculpt(blade, .086, .023);

  const bevel = new Shape();
  bevel.moveTo(-.105, .14);
  bevel.bezierCurveTo(-.023, .69, .109, 1.42, .345, 1.91);
  bevel.bezierCurveTo(.267, 1.27, .143, .58, -.045, .16);
  bevel.quadraticCurveTo(-.073, .108, -.105, .14);
  const bevelGeometry = sculpt(bevel, .012, .007);

  const scissors = new Group();
  const arms = [-1, 1].map(hand => {
    const arm = new Group();
    const geometry = new Group();
    geometry.scale.x = hand;
    geometry.add(new Mesh(ringGeometry, steel), new Mesh(shank, steel), new Mesh(bladeGeometry, steel));
    const ridge = new Mesh(bevelGeometry, polished);
    ridge.position.z = .045;
    geometry.add(ridge);
    arm.position.z = hand * .072;
    arm.add(geometry);
    scissors.add(arm);
    return arm;
  });

  const screwGeometry = new CylinderGeometry(.133, .133, .056, 40);
  const washerGeometry = new CylinderGeometry(.174, .174, .034, 40);
  const slotGeometry = new BoxGeometry(.15, .024, .009);
  for (const side of [-1, 1]) {
    const washer = new Mesh(washerGeometry, steel);
    washer.rotation.x = Math.PI / 2;
    washer.position.z = side * .144;
    const screw = new Mesh(screwGeometry, polished);
    screw.rotation.x = Math.PI / 2;
    screw.position.z = side * .174;
    const slot = new Mesh(slotGeometry, inset);
    slot.rotation.z = .53;
    slot.position.z = side * .204;
    scissors.add(washer, screw, slot);
  }

  return {
    scissors,
    arms,
    resources: [steel, polished, inset, ringGeometry, shank, bladeGeometry, bevelGeometry, screwGeometry, washerGeometry, slotGeometry],
  };
}

export function mountInstrumentScene(host, reveal, signal, mode = 'orbit', forgeProgress, traySequence = false) {
  if (signal.aborted) return () => {};
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, .1, 40);
  const studio = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(studio, .045, .1, 40, { size: 128 });
  scene.environment = reflection.texture;
  studio.dispose();
  pmrem.dispose();
  const key = new DirectionalLight(0xfffcf6, 2.4);
  key.position.set(-3, 5, 5);
  const fill = new DirectionalLight(0xeaf2ff, 1.35);
  fill.position.set(4, 1, 2);
  const rim = new DirectionalLight(0xe4efed, 1.4);
  rim.position.set(1, 3, -5);

  const { scissors, arms, resources } = createScissors();
  const story = host.parentElement.hasAttribute("data-cut-story");
  const { instruments, resources: displayResources } = story
    ? { instruments: [], resources: [] } : buildInstrumentModels();
  const orbit = [scissors, ...instruments];
  const kit = host.closest("[data-kit]");
  if (kit) {
    const retractor = new Group();
    const finish = new MeshPhysicalMaterial({ metalness: .65, roughness: .23 });
    resources.push(finish);
    for (const [w, h, x, y] of [[.115, 1.42, 0, 0], [.36, .09, .12, .69], [.1, .22, .265, .61], [.2, .6, 0, -.45]]) {
      const geometry = new BoxGeometry(w, h, .098);
      resources.push(geometry);
      const part = new Mesh(geometry, finish);
      part.position.set(x, y, 0);
      retractor.add(part);
    }
    orbit.push(retractor);
    const colors = [0xa053c4, 0xf1a635, 0x10b5ae, 0x487cee, 0xf45b80, 0x39af70];
    orbit.forEach((item, index) => {
      const enamel = new MeshPhysicalMaterial({
        color: colors[index], metalness: .52, roughness: .22, clearcoat: .65,
      });
      resources.push(enamel);
      item.traverse(part => {
        if (!part.isMesh) return;
        if (index === 0 && part.geometry !== resources[3] && part.geometry !== resources[4]) return;
        if (index === 2 && part.geometry.type !== "CapsuleGeometry") return;
        if (index === 3 && part.geometry.type === "BoxGeometry") return;
        part.material = enamel;
      });
    });
  }
  const stageGroup = new Group();
  stageGroup.position.y = .21;
  stageGroup.add(...orbit);
  scene.add(stageGroup, key, fill, rim, new AmbientLight(0xfff7f0, .3));

  const isPreview = mode === 'preview';
  const stage = isPreview ? host.parentElement : host.closest('.instrument-stage');
  const hero = stage.closest('.medical-hero');
  const sequenceStart = Number(stage.dataset.sequenceStart);
  const easeEntrance = gsap.parseEase('power3.out');
  const easeExit = gsap.parseEase('power2.in');
  let pointerX = 0, pointerY = 0, scroll = 0, motionScroll = 0, frame = 0, elapsed = 0, previous = 0;
  let visible = true, contextLost = false, didReveal = false;
  let selected = -1, selectionAt = 0;

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = isPreview ? Math.max(7.2, 7.8 / camera.aspect) : Math.max(8.4, 16.2 / camera.aspect);
    camera.updateProjectionMatrix();
  }
  const size = new ResizeObserver(resize);
  size.observe(host);
  resize();

  function point(event) {
    if (event.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    pointerX = (event.clientX - box.left) / box.width * 2 - 1;
    pointerY = (event.clientY - box.top) / box.height * 2 - 1;
  }
  function reset() { pointerX = 0; pointerY = 0; }
  function updateScroll() {
    if (!hero) return;
    const box = hero.getBoundingClientRect();
    scroll = Math.max(0, Math.min(1, (78 - box.top) / (box.height * .78)));
  }

  let assemblyProgress = forgeProgress?.current ?? 0;
  function render(now) {
    if (!visible || document.hidden || contextLost) { frame = 0; previous = 0; return; }
    // Idle reflections can run at half rate. Keep full cadence while scrubbing.
    if ((story || (kit && elapsed > 2)) && previous && now - previous < 31 && Math.abs((forgeProgress?.current ?? 0) - assemblyProgress) < .002) {
      frame = requestAnimationFrame(render);
      return;
    }
    elapsed += previous ? Math.max(0, Math.min(.15, (now - previous) / 1000)) : 0;
    previous = now;
    motionScroll += (scroll - motionScroll) * .095;
    stageGroup.rotation.y += (pointerX * .22 + motionScroll * .45 - stageGroup.rotation.y) * .08;
    stageGroup.rotation.x += (-pointerY * .1 - stageGroup.rotation.x) * .08;
    if (kit) {
      stageGroup.rotation.set(-pointerY * .04, pointerX * .065, 0);
    }
    if (!isPreview || hero) {
      camera.position.x += (pointerX * .32 - camera.position.x) * .045;
    }
    camera.lookAt(0, 0, 0);
    const focus = isPreview ? Number(host.dataset.model) % orbit.length : -1;
    if (focus !== selected) { selected = focus; selectionAt = elapsed; }
    orbit.forEach((item, index) => {
      item.visible = !isPreview || index === focus;
      if (isPreview) {
        if (!item.visible) return;
        const settle = easeEntrance(Math.max(0, Math.min(1, (elapsed - selectionAt) / .7)));
        if (story) return;
        const forge = forgeProgress?.current;
        const heroOffset = hero ? Math.min(3.3, camera.aspect * .95) : 0;
        item.position.set(heroOffset + .68 * (1 - settle), .28 + Math.sin(elapsed * 1.4) * .10, forge === undefined ? 0 : forge * .8);
        item.rotation.set(.22, forge === undefined ? elapsed * .42 + (1 - settle) * 1.25 : -.65 + forge * 1.7, -.62);
        item.scale.setScalar((index === 0 ? .86 : 1.62) * (.65 + settle * .35));
        return;
      }
      if (kit) {
        const side = index % 2 ? 1 : -1;
        const row = Math.floor(index / 2);
        const phase = elapsed * 1.6 + index * 1.4;
        const arrival = easeEntrance(Math.max(0, Math.min(1, (elapsed - index * .085) / 1.25)));
        // Smoothly bring each instrument forward in turn using the scene clock.
        const turn = (elapsed / 3.6 - index) * 2 * Math.PI / orbit.length;
        const emphasis = ((1 + Math.cos(turn)) / 2) ** 8;
        const depth = .23 * Math.cos(phase) + emphasis * .48;
        const half = (camera.position.z - depth) * .325;
        const x = side * ((row === 1 ? .81 : .51) + .45 * (1 - arrival));
        const y = (1 - row) * .59 + Math.sin(phase) * .045;
        item.position.set(x * half * camera.aspect, y * half - .21, depth);
        item.rotation.set(.19 * Math.sin(phase), .75 * Math.sin(phase * .68) + 3 * (1 - arrival),
          side * (.78 + .19 * Math.cos(phase)) + (1 - arrival) * 1.6);
        const height = Math.min(.53, camera.aspect * .34) * half;
        item.scale.setScalar(height / (index === 0 ? 4 : 1.65) * arrival * (1 + emphasis * .24));
        return;
      }
      const flight = heroFlights[index];
      if (traySequence) {
        // The instrument release matches the tray tip in journey.css. Match that cue even if WebGL loads late.
        const time = (now - sequenceStart) / 1000 - 12.15 - flight.delay * .34;
        item.visible = time >= 0;
        if (!item.visible) return;
        const flightTime = Math.min(1, time / 2.25);
        const spread = easeEntrance(flightTime);
        const settle = Math.max(0, time - 2.25);
        const lift = 4 * flightTime * (1 - flightTime);
        const z = flight.depth * spread + lift * (1.2 + index * .12);
        const halfHeight = (camera.position.z - z) * .325;
        const x = flight.rest[0] * spread + Math.sin(settle * .75 + index) * .047 * spread;
        const y = -.04 + flight.rest[1] * spread + lift * (.38 + index * .037);
        item.position.set(x * halfHeight * camera.aspect, y * halfHeight - .21, z);
        item.rotation.set(.14 + lift * .4, (index % 2 ? -1 : 1) * spread * 4.6 + Math.sin(settle * .68) * .27,
          flight.roll * spread + lift * .52);
        item.scale.setScalar((index === 0 ? .55 : .99) * Math.min(1, camera.aspect / 1.45) * (.44 + spread * .56));
        return;
      }
      const time = elapsed - flight.delay;
      const cycle = 10.6 + index * .65;
      const phase = Math.max(0, time) % cycle;
      const arrival = easeEntrance(Math.min(1, phase / 2.1));
      const departure = easeExit(Math.max(0, (phase - cycle + 1.48) / 1.48));
      const drift = Math.sin(phase * .57 + index);
      const inverse = 1 - arrival;
      const x = inverse ** 2 * flight.from[0] + 2 * inverse * arrival * flight.bend[0] + arrival ** 2 * flight.rest[0];
      const y = inverse ** 2 * flight.from[1] + 2 * inverse * arrival * flight.bend[1] + arrival ** 2 * flight.rest[1];
      const z = flight.depth + (1 - arrival) * 1.6 - departure * 1.72 + drift * .22;
      const halfHeight = (camera.position.z - z) * .325;
      const horizontal = x + (flight.to[0] - x) * departure + drift * .036 * arrival;
      const vertical = y + (flight.to[1] - y) * departure + Math.cos(phase * .68 + index) * .065 * arrival;
      item.position.set(horizontal * halfHeight * camera.aspect, vertical * halfHeight - .21, z);
      item.rotation.set(.18 + drift * .12, -.8 * inverse + drift * .4 + departure * .8,
        flight.roll + .41 * inverse + Math.sin(phase * .63 + index) * .12 - departure * .34);
      const mobileScale = Math.min(1, camera.aspect / 1.45);
      item.scale.setScalar((index === 0 ? .62 : 1.05) * mobileScale * (.78 + arrival * .22));
      item.visible = time >= 0;
    });
    if (story) {
      assemblyProgress += (forgeProgress.current - assemblyProgress) * .15;
      const p = assemblyProgress;
      const split = Math.sin(p * Math.PI) ** 4;
      const intro = easeEntrance(Math.min(1, elapsed / 1.6));
      const breathe = Math.sin(elapsed * 1.55);
      const angle = .035 + .13 * breathe * (1 - split);
      stageGroup.position.y = 0;
      scissors.rotation.set(.15 + .26 * split, -.32 + .48 * Math.sin(elapsed * .85) * (1 - split) + p * Math.PI * 2 + 1 - intro - .45 * split,
        -.78 + split * .82 + .07 * breathe);
      scissors.position.set(0, .06 * breathe, 0);
      scissors.scale.setScalar((.96 + .13 * intro) * (1 - .17 * split));
      arms.forEach((arm, index) => {
        const side = index ? 1 : -1;
        arm.position.set(-side * .87 * split, side * .16 * split, side * (.072 + .28 * split));
        arm.rotation.z = side * angle;
      });
      // Separate both washers, screws and slots along the pivot axis.
      scissors.children.slice(2).forEach((part, index) => {
        const side = index < 3 ? -1 : 1;
        part.position.z = side * ([.144, .174, .204][index % 3] + split * (index % 3 ? 1.75 : 1.12));
      });
      rim.color.set(0xc7a6ff);
      rim.intensity = 4;
    } else {
      const opening = .09 + Math.sin(elapsed * 1.35) * .013;
      arms[0].rotation.z = -opening;
      arms[1].rotation.z = opening;
      if (forgeProgress) {
        // Pull the two actual model halves back onto their pivot as the visitor scrolls.
        const gap = 1 - forgeProgress.current;
        arms[0].position.x = -.95 * gap;
        arms[1].position.x = .95 * gap;
        rim.color.setRGB(.89 - gap * .24, .94 - gap * .51, 1);
        rim.intensity = 1.4 + gap * 2.1;
      } else if (hero && isPreview) {
        rim.color.set('#c193dd');
      }
    }
    key.position.x = -3 + Math.sin(elapsed * .62) * 6 + motionScroll * 2;
    scene.environmentRotation.y = elapsed * .21 + motionScroll * .6;
    renderer.render(scene, camera);
    if (!didReveal && renderer.info.render.calls > 0) { didReveal = true; reveal(true); }
    frame = requestAnimationFrame(render);
  }

  function resume() { if (!frame && visible && !document.hidden && !contextLost) frame = requestAnimationFrame(render); }
  function lost(event) { event.preventDefault(); contextLost = true; reveal(false); }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
  observer.observe(host);
  stage.addEventListener('pointermove', point);
  stage.addEventListener('pointerleave', reset);
  window.addEventListener('scroll', updateScroll, { passive: true });
  document.addEventListener('visibilitychange', resume);
  renderer.domElement.addEventListener('webglcontextlost', lost);
  updateScroll();
  render(performance.now());

  return () => {
    visible = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    size.disconnect();
    stage.removeEventListener('pointermove', point);
    stage.removeEventListener('pointerleave', reset);
    window.removeEventListener('scroll', updateScroll);
    document.removeEventListener('visibilitychange', resume);
    renderer.domElement.removeEventListener('webglcontextlost', lost);
    resources.forEach(resource => resource.dispose());
    displayResources.forEach(resource => resource.dispose());
    reflection.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}





