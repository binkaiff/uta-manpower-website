'use strict';
/* UTA Document Centre — split-screen index + original-document viewer.
   Images (PNG/WebP/JPG) support zoom, pan, scroll and full-screen; PDFs open in the
   browser's native viewer. Only the original uploaded files are ever displayed. */
(() => {
  const root = document.querySelector('[data-doc-centre]');
  if (!root) return;
  const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
  let docs = [];
  try { docs = JSON.parse(document.getElementById('doc-data').textContent); } catch (e) { console.error('Invalid document data', e); }
  if (!docs.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const viewer = $('#dc-viewer'), stage = $('#dc-stage'), canvas = $('#dc-canvas'), page = $('#dc-page');
  const skeleton = $('#dc-skeleton'), unavailable = $('#dc-unavailable');
  const titleEl = $('#dc-title'), subEl = $('#dc-sub'), zoomEl = $('#dc-zoom'), openEl = $('#dc-open'), fullBtn = $('#dc-full');
  const items = $$('.dc-item'), prevBtn = $('[data-act=prev]'), nextBtn = $('[data-act=next]');
  const zoomGroup = $('.dc-group[aria-label=Zoom]'), resetIcon = $$('[data-act=reset]')[1];
  const STEPS = [.5, .75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
  let index = 0, zoom = 1, token = 0, pdf = null;
  const stackedLayout = matchMedia('(max-width:860px)');

  const isPdf = src => /\.pdf(?:[?#]|$)/i.test(src);

  function setZoom(z, keepCentre = true) {
    const next = Math.min(STEPS[STEPS.length - 1], Math.max(STEPS[0], z));
    let rx = .5, ry = 0;
    if (keepCentre && stage.scrollWidth > 0) {
      rx = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
      ry = (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight;
    }
    zoom = next;
    page.style.width = `${zoom * 100}%`;
    zoomEl.textContent = `${Math.round(zoom * 100)}%`;
    zoomEl.setAttribute('aria-label', `Zoom ${Math.round(zoom * 100)} percent. Activate to reset.`);
    stage.classList.toggle('is-pannable', zoom > 1);
    $('[data-act=out]').disabled = zoom <= STEPS[0];
    $('[data-act=in]').disabled = zoom >= STEPS[STEPS.length - 1];
    if (keepCentre) {
      stage.scrollLeft = rx * stage.scrollWidth - stage.clientWidth / 2;
      stage.scrollTop = ry * stage.scrollHeight - stage.clientHeight / 2;
    }
  }
  const stepZoom = dir => {
    const cur = STEPS.findIndex(s => s >= zoom - .001);
    const i = dir > 0 ? Math.min(STEPS.length - 1, (STEPS[cur] > zoom + .001 ? cur : cur + 1)) : Math.max(0, cur - 1);
    setZoom(STEPS[i]);
  };
  function resetZoom() { setZoom(1, false); stage.scrollTo({ left: 0, top: 0, behavior: reduced ? 'auto' : 'smooth' }); }

  function showUnavailable() {
    skeleton.hidden = true; page.hidden = true; clearPdf(); unavailable.hidden = false; canvas.hidden = true;
  }
  function clearPdf() { if (pdf) { pdf.remove(); pdf = null; } }

  function load(i, opts = {}) {
    const d = docs[i]; if (!d) return;
    const mine = ++token;
    index = i;
    items.forEach((b, n) => { b.setAttribute('aria-current', String(n === i)); });
    titleEl.textContent = d.title;
    subEl.textContent = `Document ${i + 1} of ${docs.length}${d.date ? ' · ' + d.date : ''}`;
    prevBtn.disabled = i === 0; nextBtn.disabled = i === docs.length - 1;
    openEl.hidden = !d.src; if (d.src) openEl.href = d.src;
    try { history.replaceState(null, '', `#doc-${i + 1}`); } catch {}
    unavailable.hidden = true; canvas.hidden = false;
    stage.scrollTo({ left: 0, top: 0 });

    if (!d.src) return showUnavailable();

    if (isPdf(d.src)) {                       // PDF: native browser viewer handles pages + zoom
      page.hidden = true; skeleton.hidden = true; clearPdf();
      zoomGroup.hidden = true; if (resetIcon) resetIcon.hidden = true;
      pdf = document.createElement('iframe'); pdf.className = 'dc-pdf'; pdf.title = d.title;
      pdf.src = `${d.src}#view=FitH`; canvas.appendChild(pdf); return;
    }
    zoomGroup.hidden = false; if (resetIcon) resetIcon.hidden = false; clearPdf();
    setZoom(1, false);
    page.alt = `${d.title}${d.date ? ', ' + d.date : ''} — original document`;

    // quick low-res preview (if available), then swap in the original file
    page.classList.add('is-swapping');
    let loaded = false;
    const swap = () => {
      if (loaded) return;
      if (d.thumb) {
        const t = new Image();
        t.onload = () => { if (mine !== token || loaded) return; page.src = d.thumb; page.hidden = false; skeleton.hidden = true; page.classList.add('is-preview'); page.classList.remove('is-swapping'); };
        t.src = d.thumb;
      } else { page.hidden = true; skeleton.hidden = false; }
    };
    setTimeout(() => { if (mine === token) swap(); }, reduced ? 0 : 140);

    const full = new Image();
    full.decoding = 'async';
    full.onload = () => {
      if (mine !== token) return;
      loaded = true;
      page.src = d.src; page.hidden = false; skeleton.hidden = true;
      page.classList.remove('is-preview', 'is-swapping');
      setZoom(zoom, false);
    };
    full.onerror = () => { if (mine === token) {loaded=true;showUnavailable();} };
    full.src = d.src;
  }

  function select(i, { scroll = false } = {}) {
    load(i);
    if (scroll && stackedLayout.matches) viewer.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---- index interactions ---- */
  items.forEach((b, i) => {
    b.addEventListener('click', () => select(i, { scroll: true }));
    b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const n = Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
      items[n].focus(); select(n);
    });
  });

  /* ---- toolbar ---- */
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    ({ in: () => stepZoom(1), out: () => stepZoom(-1), reset: resetZoom,
       prev: () => select(index - 1), next: () => select(index + 1), full: toggleFull }[b.dataset.act] || (() => {}))();
  });

  /* ---- full screen (native where supported, CSS overlay everywhere) ---- */
  function setExpanded(on) {
    viewer.classList.toggle('is-expanded', on);
    document.body.classList.toggle('dc-lock', on);
    fullBtn.setAttribute('aria-pressed', String(on));
    fullBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    fullBtn.title = on ? 'Exit full screen' : 'Full screen';
    fullBtn.innerHTML = fullBtn.innerHTML.replace(/<path[^>]*><\/path>|<path[^>]*\/>/, `<path d="${on
      ? 'M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3'
      : 'M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3'}"/>`);
    if (on) stage.focus({ preventScroll: true });
  }
  function toggleFull() {
    const on = !viewer.classList.contains('is-expanded');
    setExpanded(on);
    if (on && viewer.requestFullscreen) viewer.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && viewer.classList.contains('is-expanded')) setExpanded(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && viewer.classList.contains('is-expanded')) { setExpanded(false); fullBtn.focus(); }
  });

  /* ---- keyboard on the preview ---- */
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && zoom <= 1) { e.preventDefault(); select(Math.min(docs.length - 1, index + 1)); }
    else if (e.key === 'ArrowLeft' && zoom <= 1) { e.preventDefault(); select(Math.max(0, index - 1)); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); stepZoom(1); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); stepZoom(-1); }
    else if (e.key === '0') { e.preventDefault(); resetZoom(); }
  });

  /* ---- ctrl/⌘ + wheel zoom, mouse drag-to-pan ---- */
  stage.addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey) || isPdf(docs[index].src || '')) return;
    e.preventDefault(); stepZoom(e.deltaY < 0 ? 1 : -1);
  }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || zoom <= 1) return;
    drag = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop };
    stage.setPointerCapture(e.pointerId); stage.classList.add('is-panning');
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    stage.scrollLeft = drag.l - (e.clientX - drag.x); stage.scrollTop = drag.t - (e.clientY - drag.y);
  });
  const endDrag = () => { drag = null; stage.classList.remove('is-panning'); };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  page.addEventListener('dragstart', e => e.preventDefault());

  /* ---- start (supports deep links such as achievements.html#doc-3) ---- */
  const m = /^#doc-(\d+)$/.exec(location.hash);
  load(m ? Math.max(0, Math.min(docs.length - 1, Number(m[1]) - 1)) : 0);
})();
