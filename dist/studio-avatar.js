(() => {
  'use strict';

  const controllers = new WeakMap();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const unit = value => Math.max(0, Math.min(1, value));

  // Sample small patches of the original drawing inside the lens rims. The
  // feathered edges blend into the exact same pixels at the resting position.
  function gazePatches(layer, image, panelWidth, panelOffset, landmarks) {
    const patches = landmarks.map(([cx, cy, rx, ry, travelX, travelY]) => {
      const patch = document.createElement('canvas');
      const left = cx - rx, top = cy - ry;
      patch.width = rx * 2;
      patch.height = ry * 2;
      patch.className = 'cae-render__eye';
      patch.style.left = left / panelWidth * 100 + '%';
      patch.style.top = top / image.naturalHeight * 100 + '%';
      patch.style.width = patch.width / panelWidth * 100 + '%';
      patch.style.height = patch.height / image.naturalHeight * 100 + '%';
      layer.prepend(patch);
      return { patch, context: patch.getContext('2d'), left: left + panelOffset, top, travelX, travelY };
    });
    return (x, y) => {
      for (const { patch, context, left, top, travelX, travelY } of patches) {
        context?.drawImage(image, left - x * travelX, top - y * travelY,
          patch.width, patch.height, 0, 0, patch.width, patch.height);
      }
    };
  }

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
        <div class="cae-render__desk-eyes"></div><i class="cae-render__lids"></i>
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
    let pointer = null, targetDirty = true, targetX = 0, targetY = 0, gazeX = 0, gazeY = 0;
    let wideGaze, frontGaze, sideGaze;

    function rememberPointer(event) {
      if (motion.matches || (event.type === 'pointermove' && event.pointerType === 'touch')) return;
      pointer = { x: event.clientX, y: event.clientY };
      targetDirty = true;
      schedule();
    }
    function releasePointer() {
      pointer = null;
      targetDirty = true;
      schedule();
    }
    window.addEventListener('pointermove', rememberPointer, { passive: true });
    window.addEventListener('pointerdown', rememberPointer, { passive: true });
    window.addEventListener('pointerup', event => { if (event.pointerType === 'touch') releasePointer(); });
    window.addEventListener('pointercancel', releasePointer);
    window.addEventListener('blur', releasePointer);
    document.addEventListener('pointerout', event => { if (!event.relatedTarget) releasePointer(); });

    function updateTarget() {
      targetDirty = false;
      if (!pointer || motion.matches) { targetX = targetY = 0; return; }
      const rect = stage.getBoundingClientRect();
      const closeEyeX = .49 + .11 * turn;
      const originX = rect.left + rect.width * (closeEyeX + (.34 - closeEyeX) * pullback);
      const originY = rect.top + rect.height * (.35 + (.129 - .35) * pullback);
      // The eyes reach their comfortable travel at roughly one face-width.
      const reach = Math.max(60, rect.width * (.36 - .13 * pullback));
      const dx = (pointer.x - originX) / reach;
      const dy = (pointer.y - originY) / reach;
      const distance = Math.max(1, Math.hypot(dx, dy));
      targetX = dx / distance;
      targetY = dy / distance;
    }

    function schedule() {
      if (!visible || !inView || document.hidden || motion.matches) return;
      if (pullback < .42 && sourceReady && !initialized && !navigator.connection?.saveData) enablePortrait();
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw(time) {
      frame = 0;
      if (!visible || !inView || document.hidden || motion.matches) return;
      if (time - lastDraw < 1000 / 30) { schedule(); return; }
      if (targetDirty) updateTarget();
      const delta = Math.min(time - lastDraw, 65) / 1000;
      lastDraw = time;
      phase += delta;
      const follow = 1 - Math.exp(-delta * 16);
      gazeX += (targetX - gazeX) * follow;
      gazeY += (targetY - gazeY) * follow;
      // The close-up artwork faces the opposite way and is mirrored in CSS.
      if (pullback < .42 && renderer) {
        renderer.draw(phase, -gazeX, gazeY, turn);
        stage.classList.add('cae-render--live');
      } else if (pullback < .42) {
        (turn < .5 ? frontGaze : sideGaze)?.(-gazeX, gazeY);
      }
      if (pullback > .06) wideGaze?.(gazeX, gazeY);
      const approaching = Math.abs(gazeX - targetX) + Math.abs(gazeY - targetY) > .003;
      if (approaching || (renderer && pullback < .42)) schedule();
    }

    function setPose(nextTurn, nextPullback, show = true) {
      turn = unit(nextTurn);
      visible = show;
      pullback = deskReady ? unit(nextPullback) : 0;
      targetDirty = true;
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
      wideGaze = gazePatches(stage.querySelector('.cae-render__desk-eyes'), deskImage, 1254, 0,
        [[397,159,22,21,6,4], [456,164,12,18,3.8,3]]);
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
    motion.addEventListener('change', () => {
      lastDraw = -Infinity;
      pointer = null;
      gazeX = gazeY = 0;
      stage.classList.remove('cae-render--live');
      for (const paint of [frontGaze, sideGaze, wideGaze]) paint?.(0, 0);
      targetDirty = true;
      schedule();
    });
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
    source.onload = () => {
      sourceReady = true;
      frontGaze = gazePatches(front, source, 768, 0,
        [[311,364,37,43,11,6.5], [476,359,37,43,11,6.5]]);
      sideGaze = gazePatches(side, source, 768, 768,
        [[211,368,27,40,8,6], [353,349,35,42,10,6]]);
      schedule();
    };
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
