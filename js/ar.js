/* RoomFit - halaman AR: pratinjau 3D, unggah .glb, uji akurasi, dan interaksi UI Studio */
PRESETS.forEach(function (p, i) {
  var o = document.createElement("option");
  o.value = i;
  o.textContent = p.name + " (" + p.w + "×" + p.d + "×" + p.h + " cm)";
  $("pre").appendChild(o);
});
var url = null,
  mv = $("mv"),
  nat = null;
function status(t, k) {
  var s = $("st");
  s.textContent = t;
  s.className = "msg" + (k ? " " + k : "");
}

function syncStudioUI() {
  var W = +$("w").value || 0,
    D = +$("d").value || 0,
    H = +$("h").value || 0;
  $("hudDimText").textContent = W + " × " + D + " × " + H + " cm";
  var area = ((W / 100) * (D / 100)).toFixed(2).replace(".", ",");
  $("hudFootprint").textContent = "Luas tapak lantai: " + area + " m²";
  ["w", "d", "h"].forEach(function (k) {
    var sl = $(k + "-range");
    if (sl) sl.value = Math.min(400, Math.max(5, +$(k).value || 5));
  });
  var tyVal = $("ty").value;
  document.querySelectorAll("#shapeGrid .shape-card").forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-ty") === tyVal);
  });
  var hex = $("col").value.toLowerCase();
  $("colHexLabel").textContent = hex.toUpperCase();
  document.querySelectorAll("#swatchList .swatch-btn").forEach(function (btn) {
    btn.classList.toggle(
      "active",
      btn.getAttribute("data-hex").toLowerCase() === hex,
    );
  });
}

function update() {
  syncStudioUI();
  var W = +$("w").value,
    D = +$("d").value,
    H = +$("h").value;
  if (!(W >= 5 && D >= 5 && H >= 5 && W <= 1000 && D <= 1000 && H <= 1000)) {
    status("Isi lebar, dalam, dan tinggi antara 5 dan 1000 cm.", "bad");
    return;
  }
  try {
    var buf = buildGLB(
      $("ty").value,
      W / 100,
      D / 100,
      H / 100,
      $("col").value,
    );
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(new Blob([buf], { type: "model/gltf-binary" }));
    status("Membuat model " + W + " × " + D + " × " + H + " cm…");
    mv.src = url;
  } catch (e) {
    status("Gagal membuat model: " + e.message, "bad");
  }
}
mv.addEventListener("load", function () {
  if ($("src").value === "up") {
    var dm = mv.getDimensions();
    nat = { x: dm.x, y: dm.y, z: dm.z };
    $("nat").textContent =
      "Ukuran asli model: " +
      (dm.x * 100).toFixed(1) +
      " × " +
      (dm.z * 100).toFixed(1) +
      " × " +
      (dm.y * 100).toFixed(1) +
      " cm (lebar × dalam × tinggi).";
    $("hudDimText").textContent =
      (dm.x * 100).toFixed(1) +
      " × " +
      (dm.z * 100).toFixed(1) +
      " × " +
      (dm.y * 100).toFixed(1) +
      " cm";
    $("hudFootprint").textContent =
      "Luas tapak model: " + (dm.x * dm.z).toFixed(2).replace(".", ",") + " m²";
    status(
      "Model unggahan siap." +
        (mv.canActivateAR
          ? " Perangkat ini mendukung AR."
          : " AR belum tersedia di sini, buka di Chrome Android atau Safari iPhone."),
      mv.canActivateAR ? "ok" : "bad",
    );
    return;
  }
  var W = $("w").value,
    D = $("d").value,
    H = $("h").value;
  if (mv.canActivateAR)
    status(
      "Model " +
        W +
        " × " +
        D +
        " × " +
        H +
        " cm siap. Perangkat ini mendukung AR: tekan Lihat di ruangan saya.",
      "ok",
    );
  else
    status(
      "Model " +
        W +
        " × " +
        D +
        " × " +
        H +
        " cm siap, tetapi AR belum tersedia di sini. Buka halaman ini langsung di Chrome Android (dengan ARCore) atau Safari iPhone, bukan di dalam pratinjau chat.",
      "bad",
    );
});
mv.addEventListener("error", function () {
  status(
    "Model gagal dimuat di lingkungan ini. Coba buka halaman ini di tab browser sendiri.",
    "bad",
  );
});
$("go").onclick = update;
function setMode() {
  var up = $("src").value === "up";
  $("upbox").hidden = !up;
  $("defbox").hidden = up;
  $("colorSection").hidden = up;
  $("go").hidden = up;
  mv.scale = "1 1 1";
  nat = null;
  document.querySelectorAll(".seg-btn").forEach(function (b) {
    b.classList.toggle("active", b.getAttribute("data-src") === $("src").value);
  });
  if (up) {
    status("Pilih file .glb dari penyimpanan HP.");
  } else update();
}
$("src").onchange = setMode;
$("fl").onchange = function () {
  var f = this.files[0];
  if (!f) return;
  if (!/\.glb$/i.test(f.name)) {
    status("Hanya file .glb yang didukung.", "bad");
    return;
  }
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(f);
  mv.scale = "1 1 1";
  nat = null;
  status("Memuat " + f.name + "…");
  mv.src = url;
};
$("fit").onclick = function () {
  if (!nat) {
    status("Pilih file .glb dulu.", "bad");
    return;
  }
  var W = +$("w").value,
    D = +$("d").value,
    H = +$("h").value;
  if (!(W > 0 && D > 0 && H > 0)) {
    status("Isi lebar, dalam, dan tinggi dengan angka lebih dari 0.", "bad");
    return;
  }
  mv.scale = W / 100 / nat.x + " " + H / 100 / nat.y + " " + D / 100 / nat.z;
  $("hudDimText").textContent = W + " × " + D + " × " + H + " cm";
  $("hudFootprint").textContent =
    "Luas tapak lantai: " +
    ((W / 100) * (D / 100)).toFixed(2).replace(".", ",") +
    " m²";
  status("Model diskalakan ke " + W + " × " + D + " × " + H + " cm.", "ok");
};
$("sc").onchange = function () {
  mv.setAttribute("ar-scale", this.checked ? "auto" : "fixed");
};
$("pre").onchange = function () {
  var p = PRESETS[+$("pre").value];
  $("ty").value = p.type;
  $("w").value = p.w;
  $("d").value = p.d;
  $("h").value = p.h;
  $("col").value = p.color;
  document.querySelectorAll(".preset-chip").forEach(function (c, idx) {
    c.classList.toggle("active", idx === +$("pre").value);
  });
  update();
};
var L = [];
$("ec").onclick = function () {
  var r = +$("er").value,
    a = +$("ea").value;
  if (!(r > 0 && a > 0)) return;
  L.push([r, a]);
  $("er").value = $("ea").value = "";
  drawLog();
};
function drawLog() {
  var s = 0,
    h = "<table><tr><th>Asli</th><th>AR</th><th>Galat</th></tr>";
  L.forEach(function (x) {
    var e = ((x[1] - x[0]) / x[0]) * 100,
      absE = Math.abs(e),
      cls = absE <= 2 ? "err-good" : absE <= 5 ? "err-mid" : "err-high";
    s += absE;
    h +=
      "<tr><td>" +
      x[0] +
      " cm</td><td>" +
      x[1] +
      ' cm</td><td><span class="err-badge ' +
      cls +
      '">' +
      (e > 0 ? "+" : "") +
      e.toFixed(1) +
      "%</span></td></tr>";
  });
  h +=
    '</table><p class="note">Rata-rata galat mutlak: ' +
    (L.length ? (s / L.length).toFixed(1) : 0) +
    "% dari " +
    L.length +
    " pengukuran.</p>";
  $("log").innerHTML = L.length ? h : "";
}

