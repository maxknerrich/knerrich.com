import { clink, lift, unlock } from "./card-sound.ts";
import { ASPECT, fonts, ink, logo, METAL, PRINT_HEIGHT, PRINT_WIDTH } from "./card-print.ts";

const HEIGHT = 1;
const WIDTH = ASPECT;
const DEPTH = 0.014;
const CORNER = 0.06;
const ARC_STEPS = 10;
const PROFILE_STEPS = 6;
const FOV = 26;
const STEP = 1 / 240;
const FLIP_AFTER_MS = 900;
const HINT_AFTER_MS = 1600;
const TAP_SLOP_PX = 6;
const TURN_STIFFNESS = 55;
const TURN_DAMPING = 10;
const FLIP_KICK = 4;
const LOOKAHEAD_S = 0.12;
const GRAVITY = 30;
const RESTITUTION = 0.3;
const TAP_SPEED = 0.5;
const BOUNCE_SPEED = 1;
const CLINK_SPEED = 7;
const FALL_PITCH = 0.03;
const TOSS_SPEED = 6;
const LANDING_SWING = 0.02;
const EXPOSURE = 1.05;
const BRUSH_TILT = 0.05;
const DRIFT = { yaw: 0.45, pitch: 0.18, yawRate: 0.32, pitchRate: 0.21, lingerMs: 8000 } as const;

const STUDIO = {
  backdrop: 0.06,
  lights: [
    { size: [14, 1.4], at: [-1, 2.6, 7], glow: 5, tilt: -0.5 },
    { size: [10, 10], at: [0, 7, 0], glow: 0.8, tilt: 0 },
    { size: [2, 9], at: [-5, 0, 2.5], glow: 1.6, tilt: 0 },
    { size: [2, 9], at: [5, 0, 2.5], glow: 1.1, tilt: 0 },
    { size: [16, 8], at: [0, -4, 9], glow: 0.7, tilt: 0 },
  ],
} as const;

const FINISH = {
  silver: { roughness: 0.3, grain: 0.035 },
  black: { roughness: 0.34, grain: 0.05, metalness: 0.1 },
  etched: { roughness: 0.55 },
  ink: { roughness: 0.92, specular: 0.2 },
  edge: { roughness: 0.35, metalness: 0.6 },
} as const;

type Vec3 = [number, number, number];
type Quat = [number, number, number, number];

const length3 = ([x, y, z]: Vec3) => Math.hypot(x, y, z);
const scale3 = ([x, y, z]: Vec3, k: number): Vec3 => [x * k, y * k, z * k];
const add3 = ([ax, ay, az]: Vec3, [bx, by, bz]: Vec3): Vec3 => [ax + bx, ay + by, az + bz];
const dot3 = ([ax, ay, az]: Vec3, [bx, by, bz]: Vec3) => ax * bx + ay * by + az * bz;
const cross3 = ([ax, ay, az]: Vec3, [bx, by, bz]: Vec3): Vec3 => [
  ay * bz - az * by,
  az * bx - ax * bz,
  ax * by - ay * bx,
];
const normalize3 = (v: Vec3): Vec3 => scale3(v, 1 / (length3(v) || 1));

const axisAngle = ([x, y, z]: Vec3, angle: number): Quat => {
  const s = Math.sin(angle / 2);
  return [x * s, y * s, z * s, Math.cos(angle / 2)];
};
const multiply = ([ax, ay, az, aw]: Quat, [bx, by, bz, bw]: Quat): Quat => [
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
  aw * bw - ax * bx - ay * by - az * bz,
];
const conjugate = ([x, y, z, w]: Quat): Quat => [-x, -y, -z, w];
const negate = ([x, y, z, w]: Quat): Quat => [-x, -y, -z, -w];
const dot4 = ([ax, ay, az, aw]: Quat, [bx, by, bz, bw]: Quat) =>
  ax * bx + ay * by + az * bz + aw * bw;
const normalize4 = (q: Quat): Quat => {
  const [x, y, z, w] = q;
  const l = Math.hypot(x, y, z, w) || 1;
  return [x / l, y / l, z / l, w / l];
};
const euler = (x: number, y: number, z: number) =>
  multiply(multiply(axisAngle([1, 0, 0], x), axisAngle([0, 1, 0], y)), axisAngle([0, 0, 1], z));

const rotate = (q: Quat, w: Vec3, dt: number) => {
  const speed = length3(w);
  if (speed === 0) return q;
  return normalize4(multiply(axisAngle(scale3(w, 1 / speed), speed * dt), q));
};

