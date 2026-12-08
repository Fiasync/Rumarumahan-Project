/* RoomFit - denah 2D: cek muat, tabrakan, plafon, pintu, dan simulasi galat skala AR */
var items = [],
  sel = null,
  uid = 1,
  drag = null,
  S = 1,
  OX = 0,
  OY = 0,
  DOOR_H = 200;
PRESETS.forEach(function (p, i) {
  var o = document.createElement("option");
  o.value = i;
  o.textContent = p.name + " (" + p.w + "×" + p.d + "×" + p.h + ")";
  $("pre").appendChild(o);
});
function room() {
  return {
    w: +$("rw").value || 100,
    l: +$("rl").value || 100,
    h: +$("rh").value || 150,
    dw: +$("dw").value || 40,
  };
}
function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function ew(it) {
  return it.rot ? it.d : it.w;
}
function ed(it) {
  return it.rot ? it.w : it.d;
}
function add(n, w, d, h) {
  var r = room();
  items.push({
    id: uid++,
    name: n,
    w: w,
    d: d,
    h: h,
    x: r.w / 2,
    y: r.l / 2,
    rot: 0,
  });
  sel = items[items.length - 1].id;
  render();
}
function rect(it, f) {
  f = f || 1;
  return {
    x1: it.x - (ew(it) * f) / 2,
    y1: it.y - (ed(it) * f) / 2,
    x2: it.x + (ew(it) * f) / 2,
    y2: it.y + (ed(it) * f) / 2,
  };
}
function inside(r, R) {
  return (
    r.x1 >= -0.01 && r.y1 >= -0.01 && r.x2 <= R.w + 0.01 && r.y2 <= R.l + 0.01
  );
}
function hit(a, b) {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}
function doorOK(it, R) {
  var a = [it.w, it.d, it.h].sort(function (x, y) {
    return x - y;
  });
  return a[0] <= R.dw && a[1] <= DOOR_H;
}
function fits(it, f, R) {
  var r = rect(it, f),
    bad = !inside(r, R);
  items.forEach(function (o) {
    if (o.id !== it.id && hit(r, rect(o))) bad = true;
  });
  return !bad && it.h * f <= R.h;
}
function issues(it, R) {
  var s = [],
    r = rect(it);
  if (!inside(r, R)) s.push("Keluar dari batas ruangan");
  if (it.h > R.h)
    s.push("Lebih tinggi dari plafon (" + it.h + " > " + R.h + " cm)");
  var ov = items
    .filter(function (o) {
      return o.id !== it.id && hit(r, rect(o));
    })
    .map(function (o) {
      return o.name;
    });
  if (ov.length) s.push("Bertabrakan dengan " + ov.join(", "));
  if (!doorOK(it, R)) s.push("Tidak bisa masuk lewat pintu " + R.dw + " cm");
  return s;
}
function size() {
  var c = $("cv"),
    R = room(),
    W = $("wrap").clientWidth,
    dpr = window.devicePixelRatio || 1;
  var maxH = Math.max(260, window.innerHeight * 0.6),
    pad = 14;
  S = Math.min((W - 2 * pad) / R.w, (maxH - 2 * pad) / R.l);
  var H = R.l * S + 2 * pad;
  c.width = W * dpr;
  c.height = H * dpr;
  c.style.height = H + "px";
  OX = pad;
  OY = pad;
  c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
}
function css(n) {
  return getComputedStyle(document.documentElement).getPropertyValue(n).trim();
}
function draw() {
  var c = $("cv"),
    g = c.getContext("2d"),
    R = room(),
    W = c.clientWidth,
    H = c.clientHeight;
  g.clearRect(0, 0, W, H);
  g.fillStyle = css("--floor");
  g.fillRect(0, 0, W, H);
  g.strokeStyle = css("--grid");
  g.lineWidth = 1;
  for (var x = 0; x <= R.w; x += 50) {
    g.beginPath();
    g.moveTo(OX + x * S, OY);
    g.lineTo(OX + x * S, OY + R.l * S);
    g.stroke();
  }
  for (var y = 0; y <= R.l; y += 50) {
    g.beginPath();
    g.moveTo(OX, OY + y * S);
    g.lineTo(OX + R.w * S, OY + y * S);
    g.stroke();
  }
  g.strokeStyle = css("--tx");
  g.lineWidth = 3;
  g.strokeRect(OX, OY, R.w * S, R.l * S);
  g.strokeStyle = css("--acc");
  g.lineWidth = 5;
  g.beginPath();
  var dx = OX + Math.min(30, Math.max(0, R.w - R.dw)) * S;
  g.moveTo(dx, OY + R.l * S);
  g.lineTo(dx + R.dw * S, OY + R.l * S);
  g.stroke();
  g.font = "12px system-ui,sans-serif";
  g.textBaseline = "middle";
  g.textAlign = "center";
  items.forEach(function (it) {
    var r = rect(it),
      bad = issues(it, R).length > 0,
      px = OX + r.x1 * S,
      py = OY + r.y1 * S,
      pw = ew(it) * S,
      ph = ed(it) * S;
    g.fillStyle = bad ? css("--badbg") : css("--okbg");
    g.fillRect(px, py, pw, ph);
    g.strokeStyle = bad ? css("--bad") : css("--ok");
    g.lineWidth = it.id === sel ? 3 : 1.5;
    g.strokeRect(px, py, pw, ph);
    g.fillStyle = css("--tx");
    var t = it.name;
    if (g.measureText(t).width > pw - 4 && pw > 30) {
      t = t.slice(0, Math.max(2, Math.floor(pw / 7))) + "…";
    }
    g.fillText(t, px + pw / 2, py + ph / 2 - 7);
    g.fillStyle = css("--mut");
    g.fillText(ew(it) + "×" + ed(it), px + pw / 2, py + ph / 2 + 8);
  });
  var f = 1 + +$("err").value / 100,
    s = items.filter(function (i) {
      return i.id === sel;
    })[0];
  if (s && f !== 1) {
    var a = rect(s, f);
    g.setLineDash([6, 4]);
    g.strokeStyle = css("--acc");
    g.lineWidth = 2;
    g.strokeRect(
      OX + a.x1 * S,
      OY + a.y1 * S,
      (a.x2 - a.x1) * S,
      (a.y2 - a.y1) * S,
    );
    g.setLineDash([]);
  }
}
function render() {
  var R = room();
  size();
  draw();
  var bad = 0,
    used = 0;
  items.forEach(function (it) {
    used += it.w * it.d;
    if (issues(it, R).length) bad++;
  });
  var fl = R.w * R.l,
    pct = fl ? (used / fl) * 100 : 0;
  $("sum").innerHTML =
    "<table><tr><th>Luas lantai</th><td>" +
    (fl / 10000).toFixed(2) +
    " m²</td></tr><tr><th>Luas furnitur</th><td>" +
    (used / 10000).toFixed(2) +
    " m² (" +
    pct.toFixed(0) +
    "% lantai)</td></tr></table>" +
    '<div class="msg ' +
    (items.length && !bad ? "ok" : bad ? "bad" : "") +
    '" style="margin-top:8px">' +
    (!items.length
      ? "Belum ada furnitur. Tambahkan dari panel kiri."
      : bad
        ? bad + " dari " + items.length + " furnitur bermasalah."
        : "Semua furnitur muat dan bisa masuk lewat pintu.") +
    (pct > 60
      ? " Lantai terisi lebih dari 60%, ruang jalan mungkin sempit."
      : "") +
    "</div>";
  $("list").innerHTML = "";
  items.forEach(function (it) {
    var is = issues(it, R),
      d = document.createElement("div");
    d.className = "item" + (it.id === sel ? " sel" : "");
    d.innerHTML =
      '<div class="t"><b>' +
      esc(it.name) +
      "</b><small>" +
      it.w +
      " × " +
      it.d +
      " × " +
      it.h +
      " cm</small>" +
      (is.length
        ? '<div class="issues">' + is.map(esc).join("<br>") + "</div>"
        : "") +
      '</div><span class="chip ' +
      (is.length ? "bad" : "ok") +
      '">' +
      (is.length ? "Bermasalah" : "Muat") +
      '</span><button class="ghost" data-a="rot" aria-label="Putar 90 derajat">Putar</button><button class="ghost" data-a="del" aria-label="Hapus">Hapus</button>';
    d.onclick = function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (a === "rot") {
        it.rot = it.rot ? 0 : 1;
      } else if (a === "del") {
        items = items.filter(function (o) {
          return o.id !== it.id;
        });
        if (sel === it.id) sel = null;
      } else sel = it.id;
      render();
    };
    $("list").appendChild(d);
  });
  ar();
}
function ar() {
  var e = +$("err").value,
    f = 1 + e / 100,
    R = room();
  $("errv").textContent = (e > 0 ? "+" : "") + e + "%";
  var s = items.filter(function (i) {
      return i.id === sel;
    })[0],
    o = $("arOut");
  if (!s) {
    o.textContent =
      "Pilih furnitur di denah atau di daftar, lalu geser slider.";
    return;
  }
  var rw = ew(s),
    rd = ed(s),
    aw = rw * f,
    ad = rd * f,
    realOK = fits(s, 1, R),
    arOK = fits(s, f, R),
    m;
  if (e === 0) m = "Geser slider untuk melihat efek galat skala.";
  else if (arOK && !realOK)
    m = "Bahaya: AR menampilkan muat, padahal aslinya tidak muat.";
  else if (!arOK && realOK)
    m =
      "AR menampilkan tidak muat, padahal aslinya muat. Anda bisa salah menolak produk.";
  else m = "Hasil AR dan kenyataan sama untuk posisi ini.";
  o.innerHTML =
    "<table><tr><th></th><th>Asli</th><th>Di AR</th></tr><tr><th>Lebar × dalam</th><td>" +
    rw +
    " × " +
    rd +
    "</td><td>" +
    aw.toFixed(1) +
    " × " +
    ad.toFixed(1) +
    '</td></tr><tr><th>Selisih</th><td colspan="2">' +
    (aw - rw).toFixed(1) +
    " cm (lebar), " +
    (ad - rd).toFixed(1) +
    ' cm (dalam)</td></tr></table><div class="msg ' +
    (e !== 0 && arOK !== realOK ? "bad" : "") +
    '" style="margin-top:8px">' +
    m +
    "</div>";
  draw();
}
function pt(ev) {
  var b = $("cv").getBoundingClientRect();
  return {
    x: (ev.clientX - b.left - OX) / S,
    y: (ev.clientY - b.top - OY) / S,
  };
}
$("cv").addEventListener("pointerdown", function (ev) {
  var p = pt(ev),
    f = null;
  for (var i = items.length - 1; i >= 0; i--) {
    var r = rect(items[i]);
    if (p.x >= r.x1 && p.x <= r.x2 && p.y >= r.y1 && p.y <= r.y2) {
      f = items[i];
      break;
    }
  }
  if (f) {
    sel = f.id;
    drag = { id: f.id, dx: p.x - f.x, dy: p.y - f.y };
    $("cv").setPointerCapture(ev.pointerId);
  } else sel = null;
  render();
});
$("cv").addEventListener("pointermove", function (ev) {
  if (!drag) return;
  var it = items.filter(function (i) {
      return i.id === drag.id;
    })[0],
    p = pt(ev);
  it.x = Math.round(p.x - drag.dx);
  it.y = Math.round(p.y - drag.dy);
  render();
});
["pointerup", "pointercancel"].forEach(function (n) {
  $("cv").addEventListener(n, function () {
    drag = null;
  });
});
$("addPre").onclick = function () {
  var p = PRESETS[+$("pre").value];
  add(p.name, p.w, p.d, p.h);
};
$("addCus").onclick = function () {
  var w = +$("cw").value,
    d = +$("cd").value,
    h = +$("ch").value;
  if (!(w > 0 && d > 0 && h > 0)) {
    alert("Isi lebar, dalam, dan tinggi dengan angka lebih dari 0.");
    return;
  }
  add($("cn").value.trim() || "Furnitur baru", w, d, h);
  $("cn").value = $("cw").value = $("cd").value = $("ch").value = "";
};
["rw", "rl", "rh", "dw"].forEach(function (i) {
  $(i).addEventListener("input", render);
});
$("err").addEventListener("input", ar);
window.addEventListener("resize", render);
add("Sofa 3 dudukan", 210, 90, 85);
items[0].x = 130;
items[0].y = 70;
add("Meja makan", 140, 80, 75);
items[1].x = 270;
items[1].y = 250;
render();
