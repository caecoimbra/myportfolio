(() => {
  'use strict';

  const controllers = new WeakMap();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const unit = value => Math.max(0, Math.min(1, value));

  function smooth(start, end, value) {
    const t = unit((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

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

  function deskFace(desk, image) {
    const cropX = 210, width = 330, height = 350;
    const pivotX = 302, pivotY = 224;
    const canvas = desk.querySelector('.cae-render__head-crop');
    const lids = desk.querySelector('.cae-render__lids');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    canvas.width = width;
    canvas.height = height;
    desk.style.setProperty('--face-left', cropX / image.naturalWidth * 100 + '%');
    desk.style.setProperty('--face-right', (cropX + width) / image.naturalWidth * 100 + '%');
    desk.style.setProperty('--face-height', height / image.naturalHeight * 100 + '%');
    // The eyelid sprite covers (382, 142) to (469, 181) in the seated artwork.
    lids.style.transformOrigin = ((pivotX - 382) / 87 * 100) + '% ' + ((pivotY - 142) / 39 * 100) + '%';
    ctx.drawImage(image, cropX, 0, width, height, 0, 0, width, height);
    const source = ctx.getImageData(0, 0, width, height);
    const frame = ctx.createImageData(width, height);
    frame.data.set(source.data);
    const src = source.data, dst = frame.data;
    const indices = [];
    const count = width * height;
    const headWeight = new Float32Array(count);
    const irisX = new Float32Array(count), irisY = new Float32Array(count);
    // Sample the chair rim in source pixels. Only the neck and its contact
    // with the chair need a blend; the whole face uses one rigid transform.
    const chairRim = [[0, 255], [197, 256], [202, 270], [217, 290],
      [230, 302], [249, 312], [265, 314], [285, 313], [307, 302], [350, 302]];
    let segment = 0;
    for (let row = 1; row < height - 1; row++) {
      if (row > chairRim[segment + 1][0]) segment++;
      const [y0, x0] = chairRim[segment], [y1, x1] = chairRim[segment + 1];
      const leftEdge = x0 + (x1 - x0) * (row - y0) / (y1 - y0);
      const neckWeight = 1 - smooth(286, 338, row);
      for (let x = Math.floor(leftEdge) + 1; x <= 515; x++) {
        const index = row * width + x - cropX;
        const w = smooth(leftEdge, leftEdge + 4, x) * neckWeight;
        if (!w) continue;
        indices.push(index);
        headWeight[index] = w;
        if (row < 137 || row > 183 || x < 375 || x > 470) continue;
        const farEye = x > 436;
        const radius = Math.hypot((x - (farEye ? 456 : 397)) / (farEye ? 13 : 22),
          (row - (farEye ? 164 : 159)) / (farEye ? 19 : 22));
        const iris = 1 - smooth(.58, 1, radius);
        irisX[index] = iris * (farEye ? 2.8 : 4.6);
        irisY[index] = iris * (farEye ? 2 : 3);
      }
    }
    const moving = Int32Array.from(indices);
    let gazeX = 0, gazeY = 0;
    const last = [NaN, NaN, NaN, NaN];
    function draw(hx, hy) {
      if (last[0] === hx && last[1] === hy && last[2] === gazeX && last[3] === gazeY) return;
      last[0] = hx; last[1] = hy; last[2] = gazeX; last[3] = gazeY;
      const active = Math.abs(hx) + Math.abs(hy) + Math.abs(gazeX) + Math.abs(gazeY) > .001;
      desk.classList.toggle('cae-render__desk--articulated', active);
      if (!active) { lids.style.transform = ''; return; }
      const angle = .039 * hx + .009 * hy, lift = 2.4 * hy;
      const cos = Math.cos(angle), sin = Math.sin(angle);
      for (let i = 0; i < moving.length; i++) {
        const index = moving[i], y = Math.floor(index / width);
        const col = index - y * width, dx = col + cropX - pivotX, dy = y - pivotY;
        const w = headWeight[index];
        let u = col + w * ((cos - 1) * dx + sin * (dy - lift));
        let v = Math.max(0, Math.min(height - 1.001,
          y + w * (-sin * dx + (cos - 1) * dy - cos * lift)));
        const field = Math.round(v) * width + Math.round(u);
        u -= gazeX * irisX[field];
        v -= gazeY * irisY[field];
        const left = Math.floor(u), top = Math.floor(v);
        const a = (top * width + left) * 4, b = a + width * 4;
        const fx = u - left, fy = v - top;
        let wa = (1 - fx) * (1 - fy), wb = fx * (1 - fy), wc = (1 - fx) * fy, wd = fx * fy;
        const alpha = wa * src[a + 3] + wb * src[a + 7] + wc * src[b + 3] + wd * src[b + 7];
        const pixel = index * 4;
        dst[pixel + 3] = alpha;
        if (alpha < .5) continue;
        if (alpha < 254.5) {
          // Use coverage-weighted color where the hair and glasses meet transparency.
          wa *= src[a + 3] / alpha; wb *= src[a + 7] / alpha;
          wc *= src[b + 3] / alpha; wd *= src[b + 7] / alpha;
        }
        for (let channel = 0; channel < 3; channel++) {
          dst[pixel + channel] = wa * src[a + channel] + wb * src[a + 4 + channel]
            + wc * src[b + channel] + wd * src[b + 4 + channel];
        }
      }
      ctx.putImageData(frame, 0, 0);
      lids.style.transform = 'translateY(' + lift / 39 * 100 + '%) rotate(' + angle + 'rad)';
    }
    return { look(x, y) { gazeX = x; gazeY = y; }, draw };
  }

  function mount(element) {
    const stage = document.createElement('div');
    stage.className = 'cae-render';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = `
      <div class="cae-render__wide-viewport"><div class="cae-render__desk">
        <span class="cae-render__rear-leg"></span>
        <img src="/assets/studio/cae-no-estudio.webp" width="1254" height="1254" alt="" decoding="async">
        <i class="cae-render__top"></i>
        <i class="cae-render__legs"></i>
        <i class="cae-render__lights"></i>
        <canvas class="cae-render__head-crop"></canvas><i class="cae-render__lids"></i>
      </div></div>
      <div class="cae-render__near-viewport"><div class="cae-render__close">
        <div class="cae-render__bust">
          <i class="cae-render__side"></i>
          <canvas width="3" height="4"></canvas>
        </div>
      </div></div>`;
    element.append(stage);
    const close = stage.querySelector('.cae-render__close');
    const desk = stage.querySelector('.cae-render__desk');
    const canvas = stage.querySelector('.cae-render__bust > canvas');
    const side = stage.querySelector('.cae-render__side');
    const deskImage = desk.querySelector('img');
    element.dataset.studioDesk = 'loading';
    const source = new Image();
    let portraitArt;
    let wideHead = () => {};
    let renderer, frame, turn = 0, pullback = 0, inView = false, visible = false;
    let sourceReady = false, initialized = false;
    let lastDraw = -Infinity, phase = 0, deskReady = false;
    let pointer = null, targetDirty = true, targetX = 0, targetY = 0, gazeX = 0, gazeY = 0;
    let wideGaze, sideGaze;
    let headX = 0, headY = 0;
    let sizeDirty = true, touchRelease, touchPointer, idleTimer;

    function sizePortrait() {
      // Each authored pose occupies one half of the texture. Match the display
      // density up to that limit and keep the buffer stable during the zoom.
      const displayWidth = canvas.clientWidth * (window.devicePixelRatio || 1);
      if (!displayWidth || !source.naturalWidth) return;
      const width = Math.min(source.naturalWidth / 2, Math.ceil(displayWidth / 16) * 16);
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round(width * source.naturalHeight / (source.naturalWidth / 2));
      }
      sizeDirty = false;
    }
    window.addEventListener('resize', () => { sizeDirty = true; targetDirty = true; schedule(); });

    function rememberPointer(event) {
      if (!visible || !inView || motion.matches) return;
      if (event.pointerType === 'touch') {
        if (event.type === 'pointerdown') {
          if (!event.isPrimary || event.target.closest?.('.studio-screens')) return;
          const rect = stage.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right ||
              event.clientY < rect.top || event.clientY > rect.bottom) return;
          touchPointer = event.pointerId;
        } else if (touchPointer !== event.pointerId) return;
      }
      clearTimeout(touchRelease);
      pointer = { x: event.clientX, y: event.clientY };
      targetDirty = true;
      schedule();
    }
    function releasePointer() {
      clearTimeout(touchRelease);
      touchPointer = undefined;
      pointer = null;
      targetDirty = true;
      schedule();
    }
    window.addEventListener('pointermove', rememberPointer, { passive: true });
    window.addEventListener('pointerdown', rememberPointer, { passive: true });
    window.addEventListener('pointerup', event => {
      if (event.pointerId === touchPointer) {
        touchPointer = undefined;
        touchRelease = setTimeout(releasePointer, 360);
      }
    });
    window.addEventListener('pointercancel', releasePointer);
    window.addEventListener('blur', releasePointer);
    document.addEventListener('pointerout', event => {
      if (!event.relatedTarget && event.pointerType !== 'touch') releasePointer();
    });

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
      const distance = Math.hypot(1, dx, dy);
      targetX = dx / distance;
      targetY = dy / distance;
    }

    function schedule() {
      clearTimeout(idleTimer);
      if (!visible || !inView || document.hidden || motion.matches) return;
      if (stage.dataset.shot !== 'desk' && sourceReady && !initialized && !navigator.connection?.saveData) enablePortrait();
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw(time) {
      frame = 0;
      if (!visible || !inView || document.hidden || motion.matches) return;
      const closeVisible = stage.dataset.shot !== 'desk';
      if (sizeDirty && closeVisible && renderer) sizePortrait();
      if (targetDirty) updateTarget();
      const elapsed = time - lastDraw;
      const delta = elapsed > 100 ? 1 / 60 : Math.min(elapsed, 48) / 1000;
      lastDraw = time;
      phase += delta;
      const follow = 1 - Math.exp(-delta * 16);
      gazeX += (targetX - gazeX) * follow;
      gazeY += (targetY - gazeY) * follow;
      // A slower second response lets the eyes find the target first.
      const settle = 1 - Math.exp(-delta * 5.8);
      headX += (gazeX - headX) * settle;
      headY += (gazeY - headY) * settle;
      if (Math.abs(headX - targetX) + Math.abs(headY - targetY) < .002) {
        headX = targetX; headY = targetY;
      }
      // The close-up artwork faces the opposite way and is mirrored in CSS.
      if (closeVisible && renderer) {
        renderer.draw(phase, -gazeX, gazeY, turn, -headX, headY, smooth(.035, .25, pullback));
        stage.classList.add('cae-render--live');
      } else if (closeVisible) {
        sideGaze?.(-gazeX, gazeY);
        // Keep the lightweight illustration anchored near its collar.
        side.style.transform = `translateY(${headY * 1.4}px) rotate(${-headX * 1.4}deg)`;
      }
      if (pullback > .06) {
        wideGaze?.(gazeX, gazeY);
        wideHead(headX, headY);
      }
      const approaching = Math.abs(gazeX - targetX) + Math.abs(gazeY - targetY)
        + Math.abs(headX - targetX) + Math.abs(headY - targetY) > .001;
      if (approaching) schedule();
      // Scrolling and pointer input wake the next display frame immediately.
      // A resting close portrait only needs to breathe and blink.
      else if (renderer && closeVisible) idleTimer = setTimeout(schedule, 24);
    }

    function placeCamera() {
      // Both shots are registered at the midpoint of the eyes. The angle is
      // already settled when the lens starts to pull away from the face.
      const closeX = .59961, closeY = .35010, deskX = .34011, deskY = .12879;
      const eyeX = closeX + (deskX - closeX) * pullback;
      const eyeY = closeY + (deskY - closeY) * pullback;
      // The measured pupils differ in spacing and tilt between the drawings.
      // Rotate and zoom around that same pair throughout the hand-off.
      const headScaleRatio = 2.963, tilt = 2.78;
      const wideScale = headScaleRatio ** (1 - pullback);
      const camera = (x, y, scale, angle) =>
        `translate(${eyeX * 100}%,${eyeY * 100}%) rotate(${angle}deg) scale(${scale}) translate(${-x * 100}%,${-y * 100}%)`;
      close.style.transform = pullback === 0 ? 'none' : camera(closeX, closeY, wideScale / headScaleRatio, -tilt * pullback);
      desk.style.transform = pullback === 1 ? 'none' : camera(deskX, deskY, wideScale, tilt * (1 - pullback));
      const sweep = unit((pullback - 0.06) / 0.35);
      // Bring in the room around the shoulders, then cross both lens rims at
      // the same height. A narrow feather at eye level keeps the pupils crisp.
      const split = 104 - 113 * sweep;
      const softness = 1.1 + 8 * smooth(8, 28, Math.abs(split - eyeY * 100));
      stage.style.setProperty('--cae-split', `${split}%`);
      stage.style.setProperty('--cae-soft', `${softness}%`);
      stage.style.setProperty('--cae-room', smooth(.06, .26, pullback));
      stage.style.setProperty('--cae-focus-x', `${eyeX * 100}%`);
      const edge = (1 - smooth(.55, .95, pullback)) * 9;
      stage.style.setProperty('--cae-edge', `${edge}%`);
      stage.toggleAttribute('data-feathered', edge > 0);
      stage.dataset.shot = sweep === 0 ? 'close' : sweep === 1 ? 'desk' : 'transition';
    }

    function setPose(nextTurn, nextPullback, show = true) {
      if (nextPullback < 1 && !source.src && !motion.matches) {
        element.dataset.studioPortrait = 'loading';
        source.src = '/assets/studio/retrato.webp';
      }
      const previousPullback = pullback;
      turn = unit(nextTurn);
      visible = show;
      // The chapter can advance even if the desk image fails. Keep the portrait in view.
      const canShowDesk = deskReady || (nextPullback === 1 && element.dataset.studioDesk === 'loading');
      pullback = canShowDesk ? unit(nextPullback) : 0;
      targetDirty = true;
      element.dataset.studioPullback = String(nextPullback);
      if (pullback !== previousPullback || !stage.dataset.shot) placeCamera();
      stage.classList.toggle('cae-render--wide', visible && pullback > 0.06);
      stage.classList.toggle('cae-render--visible', inView && visible && !document.hidden);
      if (motion.matches) lastDraw = -Infinity;
      schedule();
    }

    const markDeskReady = () => {
      deskReady = true;
      element.dataset.studioDesk = 'ready';
      wideGaze = (x, y) => {
        if ((!x && !y) || motion.matches) return;
        const face = deskFace(desk, deskImage);
        wideGaze = face?.look;
        if (face) {
          wideHead = face.draw;
          face.look(x, y);
        }
      };
      setPose(turn, Number(element.dataset.studioPullback || 0), visible);
      document.dispatchEvent(new Event('portfolio:desk-ready'));
    };
    deskImage.addEventListener('error', () => {
      element.dataset.studioDesk = 'unavailable';
      if (motion.matches && !source.src) element.dataset.studioPortrait = 'unavailable';
      setPose(turn, Number(element.dataset.studioPullback || 0), visible);
      document.dispatchEvent(new Event('portfolio:desk-ready'));
    }, { once: true });
    if (deskImage.complete && deskImage.naturalWidth) markDeskReady();
    else deskImage.addEventListener('load', markDeskReady, { once: true });

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      stage.classList.toggle('cae-render--visible', inView && visible && !document.hidden);
      lastDraw = -Infinity;
      schedule();
    }).observe(element);
    document.addEventListener('visibilitychange', () => {
      stage.classList.toggle('cae-render--visible', inView && visible && !document.hidden);
      lastDraw = -Infinity;
      schedule();
    });
    motion.addEventListener('change', () => {
      lastDraw = -Infinity;
      pointer = null;
      gazeX = gazeY = headX = headY = 0;
      wideGaze?.(0, 0);
      wideHead(0, 0);
      side.style.removeProperty('transform');
      stage.classList.remove('cae-render--live');
      sideGaze?.(0, 0);
      targetDirty = true;
      schedule();
    });
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      renderer = null;
      canvas.dataset.renderer = 'unavailable';
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      stage.classList.remove('cae-render--live');
      schedule();
    });
    function enablePortrait() {
      initialized = true;
      if (typeof mountPortrait !== 'function') return;
      try {
        renderer = mountPortrait(canvas, portraitArt || source, { cutout: true });
      } catch {
        canvas.dataset.renderer = 'unavailable';
        // The diagonal portrait shares the desk's resting angle.
      }
    }
    canvas.addEventListener('webglcontextrestored', () => { initialized = false; schedule(); });
    source.onload = async () => {
      if (typeof preparePortraitArt === 'function') {
        try {
          portraitArt = await preparePortraitArt(source);
          // The static diagonal fallback uses the same contracted silhouette.
          portraitArt.toBlob(blob => {
            if (!blob) return;
            side.style.maskImage = 'url("' + URL.createObjectURL(blob) + '")';
            side.style.maskSize = '200% 100%';
            side.style.maskPosition = 'right center';
            side.style.maskRepeat = 'no-repeat';
          });
        } catch {
          portraitArt = null;
        }
      }
      element.dataset.studioPortrait = 'ready';
      sourceReady = true;
      sideGaze = gazePatches(side, source, 768, 768,
        [[211,368,27,40,8,6], [353,349,35,42,10,6]]);
      schedule();
      document.dispatchEvent(new Event('portfolio:portrait-ready'));
    };
    source.onerror = () => {
      element.dataset.studioPortrait = 'unavailable';
      document.dispatchEvent(new Event('portfolio:portrait-ready'));
    };
    return setPose;
  }

  window.setStudioAvatarPose = (element, turn, pullback, visible = true, prepare = false) => {
    if (!element || (!visible && !prepare && !controllers.has(element))) return;
    if (!controllers.has(element)) controllers.set(element, mount(element));
    controllers.get(element)(turn, pullback, visible);
  };
})();
