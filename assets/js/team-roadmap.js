(() => {
  "use strict";
  const section = document.querySelector("#team"),
    host = section?.querySelector(".team-map");
  if (!host || !CSS.supports("width", "1cqw")) return;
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
  const sources = [...section.querySelectorAll(".person img")];
  if (sources.length !== team.length) return;
  const mobile = matchMedia("(max-width:850px)"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = document.createElement("div");
  stage.className = "tm-stage";
  stage.innerHTML =
    '<div class="tm-title"><span>MEET OUR TEAM</span><h2>Our Leadership Team</h2></div><div class="tm-details"></div>';
  const details = stage.querySelector(".tm-details");
  const nodes = team.map(([name, role, bio], i) => {
    const button = document.createElement("button"),
      info = document.createElement("div"),
      n = "0" + (i + 1);
    button.className = "tm-person" + (i % 2 ? "" : " upper");
    button.type = "button";
    button.style.cssText =
      "--x:" +
      (150 + 260 * i) / 16 +
      "cqw;--y:" +
      (i % 2 ? 553 : 378) / 16 +
      "cqw;--my:" +
      (155 + 91 * i) / 4 +
      "cqw";
    button.setAttribute("aria-label", name + ", " + role + ". " + bio);
    button.innerHTML =
      '<span class="tm-face"><span class="tm-ring"></span><img alt=""><b>' +
      n +
      '</b></span><span class="tm-label">' +
      name +
      "<small>" +
      role +
      "</small></span>";
    let img = button.querySelector("img");
    img.src = sources[i].src;
    button.onclick = () => choose(i);
    stage.append(button);
    info.className = "tm-detail";
    info.setAttribute("aria-hidden", "true");
    info.innerHTML =
      "<b>" +
      n +
      " / 06</b><strong>" +
      name +
      "</strong><span>" +
      bio +
      "</span>";
    details.append(info);
    return {
      button,
      info,
      img,
      face: button.firstChild,
      ring: button.querySelector(".tm-ring"),
    };
  });
  const play = document.createElement("button");
  play.className = "tm-play";
  play.type = "button";
  play.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 50 50"><circle cx="25" cy="25" r="23"/><circle cx="25" cy="25" r="23" pathLength="1"/><path/></svg>';
  stage.append(play);
  const meter = play.querySelector("circle:last-of-type");
  const ns = "http://www.w3.org/2000/svg";
  let tracks = [];
  // Each connector has its own small drawing area. Cache its coordinates once per layout.
  function layout() {
    tracks.forEach((t) => t.svg.remove());
    tracks = [];
    const m = mobile.matches;
    for (let i = 0; i < 5; i++) {
      const svg = document.createElementNS(ns, "svg"),
        w = m ? 266 : 260,
        h = m ? 91 : 175;
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("class", "tm-path");
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.style.cssText =
        "width:" +
        w / (m ? 4 : 16) +
        "cqw;height:" +
        h / (m ? 4 : 16) +
        "cqw;left:" +
        (m ? 16.75 : (150 + 260 * i) / 16) +
        "cqw;top:" +
        (m ? (155 + 91 * i) / 4 : 378 / 16) +
        "cqw;transform:" +
        (i % 2 ? (m ? "scaleX(-1)" : "scaleY(-1)") : "none");
      const d = m ? "M0 0 C0 78 266 13 266 91" : "M0 0 C130 0 130 175 260 175";
      svg.innerHTML =
        '<path class="trail" d="' +
        d +
        '"/><path class="ink" pathLength="1" d="' +
        d +
        '"/><circle r="' +
        (m ? 4 : 8) +
        '"/>';
      stage.prepend(svg);
      const ink = svg.querySelector(".ink"),
        dot = svg.querySelector("circle"),
        length = ink.getTotalLength();
      if (m) {
        svg.querySelector(".trail").style.cssText =
          "stroke-width:1.6;stroke-dasharray:1 5";
        ink.style.strokeWidth = "2";
        dot.style.strokeWidth = "1.6";
      }
      const points = Array.from({ length: 241 }, (_, k) =>
        ink.getPointAtLength((k * length) / 240),
      );
      tracks.push({
        svg,
        ink,
        dot,
        points,
        t: -1,
        margin: (m ? 36 : 81) / length,
      });
    }
    paint();
  }
  const duration = 9300,
    slot = duration / team.length,
    clamp = (n) => Math.max(0, Math.min(1, n)),
    ease = (n) => n * n * (3 - 2 * n);
  let time = 0,
    playing = !motion.matches,
    visible = false,
    frame,
    last = null,
    manual = null;
  function paint() {
    const index = Math.min(5, Math.floor(time / slot)),
      local = time / slot - index;
    // Use most of each slot for motion, including a soft return to profile one.
    const f = ease(clamp((local - 0.28) / 0.72)),
      next = (index + 1) % 6;
    const weights = nodes.map((_, k) =>
      k === index ? 1 - f : k === next ? f : 0,
    );
    const mix = manual ? ease(manual.progress) : 1;
    nodes.forEach((n, k) => {
      const a = manual
        ? manual.weights[k] * (1 - mix) + weights[k] * mix
        : weights[k];
      if (a === n.weight) return;
      n.weight = a;
      n.face.style.transform = "scale(" + (1 + 0.115 * a) + ")";
      n.ring.style.opacity = a;
      n.info.style.opacity = ease(clamp((a - 0.45) / 0.55));
      n.info.style.transform =
        "translateY(" + (k === index ? -1 : 1) * (1 - a) * 11 + "px)";
    });
    tracks.forEach((r, k) => {
      let value = k < index ? 1 : k === index ? f : 0;
      if (manual) value = manual.lines[k] * (1 - mix) + value * mix;
      // Fade the completed route on wrap instead of snapping back across five portraits.
      const opacity = manual
        ? manual.opacity[k] * (1 - mix) + mix
        : index === 5
          ? 1 - f
          : 1;
      if (value === r.t && opacity === r.alpha) return;
      r.t = value;
      r.alpha = opacity;
      const offset =
        value === 0
          ? 0
          : value === 1
            ? 1
            : r.margin + (1 - 2 * r.margin) * value;
      r.ink.style.strokeDashoffset = 1 - offset;
      r.ink.style.opacity = opacity;
      r.dot.style.opacity = clamp(Math.min(value, 1 - value) * 12);
      const p = offset * 240,
        j = Math.min(239, Math.floor(p)),
        a = r.points[j],
        b = r.points[j + 1];
      r.dot.setAttribute("cx", a.x + (b.x - a.x) * (p - j));
      r.dot.setAttribute("cy", a.y + (b.y - a.y) * (p - j));
    });
    meter.style.strokeDashoffset = 1 - time / duration;
  }
  function tick(now) {
    const elapsed = last === null ? 0 : now - last;
    last = now;
    if (manual) {
      manual.progress = clamp(manual.progress + elapsed / 420);
      if (manual.progress === 1) manual = null;
    } else if (playing) time = (time + elapsed) % duration;
    paint();
    if (playing || manual) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = null;
    play.setAttribute("aria-label", playing ? "Pause" : "Play");
    play
      .querySelector("path")
      .setAttribute(
        "d",
        playing ? "M18 17h5v16h-5z M27 17h5v16h-5z" : "M19 15L35 25L19 35Z",
      );
    if ((playing || manual) && visible && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  function choose(k) {
    playing = false;
    manual = motion.matches
      ? null
      : {
          progress: 0,
          weights: nodes.map((n) => n.weight),
          lines: tracks.map((t) => t.t),
          opacity: tracks.map((t) => t.alpha),
        };
    time = k * slot;
    paint();
    sync();
  }
  play.onclick = () => {
    playing = !playing;
    sync();
  };
  host.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const i = (Math.floor(time / slot) + (e.key === "ArrowRight" ? 1 : 5)) % 6;
    choose(i);
    nodes[i].button.focus({ preventScroll: true });
  });
  Promise.all(nodes.map((n) => n.img.decode()))
    .then(() => {
      host.replaceChildren(stage);
      host.hidden = false;
      section.classList.add("map-ready");
      layout();
      sync();
      mobile.addEventListener("change", layout);
      motion.addEventListener("change", () => {
        playing = !motion.matches;
        manual = null;
        time = Math.floor(time / slot) * slot;
        paint();
        sync();
      });
      document.addEventListener("visibilitychange", sync);
      const observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting && entry.intersectionRatio >= 0.12;
          sync();
        },
        { threshold: [0, 0.12] },
      );
      observer.observe(host);
    })
    .catch(() => {
      host.hidden = true;
      section.classList.remove("map-ready");
    });
})();
