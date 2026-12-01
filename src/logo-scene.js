import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { logoPose, renderPixelRatio } from './logo-motion.js';
import { fractureShape, buildShardGeometries, glassMaterial } from './glass-shatter.js';

// Measured from the brand artwork (220 px tall, 191 px wide). The mark sits on a
// 30° grid: every stroke is 33 px thick and every gap 14 px (28 px measured
// horizontally across a diagonal). The white D is one piece in the artwork; it is
// split along the stripe's lower edge so the 3D scene can pull it apart, and the
// two halves meet exactly at rest.
const PX = 4.1 / 220;
const K = Math.sqrt(3);
const ARC = .5523; // cubic Bézier control distance for a quarter circle

export function createLogoShapes() {
  const pt = (x, y) => [-1.65 + x * PX, 2.05 - y * PX];
  const shape = (start, steps) => {
    const s = new THREE.Shape();
    s.moveTo(...pt(...start));
    for (const step of steps) {
      if (step.length === 2) s.lineTo(...pt(...step));
      else s.bezierCurveTo(...pt(step[0], step[1]), ...pt(step[2], step[3]), ...pt(step[4], step[5]));
    }
    s.closePath();
    return s;
  };

  const W = 191, H = 220, STROKE = 33, ACROSS = 68, GAP = 28;
  // Rising 30° lines, each named by where it crosses y = STROKE (the inside of the top bar).
  const stripeTop = 29.3, stripeBottom = stripeTop - ACROSS, bowlCut = stripeTop + GAP;
  const limeTop = stripeBottom - GAP, limeBottom = limeTop - ACROSS, stemTop = limeBottom - GAP;
  const rise = (line, x) => STROKE + (x - line) / K;
  // Falling 30° lines on the lower right: the outer chamfer leaves the right edge at
  // CHAMFER_Y, and the inner edge runs parallel to it, one stroke (ACROSS) further in.
  const CHAMFER_Y = 169, INNER_X = W - ACROSS;
  const fallX = (x0, y) => x0 - (y - CHAMFER_Y) * K;
  // Where the inner edge meets the stripe's lower edge: the point of the lower counter.
  const apexX = ((CHAMFER_Y - STROKE) * K + INNER_X + stripeBottom) / 2;
  const apex = [apexX, rise(stripeBottom, apexX)];
  const R = 76, r = 50; // outer and inner radius of the bowl

  const crown = shape([0, 0], [
    [W - R, 0],
    [W - R + R * ARC, 0, W, R - R * ARC, W, R],
    [W, rise(bowlCut, W)],
    [W - STROKE, rise(bowlCut, W - STROKE)],
    [W - STROKE, STROKE + r],
    [W - STROKE, STROKE + r - r * ARC, W - STROKE - r + r * ARC, STROKE, W - STROKE - r, STROKE],
    [stripeTop, STROKE],
    [W, rise(stripeTop, W)],
    [W, rise(stripeBottom, W)],
    [0, rise(stripeBottom, 0)],
  ]);

  const lower = shape([0, rise(stemTop, 0)], [
    [STROKE, rise(stemTop, STROKE)],
    [STROKE, H - STROKE],
    [fallX(INNER_X, H - STROKE), H - STROKE],
    apex,
    [W, rise(stripeBottom, W)],
    [W, CHAMFER_Y],
    [fallX(W, H), H],
    [0, H],
  ]);

  const LIME_W = 96.5;
  const inset = shape([0, rise(limeTop, 0)], [
    [LIME_W, rise(limeTop, LIME_W)],
    [LIME_W, rise(limeBottom, LIME_W)],
    [0, rise(limeBottom, 0)],
  ]);
  return { crown, lower, inset };
}

// Where the bullet strikes, in the logo's own coordinates: the middle of the diagonal
// stripe. The direction is the way the bullet pushes the glass (right and away).
const IMPACT_POINT = new THREE.Vector2(.21, .32);
const PUSH = new THREE.Vector3(1, -.05, -.55).normalize();
const DEPTH = .64;

function bulletGeometry() {
  // A rifle round drawn as a lathe profile: ogive nose, straight body, small base.
  const profile = [[0, .62], [.022, .6], [.052, .55], [.078, .46], [.094, .35], [.1, .22], [.1, 0], [.106, -.02], [.106, -.34], [.094, -.36], [.098, -.4], [.086, -.42], [0, -.42]];
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 40);
}

function flashTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,245,1)');
  gradient.addColorStop(.18, 'rgba(250,255,220,.85)');
  gradient.addColorStop(.45, 'rgba(215,255,63,.28)');
  gradient.addColorStop(1, 'rgba(215,255,63,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export async function createLogoScene(mount, onUnavailable) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .035).texture;
  room.dispose?.();
  scene.environment = environment;
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
  scene.add(new THREE.HemisphereLight(0xf0f2e8, 0x242920, .8));
  const key = new THREE.DirectionalLight(0xfff9e8, 2.6);
  key.position.set(-4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xd7ff3f, 1.6);
  rim.position.set(5, 2, -4); scene.add(rim);
  const glow = new THREE.PointLight(0xd7ff3f, 6, 8, 2);
  glow.position.set(-1.4, -.2, 1); scene.add(glow);
  const impactLight = new THREE.PointLight(0xfffbe8, 0, 9, 2);
  scene.add(impactLight);

  // Icy glass: nearly clear faces with a cool tint, frosty bright edges and a faint sheen.
  const face = glassMaterial({ opacity: .03, color: 0xf4fbff, rim: [.62, .82, 1], edgeAlpha: .55, reflections: .7, clearcoat: .25, icy: true });
  const edge = glassMaterial({ opacity: .34, color: 0xe6f4ff, rim: [.75, .92, 1.1], edgeAlpha: .6, reflections: 3, icy: true, emissive: 0x2a4258 });
  const breakUniform = { value: 0 };
  const shardFace = glassMaterial({ opacity: .03, color: 0xf4fbff, rim: [.5, .72, .9], shards: breakUniform, edgeAlpha: .4, reflections: 1.4, clearcoat: .4, icy: true });
  // Crack faces inside the glass start faint, so the first instant after impact reads as
  // cracked glass, and brighten as the pieces separate.
  const crackFade = { value: 1 };
  const shardEdge = glassMaterial({ opacity: .2, color: 0xe6f4ff, rim: [.55, .76, .92], shards: breakUniform, fade: crackFade, edgeAlpha: .38, reflections: 3.2, icy: true, emissive: 0x1c2e3e });
  const lime = new THREE.MeshBasicMaterial({ color: 0xd7ff3f, toneMapped: false });
  const limeEdge = new THREE.MeshStandardMaterial({ color: 0x9bb82d, roughness: .3, metalness: .2 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc89b4a, metalness: 1, roughness: .22, envMapIntensity: 1.6 });
  const trailMaterial = new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const flashMap = flashTexture();
  const flashMaterial = new THREE.SpriteMaterial({ map: flashMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, toneMapped: false });

  const logo = new THREE.Group();
  scene.add(logo);
  const shapes = createLogoShapes();
  const geometries = [];
  function extrude(shape, depth, material, bevel) {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
      bevelSegments: 3, curveSegments: 24, steps: 1,
    });
    geometry.translate(0, 0, -depth / 2);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    logo.add(mesh);
    return mesh;
  }
  const inset = extrude(shapes.inset, .47, [lime, limeEdge], .014);
  const crown = extrude(shapes.crown, DEPTH, [face, edge], .035);
  const lower = extrude(shapes.lower, DEPTH, [face, edge], .035);
  crown.renderOrder = lower.renderOrder = 2;

  // The same glass, pre-broken into shards that tile it exactly. It replaces the intact
  // pieces at the moment of impact, so the break starts from a seamless logo.
  const triangles = [
    ...fractureShape(shapes.crown, IMPACT_POINT, { nearArea: .0035, farArea: .045 }),
    ...fractureShape(shapes.lower, IMPACT_POINT, { nearArea: .0035, farArea: .06 }),
  ];
  const shardGeometry = buildShardGeometries(triangles, DEPTH, IMPACT_POINT, PUSH);
  geometries.push(shardGeometry.faces, shardGeometry.sides);
  const shards = new THREE.Group();
  shards.add(new THREE.Mesh(shardGeometry.sides, shardEdge), new THREE.Mesh(shardGeometry.faces, shardFace));
  shards.children.forEach(mesh => { mesh.frustumCulled = false; mesh.renderOrder = 2; });
  shards.visible = false;
  logo.add(shards);

  const bulletGroup = new THREE.Group();
  const roundGeometry = bulletGeometry();
  const trailGeometry = new THREE.CylinderGeometry(.075, 0, 1, 16, 1, true);
  trailGeometry.translate(0, -.5, 0);
  geometries.push(roundGeometry, trailGeometry);
  const round = new THREE.Mesh(roundGeometry, brass);
  const trail = new THREE.Mesh(trailGeometry, trailMaterial);
  trail.position.y = -.42;
  bulletGroup.add(round, trail);
  bulletGroup.scale.setScalar(.62);
  bulletGroup.visible = false;
  scene.add(bulletGroup);
  const flash = new THREE.Sprite(flashMaterial);
  flash.visible = false;
  scene.add(flash);

  mount.append(renderer.domElement);
  let disposed = false, mobile = false;
  let lastState = { progress: 0, x: 0, y: 0, paused: true };
  const lookAt = new THREE.Vector3(), target = new THREE.Vector3(), start = new THREE.Vector3(), heading = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  let sampleStart = performance.now(), sampleFrames = 0, sampleCost = 0, previousRender = 0;

  function update(state) {
    if (disposed) return;
    lastState = state;
    const { progress, x, y, paused } = state;
    const pose = logoPose(progress, paused);
    logo.rotation.set(-.04 + (paused ? 0 : y * .07), -.24 + (paused ? 0 : x * .14) + pose.resolve * .15, .015);
    logo.position.set(mobile ? 0 : .95, mobile ? 1.55 : .35, 0);
    logo.scale.setScalar(pose.scale);
    logo.updateMatrixWorld(true);

    crown.visible = lower.visible = !pose.broken;
    shards.visible = pose.broken;
    breakUniform.value = pose.shatter;
    crackFade.value = .18 + .82 * Math.min(1, pose.shatter / .12);
    inset.position.z = pose.coreZ;
    inset.rotation.set(pose.coreSpin * .35, pose.coreSpin * -.5, pose.coreSpin * .12);
    glow.intensity = 6 + pose.shatter * 6;

    // The bullet travels in a straight line from off-screen left to the impact point,
    // then carries on through the glass and out of the frame.
    target.set(IMPACT_POINT.x, IMPACT_POINT.y, DEPTH / 2);
    logo.localToWorld(target);
    start.copy(target).add(heading.set(-7.5, .45, 2.8).multiplyScalar(mobile ? .5 : 1));
    heading.subVectors(target, start).normalize();
    bulletGroup.visible = pose.bullet !== null;
    if (pose.bullet !== null) {
      const t = pose.bullet;
      if (t <= 1) bulletGroup.position.lerpVectors(start, target, t);
      else bulletGroup.position.copy(target).addScaledVector(heading, (t - 1) * 7);
      bulletGroup.quaternion.setFromUnitVectors(up, heading);
      trail.scale.set(1, 1.2 + Math.min(t, 1) * 3.2, 1);
      trailMaterial.opacity = .32 * Math.min(1, t * 3) * (t > 1 ? 2 - t : 1);
    }
    flash.visible = pose.flash > .001;
    flash.position.copy(target);
    flash.scale.setScalar(.6 + pose.flash * 3.4);
    flashMaterial.opacity = pose.flash;
    impactLight.position.copy(target).add(heading.set(-.4, .2, .9));
    impactLight.intensity = pose.flash * 90;

    const shake = pose.flash * .06;
    camera.position.set((paused ? 0 : x * .12) + Math.sin(progress * 900) * shake, (mobile ? 0 : .25) + Math.cos(progress * 700) * shake, mobile ? 12.3 + pose.resolve * 1.5 : 10.7 + pose.resolve * 3.2);
    lookAt.set(0, 0, 0); camera.lookAt(lookAt);
    mount.style.opacity = pose.opacity;
    const started = performance.now();
    if (started - previousRender > 200) { sampleStart = started; sampleFrames = sampleCost = 0; }
    previousRender = started;
    renderer.render(scene, camera);
    sampleCost += performance.now() - started;
    sampleFrames++;
    if (performance.now() - sampleStart >= 1000) {
      mount.dataset.renderRate = String(Math.round(sampleFrames * 1000 / (performance.now() - sampleStart)));
      mount.dataset.renderMs = (sampleCost / sampleFrames).toFixed(2);
      mount.dataset.renderCount = String(renderer.info.render.frame);
      sampleStart = performance.now(); sampleFrames = sampleCost = 0;
    }
    mount.dataset.progress = progress.toFixed(3);
    mount.dataset.triangles = String(renderer.info.render.triangles);
    mount.dataset.shards = String(triangles.length);
    if (mount.dataset.renderState !== 'active') mount.dataset.renderState = 'active';
  }
  function resize() {
    const width = mount.clientWidth, height = mount.clientHeight;
    mobile = width < 701;
    camera.aspect = width / Math.max(1, height);
    camera.fov = mobile ? 42 : 38;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(renderPixelRatio(width, height, devicePixelRatio));
    renderer.setSize(width, height, false); update(lastState);
    settled();
  }
  function settled() {
    mount.dataset.renderState = 'idle';
    mount.dataset.renderCount = String(renderer.info.render.frame);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(mount); resize();
  mount.dataset.renderer = 'webgl';
  mount.dataset.scene = 'glass-logo';
  const contextLost = event => {
    event.preventDefault();
    queueMicrotask(() => { if (!disposed) onUnavailable?.(new Error('WebGL context lost.')); });
  };
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  return {
    update,
    settled,
    dispose() {
      if (disposed) return;
      disposed = true; observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      geometries.forEach(geometry => geometry.dispose());
      [face, edge, shardFace, shardEdge, lime, limeEdge, brass, trailMaterial, flashMaterial].forEach(material => material.dispose());
      flashMap.dispose(); environment.dispose(); pmrem.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      for (const key of ['renderer', 'scene', 'progress', 'triangles', 'shards', 'renderRate', 'renderMs', 'renderCount', 'renderState']) delete mount.dataset[key];
    },
  };
}
