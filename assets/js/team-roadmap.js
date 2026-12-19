(() => {
  "use strict";
  const section = document.querySelector("#team");
  if (!section) return;
  const main = section.querySelector(".team-map"),
    canvas = main.querySelector("canvas"),
    c = canvas.getContext("2d");
  if (!c) return;
  const photos = Array.from(section.querySelectorAll(".person img"), (img) => {
    const p = new Image();
    p.src = img.src;
    return p;
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vid = false;

  const team = [
    [
      "UK. Thanzeel",
      "Managing Director",
      "Brings over 35 years of experience to international recruitment.",
    ],
    [
      "AM. Firnas",
      "Manager",
      "Coordinates overseas placements and recruitment compliance.",
    ],
    [
      "TA. Bin Kaiff",
      "Accountant & IT Support",
      "Supports accounting and the team’s day-to-day technology needs.",
    ],
    [
      "M. Nilam",
      "Representative",
      "Coordinates with clients in Qatar on overseas recruitment.",
    ],
    [
      "UK. Nakeef",
      "Marketing",
      "Helps candidates with visa processing and travel arrangements.",
    ],
    [
      "Fathima",
      "Candidate Support Lead",
      "Prepares candidates for interviews and departure.",
    ],
  ];
  let W,
    H,
    mob,
    T = 0,
    run = !reduced,
    buttons = [],
    last = 0,
    raf,
    red = "#ad1925",
    black = "#181b21",
    grey = "#50545e",
    lengths = [],
    P = [],
    D = 9.3 / 6;
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    smooth = (x) => x * x * x * (10 + x * (-15 + 6 * x)),
    e = (x) => smooth(clamp(x)),
    mix = (a, b, t) => a + (b - a) * t;
  function text(
    s,
    x,
    y,
    size,
    bold = 1,
    col = black,
    align = "center",
    space = 0,
  ) {
    c.fillStyle = col;
    c.font = (bold ? "700 " : "400 ") + size + "px Manrope, Arial, sans-serif";
    c.letterSpacing = space + "px";
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(s, x, y);
  }
  function circ(x, y, r, color, width = 0, arc = 1) {
    c.beginPath();
    c.arc(x, y, r, -Math.PI / 2, Math.PI * (2 * arc - 0.5));
    if (width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  function line(x, y, X, Y, col, w) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
  function add(name, fn) {
    let b = document.createElement("button");
    b.setAttribute("aria-label", name);
    b.onclick = fn;
    b.type = "button";
    main.appendChild(b);
    buttons.push(b);
  }
  function jump(i) {
    T = ((i + 6) % 6) * D + 0.68;
    run = false;
    draw(T);
    sync();
  }
  team.forEach(([n, r, d], i) => add(n + ", " + r + ". " + d, () => jump(i)));
  add("Pause", () => {
    run = !run;
    draw(T);
    sync();
  });
  function place(i, x, y, w, h) {
    Object.assign(buttons[i].style, {
      left: (x / W) * 100 + "%",
      top: (y / H) * 100 + "%",
      width: (w / W) * 100 + "%",
      height: (h / H) * 100 + "%",
    });
  }
  function layout() {
    mob = !vid && matchMedia("(max-width:850px)").matches;
    W = mob ? 400 : 1600;
    H = mob ? 784 : 900;
    let scale = vid
      ? 1.2
      : Math.min(2.5, Math.max(1, (main.clientWidth / W) * devicePixelRatio));
    canvas.width = W * scale;
    canvas.height = H * scale;
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    c.lineCap = "round";
    c.imageSmoothingQuality = "high";
    P = [];
    lengths = [0];
    for (let i = 0; i < 6; i++) {
      let x = mob ? (i % 2 ? 333 : 67) : 150 + 260 * i,
        y = mob ? 155 + i * 91 : i % 2 ? 553 : 378;
      place(
        i,
        mob ? 200 : x,
        mob ? y : y + (i % 2 ? 37 : -37),
        mob ? 370 : 247,
        mob ? 88 : 272,
      );
      if (i == 0) {
        P.push([x, y]);
        continue;
      }
      let [a, b] = P[P.length - 1];
      for (let j = 1; j <= 240; j++) {
        let t = j / 240,
          s = t * t * (3 - 2 * t),
          u = 0.5 * t * (3 - 3 * t + 2 * t * t),
          X = mix(a, x, mob ? s : u),
          Y = mix(b, y, mob ? u : s),
          [px, py] = P[P.length - 1];
        lengths.push(lengths[lengths.length - 1] + Math.hypot(X - px, Y - py));
        P.push([X, Y]);
      }
    }
    place(6, mob ? 360 : 1430, mob ? 30 : 819, mob ? 44 : 58, mob ? 44 : 58);
    buttons[6].hidden = vid;
    draw(T);
  }
  function draw(time) {
    let i = Math.min(5, Math.floor(time / D)),
      f = time / D - i,
      v = i < 5 ? e((f - 0.645) / 0.355) : 0,
      pos = i + v,
      idx = Math.round(pos),
      fade = i === 5 && !vid ? e((f - 0.85) / 0.15) : 0;
    c.fillStyle = "white";
    c.fillRect(0, 0, W, H);
    let top = mob ? 31 : 69;
    text(
      "MEET OUR TEAM",
      W / 2,
      top,
      mob ? 10 : 16,
      1,
      red,
      "center",
      mob ? 1.7 : 3,
    );
    for (let k of [-1, 1])
      line(
        W / 2 + k * (mob ? 70 : 108),
        top,
        W / 2 + k * (mob ? 96 : 155),
        top,
        "#bf4852",
        mob ? 1 : 1.5,
      );
    text(
      "Our Leadership Team",
      W / 2,
      mob ? 70 : 139,
      mob ? 32 : 67,
      1,
      black,
      "center",
      mob ? -1.6 : -3.4,
    );
    let len = (lengths[1200] * pos) / 5;
    c.save();
    c.beginPath();
    c.moveTo(...P[0]);
    for (let j = 1; j < P.length; j++) c.lineTo(...P[j]);
    c.strokeStyle = "#d8c8c8";
    c.setLineDash(mob ? [1, 6] : [1.5, 10]);
    c.lineWidth = mob ? 1.5 : 3;
    c.stroke();
    c.setLineDash([len + 0.01, 5000]);
    c.strokeStyle = red;
    c.globalAlpha = 1 - fade;
    c.lineWidth = mob ? 2 : 3.4;
    c.stroke();
    c.restore();
    if (v > 0 && v < 1) {
      let j = lengths.findIndex((l) => l >= len),
        q = (len - lengths[j - 1]) / (lengths[j] - lengths[j - 1]),
        x = mix(P[j - 1][0], P[j][0], q),
        y = mix(P[j - 1][1], P[j][1], q);
      circ(x, y, mob ? 9 : 17, "#b0182420");
      circ(x, y, mob ? 5 : 9, "white");
      circ(x, y, mob ? 3.5 : 6.5, red);
    }
    team.forEach(([name, role], k) => {
      let [x, y] = P[k * 240],
        a = e(1 - Math.abs(pos - k)),
        active = mix(a, k === 0 ? 1 : 0, fade),
        seen = clamp(pos - k + 1) * (1 - fade),
        r = mob ? 34 + 4 * active : 78 + 11 * active;
      let tx = mob ? (k % 2 ? 270 : 130) : x,
        ty = mob ? y - 11 : y + (k % 2 ? 138 : -149),
        align = mob ? (k % 2 ? "right" : "left") : "center";
      if (mob) {
        c.fillStyle = "#fff";
        c.fillRect(tx - (k % 2 ? 209 : 0), y - 27, 209, 54);
      }
      text(name, tx, ty, mob ? 17 : 25, 1, black, align, mob ? -0.5 : -0.8);
      text(role, tx, ty + (mob ? 23 : 32), mob ? 12.7 : 18, 1, red, align);
      c.save();
      c.shadowColor = "#24141420";
      c.shadowBlur = mob ? 10 : 23;
      c.shadowOffsetY = mob ? 3 : 8;
      circ(x, y, r + (mob ? 4 : 7), "white");
      c.restore();
      if (active > 0.001) {
        c.save();
        c.globalAlpha = active;
        circ(x, y, r + (mob ? 5 : 9), red, mob ? 1.7 : 3);
        c.restore();
      }
      c.save();
      circ(x, y, r, "#f7f5f4");
      c.clip();
      let im = photos[k],
        size = Math.min(im.width, im.height);
      c.globalAlpha = 0.78 + 0.22 * seen;
      c.drawImage(
        im,
        (im.width - size) / 2,
        (im.height - size) / 2,
        size,
        size,
        x - r,
        y - r,
        2 * r,
        2 * r,
      );
      c.restore();
      let by = y + r - 1,
        br = mob ? 11 : 19;
      circ(x, by, br + (mob ? 2 : 3), "white");
      circ(
        x,
        by,
        br,
        "rgb(" +
          mix(55, 173, seen) +
          "," +
          mix(57, 25, seen) +
          "," +
          mix(62, 37, seen) +
          ")",
      );
      text("0" + (k + 1), x, by, mob ? 9 : 14, 1, "white");
    });
    let fy = mob ? 666 : 758;
    line(mob ? 22 : 87, fy, mob ? 378 : 1513, fy, "#e6e2e2", 1.4);
    let a1 = 1 - e((v - 0.02) / 0.48),
      a2 = e((v - 0.5) / 0.48);
    function description(k, alpha, shift) {
      if (alpha < 0.001) return;
      c.save();
      c.globalAlpha = alpha;
      c.translate(0, shift);
      text(
        "0" + (k + 1) + " / 06",
        mob ? 23 : 88,
        mob ? 695 : 819,
        mob ? 12 : 18,
        1,
        red,
        "left",
        0.6,
      );
      text(
        team[k][0],
        mob ? 97 : 204,
        mob ? 695 : 819,
        mob ? 17 : 23,
        1,
        black,
        "left",
        -0.5,
      );
      if (!mob) line(414, 800, 414, 838, "#ddd8d8", 1.5);
      if (mob) {
        let row = "",
          y = 723;
        for (let w of team[k][2].split(" ")) {
          if ((row + w).length > 36) {
            text(row, 23, y, 14, 0, grey, "left");
            row = "";
            y += 20;
          }
          row += w + " ";
        }
        text(row, 23, y, 14, 0, grey, "left");
      } else text(team[k][2], 447, 819, 21, 0, grey, "left");
      c.restore();
    }
    description(i, a1 * (1 - fade), -10 * (1 - a1));
    if (i < 5) description(i + 1, a2, 10 * (1 - a2));
    if (fade) description(0, fade, 0);
    if (!vid) {
      let x = mob ? 360 : 1430,
        y = mob ? 30 : 819,
        r = mob ? 20 : 26;
      circ(x, y, r, "#e6e1df", 2);
      circ(x, y, r, red, 2, time / (6 * D));
      if (run) {
        for (let a of [-3, 3]) line(x + a, y - 6, x + a, y + 6, black, 2.7);
      } else {
        c.beginPath();
        c.moveTo(x - 4, y - 7);
        c.lineTo(x + 7, y);
        c.lineTo(x - 4, y + 7);
        c.fillStyle = black;
        c.fill();
      }
      buttons[6].setAttribute("aria-label", run ? "Pause" : "Play");
    }
  }

  let visible = false;
  function tick(t) {
    if (!run || !visible || document.hidden) return;
    if (last) T = (T + (t - last) / 1000) % (D * 6);
    last = t;
    draw(T);
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    last = 0;
    if (run && visible && !document.hidden) raf = requestAnimationFrame(tick);
  }
  main.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    jump(Math.floor(T / D) + (event.key === "ArrowRight" ? 1 : -1));
    buttons[Math.floor(T / D)].focus({ preventScroll: true });
  });
  if (photos.length !== team.length) return;
  Promise.all(photos.map((a) => a.decode()))
    .then(() => {
      main.hidden = false;
      layout();
      section.classList.add("map-ready");
      window.addEventListener("resize", layout);
      document.fonts.ready.then(() => draw(T));
      document.addEventListener("visibilitychange", sync);
      const observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting && entry.intersectionRatio >= 0.12;
          sync();
        },
        { threshold: [0, 0.12] },
      );
      observer.observe(main);
    })
    .catch(() => {
      main.hidden = true;
      section.classList.remove("map-ready");
    });
})();