const rotation = ([x, y, z, w]: Quat) => [
  1 - 2 * (y * y + z * z),
  2 * (x * y + z * w),
  2 * (x * z - y * w),
  2 * (x * y - z * w),
  1 - 2 * (x * x + z * z),
  2 * (y * z + x * w),
  2 * (x * z + y * w),
  2 * (y * z - x * w),
  1 - 2 * (x * x + y * y),
];

const model = (q: Quat, y: number) => {
  const [a, b, c, d, e, f, g, h, i] = rotation(q);
  return new Float32Array([a, b, c, 0, d, e, f, 0, g, h, i, 0, 0, y, 0, 1]);
};

const perspective = (fov: number, aspect: number, near: number, far: number) => {
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  const range = 1 / (near - far);
  return new Float32Array([
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (far + near) * range,
    -1,
    0,
    0,
    2 * far * near * range,
    0,
  ]);
};

type Spring = { x: number; v: number; target: number; stiffness: number; damping: number };

const spring = (x: number, stiffness: number, damping: number, target = x): Spring => ({
  x,
  v: 0,
  target,
  stiffness,
  damping,
});

const advance = (s: Spring, dt: number) => {
  s.v += (-s.stiffness * (s.x - s.target) - s.damping * s.v) * dt;
  s.x += s.v * dt;
};

const settled = (s: Spring) => Math.abs(s.x - s.target) < 1e-4 && Math.abs(s.v) < 1e-3;

const FRONT: Quat = [0, 0, 0, 1];
const BACK = axisAngle([0, 1, 0], Math.PI);

type Turn = { q: Quat; w: Vec3; target: Quat };

const offset = ({ q, w, target }: Turn): Vec3 => {
  let error = multiply(target, conjugate(q));
  if (error[3] < 0) error = negate(error);
  if (error[3] < 0.2 && dot3([error[0], error[1], error[2]], w) < 0) error = negate(error);
  const [x, y, z, cosine] = error;
  const sine = Math.sqrt(Math.max(0, 1 - cosine * cosine));
  if (sine < 1e-6) return [0, 0, 0];
  return scale3([x, y, z], (2 * Math.acos(Math.min(1, cosine))) / sine);
};

const advanceTurn = (turn: Turn, dt: number) => {
  turn.w = scale3(add3(turn.w, scale3(offset(turn), TURN_STIFFNESS * dt)), 1 - TURN_DAMPING * dt);
  turn.q = rotate(turn.q, turn.w, dt);
};

const turnSettled = (turn: Turn) => length3(offset(turn)) < 1e-3 && length3(turn.w) < 1e-3;

const nearestRest = ({ q, w }: Turn) => {
  const ahead = rotate(q, w, LOOKAHEAD_S);
  return Math.abs(dot4(ahead, FRONT)) >= Math.abs(dot4(ahead, BACK)) ? FRONT : BACK;
};

const STRIDE = 13;
const KIND = { front: 0, back: 1, edge: 2 } as const;

const slab = () => {
  const edge = DEPTH / 2;
  const ax = WIDTH / 2 - edge;
  const ay = HEIGHT / 2 - edge;
  const radius = CORNER - edge;
  const corners = [
    [ax - radius, ay - radius, 0],
    [radius - ax, ay - radius, 90],
    [radius - ax, radius - ay, 180],
    [ax - radius, radius - ay, 270],
  ] as const;
  const outline = corners.flatMap(([cx, cy, start]) =>
    Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
      const angle = ((start + (90 * step) / ARC_STEPS) * Math.PI) / 180;
      return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle), angle };
    }),
  );

  const data: number[] = [];
  const indices: number[] = [];
  const vertex = (position: Vec3, normal: Vec3, tangent: Vec3, kind: number, side: number) => {
    const [x, y] = position;
    const u = (x + WIDTH / 2) / WIDTH;
    data.push(...position, ...normal, kind === KIND.back ? 1 - u : u, (y + HEIGHT / 2) / HEIGHT);
    data.push(...tangent, kind, side);
    return data.length / STRIDE - 1;
  };

  for (const [kind, facing] of [
    [KIND.front, 1],
    [KIND.back, -1],
  ] as const) {
    const normal: Vec3 = [0, 0, facing];
    const tangent: Vec3 = [facing, 0, 0];
    const centre = vertex([0, 0, edge * facing], normal, tangent, kind, facing);
    const ring = outline.map(({ x, y }) =>
      vertex([x, y, edge * facing], normal, tangent, kind, facing),
    );
    ring.forEach((index, i) => {
      const next = ring[(i + 1) % ring.length] ?? index;
      indices.push(...(facing > 0 ? [centre, index, next] : [centre, next, index]));
    });
  }

  const rings = Array.from({ length: PROFILE_STEPS + 1 }, (_, step) => {
    const phi = -Math.PI / 2 + (Math.PI * step) / PROFILE_STEPS;
    return outline.map(({ x, y, angle }) => {
      const out: Vec3 = [
        Math.cos(angle) * Math.cos(phi),
        Math.sin(angle) * Math.cos(phi),
        Math.sin(phi),
      ];
      const position: Vec3 = [x + out[0] * edge, y + out[1] * edge, out[2] * edge];
      return vertex(
        position,
        out,
        [-Math.sin(angle), Math.cos(angle), 0],
        KIND.edge,
        Math.sin(phi),
      );
    });
  });
  rings.forEach((ring, step) => {
    const above = rings[step + 1];
    if (!above) return;
    ring.forEach((index, i) => {
      const j = (i + 1) % ring.length;
      const [a, b, c, d] = [index, ring[j], above[i], above[j]];
      if (b === undefined || c === undefined || d === undefined) return;
      indices.push(a, d, b, a, c, d);
    });
  });
  return { data: new Float32Array(data), indices: new Uint16Array(indices) };
};

