import {
  AnimationMixer, DirectionalLight, Euler, GLTFLoader, HemisphereLight,
  OrthographicCamera, Quaternion, Scene, Vector3, WebGLRenderer
} from './assets/three-avatar-r178.js';

const asset = new URL('./assets/cae-intro.glb', import.meta.url);
const lerp = (start, end, value) => start + (end - start) * value;

function smoothPhase(value, start, end) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function releaseModel(root) {
  if (!root) return;
  const resources = new Set();
  root.traverse(({ geometry, material, skeleton }) => {
    if (geometry) resources.add(geometry);
    if (skeleton) resources.add(skeleton);
    for (const surface of [material].flat().filter(Boolean)) {
      resources.add(surface);
      for (const value of Object.values(surface)) {
        if (value?.isTexture) resources.add(value);
      }
    }
  });
  for (const resource of resources) {
    resource.dispose();
    resource.source?.data?.close?.();
  }
}

function studioLights(scene) {
  scene.add(new HemisphereLight(0xfff7ec, 0xab9c9c, 1.45));
  const key = new DirectionalLight(0xfff0df, 2.05);
  key.position.set(-3, 5, 4);
  const fill = new DirectionalLight(0xd5e9fc, .85);
  fill.position.set(3, 1.5, 2);
  const rim = new DirectionalLight(0xffe3bf, 1.05);
  rim.position.set(1, 3, -4);
  scene.add(key, fill, rim);
}

export async function mountAvatar(canvas, signal, requestFrame) {
  const settings = { alpha: true, antialias: true, powerPreference: 'low-power' };
  const context = canvas.getContext('webgl2', settings);
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, ...settings });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, .05, 15);
  studioLights(scene);
  let model, mixer, themes;
  function destroy() {
    themes?.disconnect();
    if (mixer) {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
    }
    releaseModel(model);
    renderer.dispose();
  }

  try {
    const response = await fetch(asset, { signal });
    if (!response.ok) throw new Error('Avatar asset is unavailable');
    const gltf = await new GLTFLoader().parseAsync(await response.arrayBuffer(), new URL('.', asset).href);
    model = gltf.scene;
    signal.throwIfAborted();
    const head = model.getObjectByName('HeadMount');
    const clip = gltf.animations[0];
    if (!head || !clip?.duration) throw new Error('Avatar is missing its head or performance');

    scene.add(model);
    mixer = new AnimationMixer(model);
    const action = mixer.clipAction(clip).play();
    action.paused = true;
    const headRest = head.quaternion.clone();
    // GLTFLoader sanitizes Blender node names for animation bindings (EyeAim.L → EyeAimL).
    const eyes = ['EyeAimL', 'EyeAimR']
      .map(name => model.getObjectByName(name))
      .filter(Boolean)
      .map(node => ({ node, rest: node.position.clone() }));
    const yawPitch = new Euler(0, 0, 0, 'YXZ');
    const parentRotation = new Quaternion();
    const parentInverse = new Quaternion();
    const turn = new Quaternion();
    const eyeOffset = new Vector3();
    const headPosition = new Vector3();
    const lookAt = new Vector3();
    const wideTarget = new Vector3();
    const stepAccents = new Set();
    model.traverse(node => {
      if (node.material?.name === 'StepAccent') stepAccents.add(node.material);
    });
    function recolor() {
      const color = getComputedStyle(canvas).getPropertyValue('--accent').trim();
      if (color) for (const surface of stepAccents) {
        surface.color.setStyle(color);
        surface.emissive.copy(surface.color).multiplyScalar(.19);
      }
      requestFrame();
    }
    themes = new MutationObserver(recolor);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    recolor();

    function update(progress, gazeX = 0, gazeY = 0) {
      // Seeking the paused action gives the identical pose for forward and reverse scroll.
      action.time = progress * clip.duration;
      mixer.update(0);
      head.parent.getWorldQuaternion(parentRotation);
      parentInverse.copy(parentRotation).invert();
      yawPitch.set(gazeY * .085, gazeX * .16, 0);
      turn.setFromEuler(yawPitch);
      head.quaternion.copy(parentInverse).multiply(turn).multiply(parentRotation).multiply(headRest);
      for (const { node, rest } of eyes) {
        node.parent.getWorldQuaternion(parentInverse).invert();
        eyeOffset.set(gazeX * .0024, -gazeY * .0013, 0).applyQuaternion(parentInverse);
        node.position.copy(rest).add(eyeOffset);
      }

      // The close-up shares the portrait's center. Widening reveals the player's feet before the first landing.
      const open = smoothPhase(progress, .075, .32);
      const descent = smoothPhase(progress, .40, .96);
      wideTarget.set(0, lerp(1.12, .87, descent), lerp(-.12, .32, descent));
      head.getWorldPosition(headPosition);
      headPosition.y += .19;
      lookAt.copy(headPosition).lerp(wideTarget, open);
      const azimuth = lerp(-.115, -.43, open);
      const elevation = lerp(.025, .21, open);
      camera.position.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation))
        .multiplyScalar(5).add(lookAt);
      camera.lookAt(lookAt);
      const halfHeight = lerp(.39, lerp(1.39, 1.26, descent), open);
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 800 / Math.max(width, height));
      const pixelsWide = Math.round(width * ratio);
      const pixelsHigh = Math.round(height * ratio);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) renderer.setSize(pixelsWide, pixelsHigh, false);
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.right = halfHeight * width / height;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    update(0);
    return { update, destroy, duration: clip.duration };
  } catch (error) {
    destroy();
    throw error;
  }
}
