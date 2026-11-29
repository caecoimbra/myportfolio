(() => {
  'use strict';
  const sequences = new Set();
  let active = null, pinnedY = 0, previousY = scrollY;
  let lastWheel = -Infinity, recentInput = -Infinity, navigatingUntil = 0;
  let touch = null;

  function pin(y) {
    pinnedY = Math.max(0, Math.round(y));
    window.scrollTo({ top: pinnedY, behavior: 'instant' });
    previousY = pinnedY;
  }

  function release(direction = 0) {
    if (!active) return;
    const sequence = active;
    active = null;
    sequence.bypassed = true;
    sequence.element.removeAttribute('data-sequence-active');
    sequence.leave?.(direction);
  }

  function capture(from, to, direction) {
    if (performance.now() < navigatingUntil) return;
    const candidates = [...sequences].filter(sequence => {
      if (!sequence.enabled()) return false;
      const y = sequence.anchor();
      if (Math.abs(from - y) > innerHeight * .45) sequence.bypassed = false;
      return !sequence.bypassed && (direction > 0
        ? from <= y + 2 && to >= y - 2
        : from >= y - 2 && to <= y + 2);
    });
    candidates.sort((a, b) => direction * (a.anchor() - b.anchor()));
    if (!candidates.length) return;
    active = candidates[0];
    pin(active.anchor());
    active.element.setAttribute('data-sequence-active', '');
    active.enter?.(direction);
  }

  function scrollsInside(target, direction) {
    let node = target instanceof Element ? target : null;
    while (node && node !== document.body) {
      const overflow = getComputedStyle(node).overflowY;
      if (/(auto|scroll)/.test(overflow) && node.scrollHeight > node.clientHeight + 1) {
        if (direction > 0 ? node.scrollTop + node.clientHeight < node.scrollHeight - 1 : node.scrollTop > 1) return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function move(event, direction, distance, fresh) {
    if (active && !active.enabled()) release();
    if (!active) {
      capture(scrollY, scrollY + direction * distance, direction);
      if (active) { event.preventDefault(); return; }
    }
    if (!active) return;
    if (scrollsInside(event.target, direction)) return;
    event.preventDefault();
    if (!fresh || !active.ready()) return;
    const index = active.getIndex() + direction;
    if (index >= 0 && index < active.count) {
      active.select(index);
      return;
    }
    const destination = active.exit?.(direction) ?? pinnedY + direction * innerHeight * .9;
    release(direction);
    navigatingUntil = performance.now() + 1000;
    window.scrollTo({ top: Math.max(0, destination), behavior: 'smooth' });
  }

  window.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
    const now = performance.now();
    const fresh = now - lastWheel > 180;
    lastWheel = recentInput = now;
    const unit = event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? innerHeight : 1;
    move(event, Math.sign(event.deltaY), Math.abs(event.deltaY) * unit, fresh);
  }, { passive: false });

  window.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) { touch = null; return; }
    touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, used: false };
  }, { passive: true });
  window.addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1) return;
    const point = event.touches[0];
    const delta = touch.y - point.clientY;
    if (Math.abs(point.clientX - touch.x) > Math.abs(delta)) return;
    if (Math.abs(delta) < 24) {
      if (active && delta && !scrollsInside(event.target, Math.sign(delta)) && event.cancelable) event.preventDefault();
      return;
    }
    recentInput = performance.now();
    move(event, Math.sign(delta), Math.abs(delta), !touch.used);
    touch.used = true;
  }, { passive: false });
  window.addEventListener('touchend', () => { touch = null; }, { passive: true });
  window.addEventListener('touchcancel', () => { touch = null; }, { passive: true });

  window.addEventListener('keydown', event => {
    if (['Escape', 'Tab', 'Home', 'End'].includes(event.key)) {
      release();
      navigatingUntil = performance.now() + 1000;
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    if (event.target instanceof Element &&
        event.target.closest('input,textarea,select,button,summary,a,[contenteditable="true"],[role="slider"]')) return;
    const direction = ['ArrowDown', 'PageDown', ' '].includes(event.key) ? (event.key === ' ' && event.shiftKey ? -1 : 1)
      : ['ArrowUp', 'PageUp'].includes(event.key) ? -1 : 0;
    if (!direction) return;
    recentInput = performance.now();
    move(event, direction, event.key.startsWith('Arrow') ? 48 : innerHeight * .85, !event.repeat);
  });

  window.addEventListener('scroll', () => {
    const y = scrollY;
    if (active) {
      if (!active.enabled()) release();
      else if (Math.abs(y - pinnedY) > 1) pin(pinnedY);
    } else if (Math.abs(y - previousY) > 1 && performance.now() - recentInput < 650) {
      capture(previousY, y, Math.sign(y - previousY));
    }
    previousY = scrollY;
  }, { passive: true });
  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a[href^="#"]')) {
      release();
      navigatingUntil = performance.now() + 1200;
    }
  });
  window.addEventListener('resize', () => { release(); });
  window.addEventListener('pointerdown', event => {
    if (active && event.clientX >= document.documentElement.clientWidth) {
      release();
      navigatingUntil = performance.now() + 1000;
    }
  }, { passive: true });

  window.createScrollSequence = options => {
    const sequence = { ...options, bypassed: false };
    sequences.add(sequence);
    return {
      get active() { return active === sequence; },
      resume() {
        if (!sequence.enabled() || (active && active !== sequence)) return;
        active = sequence;
        pin(sequence.anchor());
        sequence.element.setAttribute('data-sequence-active', '');
      },
      refresh() {
        if (active === sequence) {
          if (sequence.enabled()) pin(sequence.anchor());
          else release();
        }
      },
      destroy() {
        if (active === sequence) release();
        sequences.delete(sequence);
      },
    };
  };
})();