const VERTEX = `#version 300 es
in vec3 position;
in vec3 normal;
in vec2 uv;
in vec3 tangent;
in float kind;
in float side;
uniform mat4 model;
uniform mat4 projection;
uniform float distance;
out vec3 vWorld;
out vec3 vNormal;
out vec3 vTangent;
out vec2 vUv;
out float vKind;
out float vSide;
void main() {
  vec4 world = model * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = mat3(model) * normal;
  vTangent = mat3(model) * tangent;
  vUv = uv;
  vKind = kind;
  vSide = side;
  gl_Position = projection * vec4(world.xy, world.z - distance, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
const float BRUSH_TILT = ${BRUSH_TILT.toFixed(3)};
in vec3 vWorld;
in vec3 vNormal;
in vec3 vTangent;
in vec2 vUv;
in float vKind;
in float vSide;
out vec4 color;
uniform sampler2D sheet;
uniform float distance;
uniform mat3 drift;
uniform vec3 lightCentre[${STUDIO.lights.length}];
uniform vec3 lightU[${STUDIO.lights.length}];
uniform vec3 lightV[${STUDIO.lights.length}];
uniform vec3 lightSize[${STUDIO.lights.length}];
uniform float backdrop;
uniform vec3 silver;
uniform vec3 black;
uniform vec3 etched;
uniform vec3 ink;
uniform float exposure;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fibres(vec2 uv, float rows) {
  float row = uv.y * rows;
  float fade = clamp(1.5 - fwidth(row), 0.0, 1.0);
  float line = hash(vec2(floor(row), rows)) - 0.5;
  float streak = noise(vec2(uv.x * 22.0, row)) - 0.5;
  return (line * 0.5 + streak) * fade;
}

float grain(vec2 uv) {
  return fibres(uv, 220.0) * 0.6 + fibres(uv, 640.0) * 0.4;
}

float studio(vec3 origin, vec3 direction, float roughness) {
  float light = backdrop;
  for (int i = 0; i < ${STUDIO.lights.length}; i++) {
    vec3 facing = normalize(-lightCentre[i]);
    float approach = dot(direction, facing);
    if (approach >= -1e-4) continue;
    float t = dot(lightCentre[i] - origin, facing) / approach;
    if (t <= 0.0) continue;
    vec3 hit = origin + direction * t - lightCentre[i];
    vec2 local = abs(vec2(dot(hit, lightU[i]), dot(hit, lightV[i])));
    vec2 extent = lightSize[i].xy * 0.5;
    float blur = 0.15 + roughness * t * 1.1;
    vec2 inside = smoothstep(extent + blur, extent - blur, local);
    light += lightSize[i].z * inside.x * inside.y;
  }
  return light;
}

float irradiance(vec3 origin, vec3 normal) {
  float total = backdrop;
  for (int i = 0; i < ${STUDIO.lights.length}; i++) {
    vec3 to = lightCentre[i] - origin;
    float area = lightSize[i].x * lightSize[i].y;
    total += lightSize[i].z * area * max(dot(normal, normalize(to)), 0.0) / (3.1416 * dot(to, to));
  }
  return total;
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec3 normal = normalize(vNormal);
  vec3 tangent = normalize(vTangent);
  vec3 bitangent = cross(normal, tangent);
  float side = step(0.5, vKind) * (1.0 - step(1.5, vKind));
  vec2 printUv = vec2(vUv.x, (1.0 - vUv.y) * 0.5 + side * 0.5);
  float printed = texture(sheet, printUv).r;

  float brushed = grain(vUv);
  vec2 dv = vec2(0.0, 0.0015);
  float slope = grain(vUv + dv) - grain(vUv - dv);

  vec3 albedo;
  float metalness;
  float roughness;
  float specular = 1.0;
  if (vKind < 0.5) {
    albedo = mix(silver * (1.0 + brushed * ${FINISH.silver.grain}), ink, printed);
    metalness = 1.0 - printed;
    roughness = mix(${FINISH.silver.roughness} + brushed * 0.07, ${FINISH.ink.roughness}, printed);
    specular = mix(1.0, ${FINISH.ink.specular}, printed);
    normal = normalize(normal + bitangent * slope * BRUSH_TILT * (1.0 - printed));
  } else if (vKind < 1.5) {
    albedo = mix(black * (1.0 + brushed * ${FINISH.black.grain}), etched, printed);
    metalness = mix(${FINISH.black.metalness}, 1.0, printed);
    roughness = mix(${FINISH.black.roughness} + brushed * 0.07, ${FINISH.etched.roughness}, printed);
    vec2 texel = vec2(3.0 / ${PRINT_WIDTH}.0, 3.0 / ${PRINT_HEIGHT * 2}.0);
    float east = textureLod(sheet, printUv + vec2(texel.x, 0.0), 2.0).r;
    float west = textureLod(sheet, printUv - vec2(texel.x, 0.0), 2.0).r;
    float south = textureLod(sheet, printUv + vec2(0.0, texel.y), 2.0).r;
    float north = textureLod(sheet, printUv - vec2(0.0, texel.y), 2.0).r;
    normal = normalize(normal + tangent * (east - west) * 0.9 + bitangent * (south - north) * 0.9 + bitangent * slope * BRUSH_TILT);
  } else {
    albedo = mix(black, silver, smoothstep(-0.15, 0.15, vSide));
    metalness = ${FINISH.edge.metalness};
    roughness = ${FINISH.edge.roughness};
  }

  vec3 eye = vec3(0.0, 0.0, distance);
  vec3 view = normalize(eye - vWorld);
  vec3 reflected = reflect(-view, normal);
  vec3 origin = drift * vWorld;
  float cosine = max(dot(normal, view), 0.0);
  vec3 base = mix(vec3(0.04 * specular), albedo, metalness);
  vec3 fresnel = base + (max(vec3(1.0 - roughness), base) - base) * pow(1.0 - cosine, 5.0);
  vec3 shine = fresnel * studio(origin, drift * reflected, roughness);
  vec3 diffuse = albedo * (1.0 - metalness) * irradiance(origin, drift * normal);
  color = vec4(pow(aces((shine + diffuse) * exposure), vec3(1.0 / 2.2)), 1.0);
}`;

