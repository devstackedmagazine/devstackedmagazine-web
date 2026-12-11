import * as THREE from 'three';

// Small seeded random generator so the shards break the same way on every visit.
export function seededRandom(seed = 1) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const area = ([a, b, c]) => Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;

// Split a flat shape into triangles that tile it exactly. Triangles keep being cut
// across their longest edge until they are small enough, and they end up smaller
// near the impact point, the way glass breaks around a bullet hole.
export function fractureShape(shape, impact, { random = seededRandom(7), nearArea = .004, farArea = .05, falloff = 1.6 } = {}) {
  const { shape: contour, holes } = shape.extractPoints(24);
  const faces = THREE.ShapeUtils.triangulateShape(contour, holes);
  const points = [...contour, ...holes.flat()];
  const pending = faces.map(face => face.map(index => points[index].clone()));
  const shards = [];
  while (pending.length) {
    const triangle = pending.pop();
    const center = triangle[0].clone().add(triangle[1]).add(triangle[2]).divideScalar(3);
    const distance = center.distanceTo(impact);
    const limit = nearArea + (farArea - nearArea) * Math.min(1, distance / falloff);
    if (area(triangle) <= limit) { shards.push(triangle); continue; }
    let longest = 0, length = -1;
    for (let i = 0; i < 3; i++) {
      const edge = triangle[i].distanceTo(triangle[(i + 1) % 3]);
      if (edge > length) { length = edge; longest = i; }
    }
    const a = triangle[longest], b = triangle[(longest + 1) % 3], c = triangle[(longest + 2) % 3];
    const cut = a.clone().lerp(b, .32 + random() * .36);
    pending.push([a, cut, c], [cut, b, c]);
  }
  return shards;
}

// Turn the flat shards into thin prisms. Faces and sides go into separate geometries so
// each can use its own glass material, and every vertex carries its shard's centre,
// flight direction, spin axis and speed for the vertex shader.
export function buildShardGeometries(triangles, depth, impact, push, random = seededRandom(11)) {
  const face = { position: [], normal: [], center: [], direction: [], axis: [], motion: [] };
  const side = { position: [], normal: [], center: [], direction: [], axis: [], motion: [] };
  const half = depth / 2;
  const v = new THREE.Vector3();
  for (const triangle of triangles) {
    const center = new THREE.Vector3((triangle[0].x + triangle[1].x + triangle[2].x) / 3, (triangle[0].y + triangle[1].y + triangle[2].y) / 3, 0);
    const radial = new THREE.Vector3(center.x - impact.x, center.y - impact.y, 0);
    const distance = radial.length();
    radial.normalize();
    const direction = radial.multiplyScalar(1.15).add(push.clone().multiplyScalar(.45))
      .add(new THREE.Vector3(random() - .5, random() - .5, random() - .35).multiplyScalar(.7)).normalize();
    const axis = new THREE.Vector3(random() - .5, random() - .5, random() - .5).normalize();
    const speed = (2.6 - Math.min(distance, 2.2) * .7) * (.75 + random() * .6);
    const spin = (random() < .5 ? -1 : 1) * (2 + random() * 6);
    const add = (target, position, normal) => {
      target.position.push(position.x, position.y, position.z);
      target.normal.push(normal.x, normal.y, normal.z);
      target.center.push(center.x, center.y, 0);
      target.direction.push(direction.x, direction.y, direction.z);
      target.axis.push(axis.x, axis.y, axis.z);
      target.motion.push(speed, spin);
    };
    // Wind each triangle counter-clockwise so the front face points at the camera.
    const [a, b, c] = (triangle[1].x - triangle[0].x) * (triangle[2].y - triangle[0].y) - (triangle[2].x - triangle[0].x) * (triangle[1].y - triangle[0].y) > 0 ? triangle : [triangle[0], triangle[2], triangle[1]];
    const front = [a, b, c].map(p => new THREE.Vector3(p.x, p.y, half));
    const back = [a, c, b].map(p => new THREE.Vector3(p.x, p.y, -half));
    front.forEach(p => add(face, p, v.set(0, 0, 1)));
    back.forEach(p => add(face, p, v.set(0, 0, -1)));
    for (let i = 0; i < 3; i++) {
      const p = [a, b, c][i], q = [a, b, c][(i + 1) % 3];
      const normal = new THREE.Vector3(q.y - p.y, -(q.x - p.x), 0).normalize();
      const quad = [[p, half], [q, half], [q, -half], [p, half], [q, -half], [p, -half]];
      quad.forEach(([point, z]) => add(side, new THREE.Vector3(point.x, point.y, z), normal));
    }
  }
  const toGeometry = data => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(data.position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(data.normal, 3));
    geometry.setAttribute('aCenter', new THREE.Float32BufferAttribute(data.center, 3));
    geometry.setAttribute('aDirection', new THREE.Float32BufferAttribute(data.direction, 3));
    geometry.setAttribute('aAxis', new THREE.Float32BufferAttribute(data.axis, 3));
    geometry.setAttribute('aMotion', new THREE.Float32BufferAttribute(data.motion, 2));
    geometry.computeBoundingSphere();
    geometry.boundingSphere.radius += 12; // shards travel far from where they start
    return geometry;
  };
  return { faces: toGeometry(face), sides: toGeometry(side) };
}

// Glass: strong reflections, a bright rim at grazing angles and a little body colour,
// drawn over the real landscape behind the transparent canvas.
export function glassMaterial({ opacity, color, rim, shards = null, fade = null, edgeAlpha = .6, reflections = 2.2, icy = false, clearcoat = 1, emissive = 0x000000 }) {
  const material = new THREE.MeshPhysicalMaterial({
    color, emissive, metalness: 0, roughness: .05, transparent: true, opacity, depthWrite: false,
    side: THREE.DoubleSide, clearcoat, clearcoatRoughness: .03, envMapIntensity: reflections,
    specularIntensity: 1, ior: 1.5,
    ...(icy ? { roughness: .02, iridescence: .45, iridescenceIOR: 1.25, iridescenceThicknessRange: [180, 420], sheen: .25, sheenColor: new THREE.Color(0xcfe9ff) } : {}),
  });
  // three.js reuses a compiled program when the hook's source text matches, so each
  // variant needs its own key or the shard motion would never compile.
  material.customProgramCacheKey = () => `glass:${shards ? 'shards' : 'whole'}:${fade ? 'fade' : ''}:${rim.join(',')}:${edgeAlpha}:${icy}`;
  material.onBeforeCompile = shader => {
    if (shards) {
      shader.uniforms.uBreak = shards;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float uBreak;
          attribute vec3 aCenter; attribute vec3 aDirection; attribute vec3 aAxis; attribute vec2 aMotion;
          vec3 spinAround(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          objectNormal = spinAround(objectNormal, aAxis, aMotion.y * uBreak);`)
        .replace('#include <begin_vertex>', `vec3 transformed = aCenter + spinAround(position - aCenter, aAxis, aMotion.y * uBreak)
            + aDirection * aMotion.x * uBreak * 1.75 + vec3(0.0, -0.7 * uBreak * uBreak, 0.0);`);
    }
    if (fade) {
      shader.uniforms.uFade = fade;
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uFade;`);
    }
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
      float edgeLight = pow(1.0 - facing, 2.2);
      gl_FragColor.rgb += edgeLight * vec3(${rim.join(', ')});
      gl_FragColor.a = clamp(gl_FragColor.a + edgeLight * ${edgeAlpha.toFixed(3)}, 0.0, 1.0)${fade ? ' * uFade' : ''};`);
  };
  return material;
}