// Studio UI Interactive Bindings
// 1. Theme Toggle
(function () {
  var root = document.documentElement,
    btn = $("themeBtn"),
    sun = $("icoSun"),
    moon = $("icoMoon");
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t === "dark") return true;
    if (t === "light") return false;
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  }
  function render() {
    var d = isDark();
    sun.hidden = !d;
    moon.hidden = d;
  }
  btn.onclick = function () {
    root.setAttribute("data-theme", isDark() ? "light" : "dark");
    render();
  };
  if (window.matchMedia)
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", render);
  render();
})();

// 2. Navigation Tabs
document.querySelectorAll(".nav-tab").forEach(function (tab) {
  tab.onclick = function () {
    var target = tab.getAttribute("data-tab");
    document.querySelectorAll(".nav-tab").forEach(function (t) {
      var active = t === tab;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    document
      .querySelectorAll(".sidebar-scroll > .tab-pane")
      .forEach(function (pane) {
        pane.hidden = pane.id !== target;
      });
  };
});

// 3. Segmented Source Switch Sync
document.querySelectorAll(".seg-btn").forEach(function (btn) {
  btn.onclick = function () {
    $("src").value = btn.getAttribute("data-src");
    setMode();
  };
});

// 4. Shape Grid Sync
document.querySelectorAll("#shapeGrid .shape-card").forEach(function (card) {
  card.onclick = function () {
    $("ty").value = card.getAttribute("data-ty");
    if ($("src").value === "def") update();
    else syncStudioUI();
  };
});

// 5. Preset Chips Render & Sync
PRESETS.forEach(function (p, i) {
  var chip = document.createElement("button");
  chip.type = "button";
  chip.className = "preset-chip" + (i === 0 ? " active" : "");
  chip.innerHTML =
    "<span>" +
    p.name +
    '</span><span class="chip-dim">' +
    p.w +
    "×" +
    p.d +
    "</span>";
  chip.onclick = function () {
    $("pre").value = i;
    $("pre").onchange();
  };
  $("presetChips").appendChild(chip);
});

// 6. Dimension Steppers, Sliders & Inputs Sync
["w", "d", "h"].forEach(function (k) {
  var inp = $(k),
    rng = $(k + "-range");
  rng.oninput = function () {
    inp.value = rng.value;
    if ($("src").value === "def") update();
    else syncStudioUI();
  };
  inp.oninput = function () {
    if ($("src").value === "def") update();
    else syncStudioUI();
  };
});

document.querySelectorAll(".step-btn").forEach(function (btn) {
  btn.onclick = function () {
    var k = btn.getAttribute("data-target"),
      delta = +btn.getAttribute("data-delta");
    var inp = $(k),
      next = Math.min(1000, Math.max(5, (+inp.value || 0) + delta));
    inp.value = next;
    if ($("src").value === "def") update();
    else syncStudioUI();
  };
});

// 7. Curated Color Swatches & Picker Sync
document.querySelectorAll("#swatchList .swatch-btn").forEach(function (sw) {
  sw.onclick = function () {
    $("col").value = sw.getAttribute("data-hex");
    if ($("src").value === "def") update();
    else syncStudioUI();
  };
});
$("col").oninput = function () {
  if ($("src").value === "def") update();
  else syncStudioUI();
};

// 8. Camera Orbit Quick Pills
document.querySelectorAll(".cam-btn").forEach(function (btn) {
  btn.onclick = function () {
    document.querySelectorAll(".cam-btn").forEach(function (b) {
      b.classList.remove("active");
    });
    btn.classList.add("active");
    mv.cameraOrbit = btn.getAttribute("data-orbit");
  };
});

update();