const linear = (values: readonly number[]) =>
  values.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

const panels = () =>
  STUDIO.lights.map(({ size: [width, height], at, glow, tilt }) => {
    const centre: Vec3 = [...at];
    const facing = normalize3(scale3(centre, -1));
    const up: Vec3 = Math.abs(facing[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0];
    const across = normalize3(cross3(up, facing));
    const along = cross3(facing, across);
    const u = add3(scale3(across, Math.cos(tilt)), scale3(along, Math.sin(tilt)));
    const v = add3(scale3(across, -Math.sin(tilt)), scale3(along, Math.cos(tilt)));
    return { centre, u, v, size: [width, height, glow] };
  });

const sheet = () => {
  const element = document.createElement("canvas");
  element.width = PRINT_WIDTH;
  element.height = PRINT_HEIGHT * 2;
  const context = element.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  context.fillStyle = "#000";
  context.fillRect(0, 0, element.width, element.height);
  context.fillStyle = "#fff";
  ink(context);
  context.translate(0, PRINT_HEIGHT);
  logo(context);
  return element;
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("No shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed");
  }
  return shader;
};

const program = (gl: WebGL2RenderingContext) => {
  const linked = gl.createProgram();
  gl.attachShader(linked, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(linked, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(linked);
  if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(linked) ?? "Link failed");
  }
  return linked;
};

