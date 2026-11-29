(() => {
  const scenes = new Set();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, needsMeasure = true;

  function update() {
    frame = 0;
    if (needsMeasure) {
      needsMeasure = false;
      for (const scene of scenes) {
        const length = typeof scene.length === 'function' ? scene.length() : scene.length;
        const distance = Math.round(innerHeight * length);
        scene.distance = !reducedMotion.matches && scene.enabled() ? distance : 0;
        const enabled = scene.distance > 0;
        scene.element.toggleAttribute('data-scroll-scene', enabled);
        if (enabled) {
          scene.topOffset = scene.top();
          scene.element.style.setProperty('--scene-distance', scene.distance + 'px');
          scene.element.style.setProperty('--scene-top', scene.topOffset + 'px');
        } else {
          scene.step = scene.progress = undefined;
        }
      }
      for (const scene of scenes) {
        if (scene.distance) scene.start = scene.element.getBoundingClientRect().top + window.scrollY - scene.topOffset;
      }
    }
    const y = window.scrollY;
    for (const scene of scenes) {
      if (!scene.distance) continue;
      const progress = Math.max(0, Math.min(1, (y - scene.start) / scene.distance));
      let step = scene.before ?? 0;
      if (y >= scene.start - .5) {
        step = scene.stepAt ? scene.stepAt(progress) : Math.min(scene.steps - 1, Math.floor(progress * scene.steps));
      }
      const changedStep = step !== scene.step;
      if (changedStep || progress !== scene.progress) {
        scene.step = step;
        scene.progress = progress;
        if (changedStep) scene.render(step);
        scene.renderProgress?.(progress, step);
      }
    }
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function refresh() {
    needsMeasure = true;
    queue();
  }

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', refresh, { passive: true });
  reducedMotion.addEventListener('change', refresh);
  new ResizeObserver(refresh).observe(document.body);

  window.createScrollScene = options => {
    const scene = { ...options, step: options.initialStep, distance: 0 };
    scenes.add(scene);
    refresh();
    return {
      get step() { return scene.step; },
      refresh,
      destroy() {
        scenes.delete(scene);
        scene.element.removeAttribute('data-scroll-scene');
        refresh();
      },
    };
  };
})();
