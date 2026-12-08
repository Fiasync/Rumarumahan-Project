/* Pembuat model 3D (glTF biner / GLB) dari balok-balok. Satuan meter, skala 1:1. */
// bagian model: [x0,z0,y0,x1,z1,y1,warna] sebagai pecahan lebar, dalam, tinggi
var P = {
  box: [[0, 0, 0, 1, 1, 1, "m"]],
  sofa: [
    [0, 0, 0, 1, 1, 0.45, "m"],
    [0, 0, 0.45, 1, 0.25, 1, "d"],
    [0, 0.25, 0.45, 0.1, 1, 0.7, "d"],
    [0.9, 0.25, 0.45, 1, 1, 0.7, "d"],
    [0.1, 0.25, 0.45, 0.9, 1, 0.6, "l"],
  ],
  table: [
    [0, 0, 0.94, 1, 1, 1, "d"],
    [0, 0, 0, 0.06, 0.06, 0.94, "m"],
    [0.94, 0, 0, 1, 0.06, 0.94, "m"],
    [0, 0.94, 0, 0.06, 1, 0.94, "m"],
    [0.94, 0.94, 0, 1, 1, 0.94, "m"],
  ],
  bed: [
    [0, 0, 0, 1, 1, 0.4, "d"],
    [0.02, 0.04, 0.4, 0.98, 0.98, 0.62, "w"],
    [0, 0, 0.4, 1, 0.04, 1, "d"],
    [0.08, 0.06, 0.62, 0.48, 0.28, 0.72, "w"],
    [0.52, 0.06, 0.62, 0.92, 0.28, 0.72, "w"],
  ],
  wardrobe: [
    [0, 0, 0, 1, 0.97, 1, "m"],
    [0.495, 0.97, 0.02, 0.505, 1, 0.98, "k"],
    [0.42, 0.97, 0.45, 0.46, 1, 0.55, "k"],
    [0.54, 0.97, 0.45, 0.58, 1, 0.55, "k"],
  ],
  chair: [
    [0, 0, 0.5, 1, 1, 0.56, "m"],
    [0, 0, 0.56, 1, 0.1, 1, "m"],
    [0, 0, 0, 0.1, 0.1, 0.5, "d"],
    [0.9, 0, 0, 1, 0.1, 0.5, "d"],
    [0, 0.9, 0, 0.1, 1, 0.5, "d"],
    [0.9, 0.9, 0, 1, 1, 0.5, "d"],
  ],
};
var FACES = [
  [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  [
    [-1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
  [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ],
  [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
  ],
  [
    [0, 0, -1],
    [0, 1, 0],
    [1, 0, 0],
  ],
];
function rgb(h) {
  var n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
function shade(c, f) {
  return c.map(function (v) {
    return Math.min(1, v * f);
  });
}
// bangun berkas GLB (glTF biner) langsung di browser; satuan meter
function buildGLB(type, W, D, H, color) {
  var base = rgb(color),
    cols = {
      m: base,
      d: shade(base, 0.7),
      l: shade(base, 1.25),
      w: [0.95, 0.95, 0.92],
      k: [0.12, 0.12, 0.13],
    };
  var mats = [],
    mi = {},
    bufs = [],
    bv = [],
    acc = [],
    prims = [],
    off = 0;
  function put(arr, target) {
    var b = new Uint8Array(arr.buffer);
    bufs.push(b);
    bv.push({
      buffer: 0,
      byteOffset: off,
      byteLength: b.length,
      target: target,
    });
    off += b.length;
    return bv.length - 1;
  }
  P[type].forEach(function (p) {
    var c = [
        ((p[0] + p[3]) / 2 - 0.5) * W,
        ((p[2] + p[5]) / 2) * H,
        ((p[1] + p[4]) / 2 - 0.5) * D,
      ],
      h = [
        ((p[3] - p[0]) * W) / 2,
        ((p[5] - p[2]) * H) / 2,
        ((p[4] - p[1]) * D) / 2,
      ],
      pos = [],
      nor = [],
      idx = [];
    FACES.forEach(function (f, i) {
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(function (s) {
        for (var k = 0; k < 3; k++)
          pos.push(
            c[k] +
              f[0][k] * h[k] +
              s[0] * f[1][k] * h[k] +
              s[1] * f[2][k] * h[k],
          );
        nor.push(f[0][0], f[0][1], f[0][2]);
      });
      var b = i * 4;
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
    var a0 = acc.length;
    acc.push({
      bufferView: put(new Float32Array(pos), 34962),
      componentType: 5126,
      count: 24,
      type: "VEC3",
      min: [c[0] - h[0], c[1] - h[1], c[2] - h[2]],
      max: [c[0] + h[0], c[1] + h[1], c[2] + h[2]],
    });
    acc.push({
      bufferView: put(new Float32Array(nor), 34962),
      componentType: 5126,
      count: 24,
      type: "VEC3",
    });
    acc.push({
      bufferView: put(new Uint16Array(idx), 34963),
      componentType: 5123,
      count: 36,
      type: "SCALAR",
    });
    if (mi[p[6]] === undefined) {
      mi[p[6]] = mats.length;
      mats.push({
        pbrMetallicRoughness: {
          baseColorFactor: cols[p[6]].concat(1),
          metallicFactor: 0,
          roughnessFactor: 0.8,
        },
      });
    }
    prims.push({
      attributes: { POSITION: a0, NORMAL: a0 + 1 },
      indices: a0 + 2,
      material: mi[p[6]],
    });
  });
  var js = JSON.stringify({
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: prims }],
    materials: mats,
    accessors: acc,
    bufferViews: bv,
    buffers: [{ byteLength: off }],
  });
  var jb = new TextEncoder().encode(js),
    jl = Math.ceil(jb.length / 4) * 4,
    total = 12 + 8 + jl + 8 + off,
    out = new ArrayBuffer(total),
    dv = new DataView(out),
    u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546c67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jl, true);
  dv.setUint32(16, 0x4e4f534a, true);
  u8.fill(32, 20, 20 + jl);
  u8.set(jb, 20);
  var o = 20 + jl;
  dv.setUint32(o, off, true);
  dv.setUint32(o + 4, 0x004e4942, true);
  o += 8;
  bufs.forEach(function (b) {
    u8.set(b, o);
    o += b.length;
  });
  return out;
}