const ATTRIBUTES = [
  ["position", 3],
  ["normal", 3],
  ["uv", 2],
  ["tangent", 3],
  ["kind", 1],
  ["side", 1],
] as const;

const upload = (gl: WebGL2RenderingContext, linked: WebGLProgram) => {
  const { data, indices } = slab();
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  let at = 0;
  for (const [name, size] of ATTRIBUTES) {
    const location = gl.getAttribLocation(linked, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, STRIDE * 4, at * 4);
    at += size;
  }

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, sheet());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const filtering = gl.getExtension("EXT_texture_filter_anisotropic");
  if (filtering) {
    const most = Number(gl.getParameter(filtering.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
    gl.texParameterf(gl.TEXTURE_2D, filtering.TEXTURE_MAX_ANISOTROPY_EXT, most);
  }

  const uniform = (name: string) => gl.getUniformLocation(linked, name);
  const lights = panels();
  gl.useProgram(linked);
  gl.uniform3fv(
    uniform("lightCentre"),
    lights.flatMap(({ centre }) => centre),
  );
  gl.uniform3fv(
    uniform("lightU"),
    lights.flatMap(({ u }) => u),
  );
  gl.uniform3fv(
    uniform("lightV"),
    lights.flatMap(({ v }) => v),
  );
  gl.uniform3fv(
    uniform("lightSize"),
    lights.flatMap(({ size }) => size),
  );
  gl.uniform1f(uniform("backdrop"), STUDIO.backdrop);
  gl.uniform1f(uniform("exposure"), EXPOSURE);
  gl.uniform3fv(uniform("silver"), linear(METAL.silver));
  gl.uniform3fv(uniform("black"), linear(METAL.black));
  gl.uniform3fv(uniform("etched"), linear(METAL.etched));
  gl.uniform3fv(uniform("ink"), linear(METAL.ink));
  gl.uniform1i(uniform("sheet"), 0);
  return {
    count: indices.length,
    model: uniform("model"),
    projection: uniform("projection"),
    distance: uniform("distance"),
    drift: uniform("drift"),
  };
};

export async function start(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  flip: HTMLButtonElement,
) {
  unlock();
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) throw new Error("No WebGL2");
  await fonts();
  const linked = program(gl);
  const scene = upload(gl, linked);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cardPx = 1;
  let top = 2;

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    cardPx = flip.getBoundingClientRect().width || width;
    const tan = Math.tan((FOV * Math.PI) / 360);
    const distance = (WIDTH * height) / (cardPx * 2 * tan);
    gl.uniformMatrix4fv(scene.projection, false, perspective(FOV, width / height, 0.1, 50));
    gl.uniform1f(scene.distance, distance);
    top = distance * tan;
    wake();
  };

  const swing = spring(calm ? 0 : 0.3, 60, 4.5, 0);
  const rest = calm ? FRONT : BACK;
  const turn: Turn = { q: rest, w: [0, 0, 0], target: rest };
  const tiltX = spring(0, 80, 14, 0);
  const tiltY = spring(0, 80, 14, 0);
  const springs = [swing, tiltX, tiltY];
  const body = { y: 0, v: 0 };

  let frame = 0;
  let last = 0;
  let dragging = false;
  let visible = true;
  const drifting = !calm;
  let driftUntil = performance.now() + DRIFT.lingerMs;
  let light = rotation(FRONT);

  const fall = (dt: number) => {
    if (body.y === 0 && body.v === 0) return;
    body.v -= GRAVITY * dt;
    body.y += body.v * dt;
    if (body.y > 0) return;
    const impact = -body.v;
    body.y = 0;
    if (impact > TAP_SPEED) {
      clink(impact / CLINK_SPEED);
      swing.v += (Math.random() - 0.5) * impact * LANDING_SWING;
    }
    body.v = impact > BOUNCE_SPEED ? impact * RESTITUTION : 0;
  };

  const draw = () => {
    const lean = euler(tiltX.x - body.v * FALL_PITCH, tiltY.x, swing.x);
    gl.uniformMatrix4fv(scene.model, false, model(multiply(lean, turn.q), body.y));
    gl.uniformMatrix3fv(scene.drift, false, new Float32Array(light));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, scene.count, gl.UNSIGNED_SHORT, 0);
  };

  const tick = (now: number) => {
    let elapsed = Math.min((now - last) / 1000, 0.05);
    last = now;
    while (elapsed > 0) {
      const dt = Math.min(STEP, elapsed);
      for (const s of springs) advance(s, dt);
      if (!dragging) advanceTurn(turn, dt);
      fall(dt);
      elapsed -= dt;
    }
    if (drifting) {
      const seconds = now / 1000;
      light = rotation(
        conjugate(
          euler(
            DRIFT.pitch * Math.sin(seconds * DRIFT.pitchRate),
            DRIFT.yaw * Math.sin(seconds * DRIFT.yawRate),
            0,
          ),
        ),
      );
    }
    draw();
    const moving =
      dragging || !springs.every(settled) || !turnSettled(turn) || body.y !== 0 || body.v !== 0;
    if (moving || (drifting && visible && now < driftUntil)) {
      frame = requestAnimationFrame(tick);
      return;
    }
    turn.q = turn.target;
    turn.w = [0, 0, 0];
    frame = 0;
  };

  function linger() {
    if (!drifting) return;
    driftUntil = performance.now() + DRIFT.lingerMs;
    wake();
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  const settle = (target: Quat) => {
    turn.target = target;
    if (calm) {
      turn.q = target;
      turn.w = [0, 0, 0];
    }
    wake();
  };

  const turnOver = (side = 1) => {
    turn.w = add3(turn.w, [0, FLIP_KICK * side, 0]);
    settle(turn.target === FRONT ? BACK : FRONT);
  };

  let pointer:
    | {
        id: number;
        startX: number;
        startY: number;
        x: number;
        y: number;
        time: number;
        velocity: Vec3;
      }
    | undefined;
  let moved = false;

  flip.addEventListener("keydown", unlock);
  flip.addEventListener("pointerdown", (event) => {
    unlock();
    if (!event.isPrimary || event.button !== 0) return;
    pointer = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      velocity: [0, 0, 0],
    };
    moved = false;
  });

  flip.addEventListener("pointermove", (event) => {
    const rect = flip.getBoundingClientRect();
    if (event.pointerType === "mouse" && !dragging) {
      tiltY.target = ((event.clientX - rect.left) / rect.width - 0.5) * 0.3;
      tiltX.target = ((event.clientY - rect.top) / rect.height - 0.5) * 0.25;
      wake();
    }
    if (!pointer || event.pointerId !== pointer.id) return;
    const travel = Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY);
    if (!dragging && travel > TAP_SLOP_PX) {
      dragging = true;
      moved = true;
      lift();
      flip.setPointerCapture(event.pointerId);
      tiltX.target = 0;
      tiltY.target = 0;
    }
    if (!dragging) return;
    const dt = Math.max((event.timeStamp - pointer.time) / 1000, 1 / 240);
    const spin = scale3(
      [event.clientY - pointer.y, event.clientX - pointer.x, 0],
      Math.PI / cardPx,
    );
    turn.q = rotate(turn.q, spin, 1);
    pointer.velocity = add3(scale3(pointer.velocity, 0.6), scale3(spin, 0.4 / dt));
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.time = event.timeStamp;
    wake();
  });

  const release = () => {
    if (!pointer) return;
    if (dragging) {
      dragging = false;
      turn.w = pointer.velocity;
      settle(nearestRest(turn));
      stage.toggleAttribute("data-turned", true);
    }
    pointer = undefined;
  };
  flip.addEventListener("pointerup", release);
  flip.addEventListener("pointercancel", release);

  flip.addEventListener("pointerleave", () => {
    tiltX.target = 0;
    tiltY.target = 0;
    wake();
  });

  flip.addEventListener("click", (event) => {
    unlock();
    if (moved) {
      moved = false;
      return;
    }
    const toss = Math.sqrt(Math.max(0, TOSS_SPEED ** 2 - 2 * GRAVITY * body.y));
    if (!calm && toss > 0) body.v = Math.max(body.v, toss);
    lift();
    const rect = flip.getBoundingClientRect();
    turnOver(event.detail && event.clientX < rect.left + rect.width / 2 ? -1 : 1);
    stage.toggleAttribute("data-turned", true);
  });

  flip.hidden = false;
  new ResizeObserver(resize).observe(canvas);
  for (const type of ["pointermove", "pointerdown", "keydown", "scroll"] as const) {
    addEventListener(type, linger, { passive: true });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) wake();
  }).observe(canvas);
  resize();

  if (!calm) {
    body.y = top + HEIGHT;
    setTimeout(() => turnOver(), FLIP_AFTER_MS);
  }
  setTimeout(() => stage.toggleAttribute("data-ready", true), calm ? 0 : HINT_AFTER_MS);
  wake();
}
