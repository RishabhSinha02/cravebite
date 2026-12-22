import { surfaces } from "./materials.js";
import * as T from "three";
const V = T.Vector3,
  pi = Math.PI,
  mix = T.MathUtils.lerp;
const ramp = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
export async function createScene(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: location.search.includes("render"),
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 40);
  const group = new T.Group(),
    upper = new T.Group();
  scene.add(group);
  group.add(upper);
  let seed = 234;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const light = (x, y, z, power, color) => {
    let l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  };
  scene.add(new T.HemisphereLight(0xffeee1, 0xffad72, 1.25));
  light(-4, 6, 4, 2.1, 0xfff9ec);
  light(2, 3, -4, 3, 0xffdd9a);
  light(5, -1, 2, 0.65, 0xfffaff);
  const { baked, chocolate, surface, separation } = await surfaces();
  const filling = chocolate;
  const milkColor = new T.Color(0x743b20),
    centerColor = new T.Color(0x68331c);
  const dark = new T.MeshStandardMaterial({ color: 0x562511, roughness: 0.34 });
  const crumb = new T.MeshStandardMaterial({
    color: 0x461f0d,
    roughness: 0.93,
  });
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  // A quarter of a round iron. Keep the pockets on a Cartesian grid even
  // though the mesh follows the arc, so they stay square at the edges.
  const radius = 4.38,
    apex = 2.16,
    halfAngle = pi / 4;
  function point(a, r, z) {
    return new V(r * Math.sin(a), apex - r * Math.cos(a), z);
  }
  function grid(parent, mat, nx, ny, sample) {
    const geometry = new T.BufferGeometry(),
      pos = [],
      uv = [],
      colors = [],
      idx = [];
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const u = i / nx,
          v = j / ny,
          [p, c] = sample(u, v);
        pos.push(...p.toArray());
        uv.push((p.x + p.z * 0.29) / 3.4, (p.y + p.z * 0.52) / 3.4);
        colors.push(...(c ?? milkColor).toArray());
        if (i < nx && j < ny) {
          const k = j * (nx + 1),
            l = k + i,
            h = l + nx + 1;
          idx.push(l, l + 1, h, h, l + 1, h + 1);
        }
      }
    geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    if (colors.length)
      geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geometry.setIndex(idx);
    geometry.computeVertexNormals();
    return mesh(parent, geometry, mat);
  }
  const pitch = 0.835;
  function pocket(x, y) {
    const cell = (t) => Math.abs(t / pitch - Math.floor(t / pitch) - 0.5) * 2;
    const u = cell((apex - y + x) * Math.SQRT1_2),
      v = cell((apex - y - x) * Math.SQRT1_2);
    return ramp((u ** 8 + v ** 8) ** 0.125, 0.365, 0.89);
  }
  const base = new T.Color(0x702502),
    toast = new T.Color(0xfcb356);
  // The rim and filling share the same contact points as the strands.
  const contacts = [
    [-1.73, -0.65, 0.12],
    [-0.65, -1.43, 0.108],
    [0.43, -1.05, 0.127],
    [1.27, -0.69, 0.16],
    [-0.09, 0.61, 0.14],
    [0.18, -1.72, 0.14],
    [-0.74, 0.04, 0.139],
    [1.78, -0.54, 0.13],
    [-1.53, -1.36, 0.16],
  ];
  function spread(x, y) {
    let z =
      0.258 +
      0.026 *
        (Math.sin(8 * y + 2 * Math.cos(x * 2)) +
          0.36 * Math.cos(17 * y + x * 6)) +
      0.026 * Math.sin(7 * x + y * 3);
    for (const [px, py, width] of contacts) {
      z +=
        0.125 *
        Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * width * width));
    }
    return z;
  }
  for (const side of [1, -1]) {
    const parent = side === 1 ? upper : group;
    grid(parent, baked, 216, 148, (u, v) => {
      const a = (2 * u - 1) * halfAngle,
        r = mix(radius, 0.012, v),
        p = point(a, r, 0);
      const wall = pocket(p.x, p.y),
        noise = rand() - 0.5;
      const edge = Math.min(radius - r, r * Math.sin(halfAngle - Math.abs(a)));
      p.z =
        side *
        (0.55 +
          0.39 * wall +
          0.017 * noise +
          0.014 * Math.sin(11 * p.x + 6 * p.y) -
          0.08 * (1 - ramp(edge, 0, 0.09)));
      const c = base
        .clone()
        .lerp(toast, wall)
        .multiplyScalar(
          (0.86 +
            0.26 * noise +
            0.12 * Math.sin(4 * p.x + 2 * p.y) * Math.cos(p.x - 5 * p.y)) *
            (0.63 + 0.43 * wall),
        );
      return [p, c];
    });
    for (const sign of [-1, 1]) {
      grid(parent, baked, 128, 12, (u, v) => {
        const p = point(
          sign * halfAngle,
          radius * u,
          mix(0.24, 0.865, v) * side,
        );
        return [
          p,
          base
            .clone()
            .lerp(toast, v * 0.67)
            .multiplyScalar(0.7 + rand() * 0.31),
        ];
      });
    }
    // Continuous dipped lip, with a thin irregular edge that follows the iron.
    function coating(u, v) {
      const a = (u * 2 - 1) * halfAngle;
      const wave =
        Math.sin(32 * a + side) +
        0.46 * Math.sin(55 * a) +
        0.32 * Math.sin(87 * a);
      const w =
        0.17 +
        0.094 * wave +
        0.116 * Math.cos(12 * a) +
        0.036 * Math.sin(49 * a);
      const run =
        0.22 * Math.exp(-((a + 0.16 * side) ** 2) * 210) +
        0.15 * Math.exp(-((a - 0.43 * side) ** 2) * 340);
      const angle = -0.72 + v * (pi + 1.18);
      const r =
        radius -
        0.075 +
        (0.225 + 0.043 * Math.cos(9 * a + side) + 0.02 * wave) *
          Math.sin(angle) +
        0.007 * wave +
        0.046 * Math.sin(11 * a + v * 6) +
        0.024 * Math.cos(18 * a - v * 8) +
        (0.096 + 0.06 * Math.sin(16 * a)) * Math.exp(-((v - 0.56) ** 2) * 108) -
        (w - 0.15) * (1 - ramp(v, 0, 0.4));
      const p = point(a, r, 0);
      p.z =
        side *
        (0.58 +
          0.393 * Math.cos(angle) +
          0.014 * wave +
          0.053 * Math.sin(8 * a + side) -
          run * ramp(v, 0.26, 0.69) * side -
          0.35 * (1 - pocket(p.x, p.y)) * (1 - ramp(v, 0, 0.21)));
      return p;
    }
    grid(parent, chocolate, 196, 36, (u, v) => [coating(u, v)]);
    for (const end of [0, 1]) {
      grid(parent, chocolate, 36, 6, (u, v) => [
        coating(end, u).lerp(
          point((2 * end - 1) * halfAngle, radius - 0.14, side * 0.54),
          v,
        ),
      ]);
    }
    grid(parent, filling, 120, 16, (u, v) => {
      const a = (2 * u - 1) * halfAngle;
      const bulge = 0.105 * Math.sin(19 * a + side) + 0.048 * Math.sin(43 * a);
      return [
        point(
          a,
          radius - 0.08 + (0.235 + bulge) * Math.sin(pi * v),
          side *
            (0.01 +
              0.43 * v +
              0.095 * Math.sin(14 * a + v * 3) +
              0.055 * Math.cos(23 * a - side)),
        ),
        centerColor,
      ];
    });
    // A shallow layer of spread with knife marks, pooling against the lip.
    grid(parent, filling, 112, 74, (u, v) => {
      const p = point((2 * u - 1) * halfAngle, radius * (1 - v), 0);
      p.z = side * spread(p.x, p.y);
      return [p, centerColor];
    });
    for (const sign of [-1, 1]) {
      grid(parent, filling, 96, 8, (u, v) => [
        point(sign * halfAngle, radius * u, side * (0.31 * v - 0.015)),
        centerColor,
      ]);
    }
  }
  const ball = new T.SphereGeometry(1, 20, 14);
  function sampleFilling() {
    return point((rand() - 0.5) * 1.35, 0.55 + Math.sqrt(rand()) * 3.53, 0);
  }
  const strands = [];
  for (const [i, [x, y, width]] of contacts.entries()) {
    const curve = new T.LatheGeometry(
      Array.from({ length: 21 }, (_, j) => {
        const f = j / 20;
        return new T.Vector2(
          width * (0.54 + 1.36 * Math.pow(Math.abs(2 * f - 1), 5)),
          f - 0.5,
        );
      }),
      12,
    );
    const m = mesh(group, curve, dark, x, y, 0.2);
    m.rotation.x = pi / 2;
    strands.push({ m, limit: 0.37 + i * 0.119 });
  }
  const rock = new T.IcosahedronGeometry(1, 0);
  const vertices = rock.attributes.position;
  for (let j = 0; j < vertices.count; j++) {
    const x = vertices.getX(j),
      y = vertices.getY(j),
      z = vertices.getZ(j);
    const k = 0.95 + 0.22 * Math.sin(x * 9 + y * 13 + z * 5);
    vertices.setXYZ(j, x * k, y * 0.62 * k, z * k);
  }
  rock.computeVertexNormals();
  const bits = new T.InstancedMesh(rock, crumb, 195),
    dummy = new T.Object3D();
  group.add(bits);
  bits.frustumCulled = false;
  const drops = Array.from({ length: bits.count }, (_, i) => {
    bits.setColorAt(i, new T.Color().setScalar(0.4 + rand() * 1.55));
    return [
      ...sampleFilling().toArray().slice(0, 2),
      0.017 + rand() ** 3 * 0.096,
      rand() * 0.08,
      rand() * 7,
    ];
  });
  const landing = drops.map(([x, y]) => spread(x, y));
  // Trace one ribbon back and forth across the surface, letting it settle
  // into each recess rather than leaving tubes suspended above the crust.
  const points = [];
  for (let j = 0; j <= 480; j++) {
    const f = j / 480,
      a = -0.687 + 1.137 * f;
    const r =
      2.86 +
      1.18 * f +
      0.9 * Math.sin(f * pi * 9.93) * Math.sin(pi * f) ** 0.48;
    const p = point(a, r, 0);
    p.z = 0.994 - 0.255 * (1 - pocket(p.x, p.y));
    points.push(p);
  }
  const lip = [
    point(0.45, radius - 0.15, 0.96),
    point(0.45, radius + 0.21, 0.81),
    point(0.45, radius + 0.31, 0.47),
    point(0.45, radius + 0.34, 0.16),
  ];
  const path = new T.CatmullRomCurve3([...points, ...lip]);
  path.arcLengthDivisions = 1100;
  const segments = 720;
  const drizzle = mesh(
    upper,
    new T.TubeGeometry(path, segments, 0.055, 10, false),
    dark,
  );
  const bead = mesh(upper, ball, dark);
  let size = 0;
  function render(t, tilt = 0, pixels = 900, view) {
    if (size !== pixels) {
      size = pixels;
      renderer.setSize(size, size, false);
    }
    const macro = ramp(t, 0, 0.17) - ramp(t, 0.17, 0.31);
    const opened = ramp(t, 0.24, 0.44) - ramp(t, 0.66, 0.77);
    const overhead = ramp(t, 0.73, 0.96);
    camera.position.z =
      (11.9 + 0.59 * (1 - ramp(t, 0, 0.18))) / (1 + 1.12 * macro) +
      1.55 * opened;
    group.rotation.set(
      -1.04 - 0.18 * opened + 0.9 * overhead + 0.14 * macro,
      0.12 + tilt - 0.1 * opened,
      -0.26 + 0.36 * opened + 0.34 * overhead,
      "YXZ",
    );
    group.position.set(
      0.115 * (1 - ramp(t, 0, 0.18)) - macro * 0.04,
      -1.03 * opened - 0.27 * macro,
      -0.4 * opened,
    );
    upper.position.z =
      opened * 2.35 - 0.055 * Math.sin(pi * ramp(t, 0.75, 0.81));
    strands.forEach(({ m, limit }) => {
      const k = opened / limit;
      const neck = (1 - ramp(k, 0.7, 1)) / (1 + 0.96 * k);
      m.visible = opened > 0.001 && neck > 0.002;
      m.scale.set(neck, Math.max(0.01, upper.position.z + 0.04), neck);
      m.position.z = 0.25 + upper.position.z / 2;
    });
    drops.forEach(([x, y, r, delay, spin], i) => {
      const f = ramp(t, 0.47 + delay, 0.62 + delay);
      const h =
        f < 0.8
          ? 1.72 * (1 - (f / 0.8) ** 2)
          : 0.17 * Math.sin((f - 0.8) * 5 * pi);
      dummy.position.set(x, y + 0.32 * (1 - f), landing[i] + r * 0.48 + h);
      dummy.rotation.set(spin * f, spin * 2 * f, spin);
      dummy.scale.setScalar(r * ramp(f, 0, 0.17));
      dummy.updateMatrix();
      bits.setMatrixAt(i, dummy.matrix);
    });
    bits.instanceMatrix.needsUpdate = true;
    const pour = ramp(t, 0.76, 0.988);
    const drawn = Math.round(pour * segments);
    drizzle.geometry.setDrawRange(0, drawn * 60);
    drizzle.visible = bead.visible = drawn > 0;
    if (drawn) {
      path.getPointAt(pour, bead.position);
      const size = 0.06 + 0.062 * ramp(pour, 0.91, 1);
      bead.scale.set(size, size, size * (1 + 0.48 * ramp(pour, 0.93, 1)));
    }
    separation.value = opened;
    if (view) {
      camera.position.z = 13;
      group.rotation.set(view[0], 0, view[1], "XYZ");
    }
    renderer.render(scene, camera);
  }
  return {
    render,
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      surface.dispose();
      renderer.dispose();
    },
  };
}
