import * as THREE from 'three';
import { logoPose, renderPixelRatio } from './logo-motion.js';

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

export async function createLogoScene(mount, onUnavailable) {
  const texture = await new THREE.TextureLoader().loadAsync('/assets/basalt-texture.webp');
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(1.6, 1.6);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
  catch (error) { texture.dispose(); throw error; }
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
  scene.add(new THREE.HemisphereLight(0xf0f2e8, 0x242920, 1.4));
  const key = new THREE.DirectionalLight(0xfff9e8, 3.8);
  key.position.set(-4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb9ceab, 2);
  rim.position.set(5, 2, -4); scene.add(rim);
  const glow = new THREE.PointLight(0xd7ff3f, 7, 8, 2);
  glow.position.set(-1.4, -.2, 1); scene.add(glow);

  const face = new THREE.MeshStandardMaterial({
    color: 0xd9d6c7, map: texture, bumpMap: texture, bumpScale: .065,
    roughness: .56, metalness: .08,
  });
  face.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec3 grain = texture2D(map, vMapUv).rgb;
        diffuseColor.rgb *= .52 + .48 * grain;
      #endif
    `);
  };
  const edge = new THREE.MeshStandardMaterial({
    color: 0x737769, map: texture, bumpMap: texture, bumpScale: .075,
    roughness: .42, metalness: .28,
  });
  const lime = new THREE.MeshBasicMaterial({ color: 0xd7ff3f, toneMapped: false });
  const limeEdge = new THREE.MeshStandardMaterial({ color: 0x9bb82d, roughness: .35, metalness: .15 });
  const logo = new THREE.Group();
  scene.add(logo);
  const shapes = createLogoShapes();
  const geometries = [];
  function extrude(shape, depth, material, bevel) {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
      bevelSegments: 2, curveSegments: 24, steps: 1,
    });
    geometry.translate(0, 0, -depth / 2);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    logo.add(mesh);
    return mesh;
  }
  const crown = extrude(shapes.crown, .64, [face, edge], .035);
  const lower = extrude(shapes.lower, .64, [face, edge], .035);
  const inset = extrude(shapes.inset, .47, [lime, limeEdge], .014);
  inset.position.z = -.26;
  mount.append(renderer.domElement);
  let disposed = false, mobile = false;
  let lastState = { progress: 0, x: 0, y: 0, paused: true };
  const lookAt = new THREE.Vector3();
  let sampleStart = performance.now(), sampleFrames = 0, sampleCost = 0, previousRender = 0;

  function update(state) {
    if (disposed) return;
    lastState = state;
    const { progress, x, y, paused } = state;
    const pose = logoPose(progress, paused);
    logo.rotation.set(-.04 + (paused ? 0 : y * .07), -.24 + (paused ? 0 : x * .14) + pose.resolve * .15, .015);
    logo.position.set(mobile ? 0 : .95 + pose.open * .65, mobile ? 1.55 - pose.open * .25 : .35, 0);
    logo.scale.setScalar(pose.scale);
    crown.position.set(...pose.crown);
    lower.position.set(...pose.lower);
    crown.rotation.set(pose.open * -.12, pose.open * -.24, pose.open * -.08);
    lower.rotation.set(pose.open * .12, pose.open * .2, pose.open * .07);
    inset.position.z = pose.coreZ;
    glow.intensity = 7 + pose.open * 4;
    camera.position.set(paused ? 0 : x * .12, mobile ? 0 : .25, mobile ? 12.3 + pose.open * 1.25 : 10.7 + pose.resolve * 3.2);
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
  mount.dataset.scene = 'extruded-logo';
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
      [face, edge, lime, limeEdge].forEach(material => material.dispose());
      texture.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
      for (const key of ['renderer', 'scene', 'progress', 'triangles', 'renderRate', 'renderMs', 'renderCount', 'renderState']) delete mount.dataset[key];
    },
  };
}
