(() => {
  'use strict';

  const controllers = new WeakMap();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const unit = value => Math.max(0, Math.min(1, value));

  function mount(element) {
    const stage = document.createElement('div');
    stage.className = 'cae-render';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = `
      <div class="cae-render__wide-viewport"><div class="cae-render__desk">
        <img src="/assets/studio/cae-no-estudio.webp" width="1254" height="1254" alt="" decoding="async">
        <i class="cae-render__top"></i>
        <i class="cae-render__legs"></i>
        <i class="cae-render__lights"></i>
        <i class="cae-render__lids"></i>
      </div></div>
      <div class="cae-render__near-viewport"><div class="cae-render__close">
        <div class="cae-render__bust">
          <i class="cae-render__front"></i>
          <i class="cae-render__side"></i>
          <canvas width="540" height="720"></canvas>
        </div>
      </div></div>`;
    element.append(stage);
    const close = stage.querySelector('.cae-render__close');
    const desk = stage.querySelector('.cae-render__desk');
    const canvas = stage.querySelector('canvas');
    const side = stage.querySelector('.cae-render__side');
    const front = stage.querySelector('.cae-render__front');
    const deskImage = desk.querySelector('img');
    const source = new Image();
    let renderer, frame, turn = 0, pullback = 0, inView = false, visible = false;
    let sourceReady = false, initialized = false;
    let lastDraw = -Infinity, phase = 0, deskReady = false;

    function schedule() {
      if (!visible || !inView || document.hidden || pullback >= 0.42) return;
      if (sourceReady && !initialized && !navigator.connection?.saveData && !motion.matches) enablePortrait();
      if (renderer && !frame) {
        frame = requestAnimationFrame(draw);
      }
    }

    function draw(time) {
      frame = 0;
      if (!visible || !inView || document.hidden || pullback >= 0.42) return;
      if (time - lastDraw >= 1000 / 30 || motion.matches) {
        phase += isFinite(lastDraw) ? Math.min(time - lastDraw, 65) / 1000 : 0;
        lastDraw = time;
        const gaze = motion.matches ? 0 : Math.sin(phase * 0.95) * 0.25;
        renderer.draw(motion.matches ? 0 : phase, gaze, 0, turn);
        stage.classList.add('cae-render--live');
      }
      if (!motion.matches) schedule();
    }

    function setPose(nextTurn, nextPullback, show = true) {
      turn = unit(nextTurn);
      visible = show;
      pullback = deskReady ? unit(nextPullback) : 0;
      element.dataset.studioPullback = String(nextPullback);
      // Both shots are registered at the midpoint of the eyes. The angle is
      // already settled when the lens starts to pull away from the face.
      const eyeX = 0.60 + (0.340 - 0.60) * pullback;
      const eyeY = 0.35 + (0.129 - 0.35) * pullback;
      const wideScale = Math.pow(2.65, 1 - pullback);
      const closeScale = wideScale / 2.65;
      const camera = (x, y, scale) => `translate(${x * 100}%,${y * 100}%) scale(${scale})`;
      close.style.transform = camera(eyeX - 0.60 * closeScale, eyeY - 0.35 * closeScale, closeScale);
      desk.style.transform = camera(eyeX - 0.340 * wideScale, eyeY - 0.129 * wideScale, wideScale);
      // The matched face anchors an iris. The desk appears at the sides
      // first and each drawing keeps a single silhouette throughout the shot.
      const sweep = unit((pullback - 0.06) / 0.35);
      const irisRadius = 110 - sweep * 118;
      stage.style.setProperty('--cae-iris', `${irisRadius}%`);
      // Fill the area behind the cropped T-shirt before its edge is revealed.
      stage.style.setProperty('--cae-underlay', `${irisRadius - 22 * Math.sin(Math.PI * sweep)}%`);
      stage.style.setProperty('--cae-focus', `${eyeX * 100}% ${eyeY * 100}%`);
      const edge = unit((0.92 - pullback) / 0.36) * 10;
      stage.style.setProperty('--cae-edge', `${edge}%`);
      // A device without WebGL gets the two distinct authored poses.
      side.style.opacity = turn >= 0.5 ? '1' : '0';
      front.style.opacity = turn >= 0.5 ? '0' : '1';
      stage.classList.toggle('cae-render--wide', visible && pullback > 0.06);
      if (motion.matches) lastDraw = -Infinity;
      schedule();
    }

    const markDeskReady = () => {
      deskReady = true;
      setPose(turn, Number(element.dataset.studioPullback || 0), visible);
    };
    if (deskImage.complete && deskImage.naturalWidth) markDeskReady();
    else deskImage.addEventListener('load', markDeskReady, { once: true });

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      stage.classList.toggle('cae-render--visible', inView);
      lastDraw = -Infinity;
      schedule();
    }).observe(element);
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => { lastDraw = -Infinity; schedule(); });
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      renderer = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      stage.classList.remove('cae-render--live');
    });
    function enablePortrait() {
      initialized = true;
      if (typeof mountPortrait !== 'function') return;
      try {
        renderer = mountPortrait(canvas, source, { cutout: true });
      } catch {
        // Both authored views remain available when WebGL cannot start.
      }
    }
    canvas.addEventListener('webglcontextrestored', () => { initialized = false; schedule(); });
    source.onload = () => { sourceReady = true; schedule(); };
    source.src = '/assets/studio/retrato.webp';
    return setPose;
  }

  window.setStudioAvatarPose = (element, turn, pullback, visible = true) => {
    if (!element) return;
    if (!controllers.has(element)) controllers.set(element, mount(element));
    controllers.get(element)(turn, pullback, visible);
  };
  for (const element of document.querySelectorAll('[data-studio-avatar]')) {
    window.setStudioAvatarPose(element, 0, 0, false);
  }
})();
