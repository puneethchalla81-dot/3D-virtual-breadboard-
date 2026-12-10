/* Full-page circuit-board background: the photo, with light pulses travelling along its blue traces.
   assets/circuit-flow.png stores how far along its trace each blue pixel is (R,G = phase as cos/sin, B = trace mask).
   Every left click sends a visual shock wave across the lines. Pure decoration: never touches the circuit. */
import * as THREE from 'three';

const SPEED = .55;   // pulses per second passing any point (bigger = faster)

export function createPageBackground() {
  const cvs = document.createElement('canvas');
  cvs.id = 'pagebg';
  cvs.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;display:block;background:#02060a';
  document.body.prepend(cvs);

  const R = new THREE.WebGLRenderer({ canvas: cvs, antialias: false, powerPreference: 'low-power' });
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const load = url => { const t = new THREE.TextureLoader().load(url); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; };

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: load('assets/circuit-bg.jpg') }, uFlow: { value: load('assets/circuit-flow.png') },
      uTime: { value: 0 }, uSpeed: { value: SPEED }, uRes: { value: new THREE.Vector2(1, 1) },
      uShock: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, -99)) },
    },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap, uFlow; uniform float uTime, uSpeed; uniform vec2 uRes; uniform vec3 uShock[6];
      varying vec2 vUv;
      void main(){
        // fill the window like CSS background-size: cover
        float img = 2576./1444., win = uRes.x / uRes.y;
        vec2 uv = (vUv - .5) * vec2(min(win/img, 1.), min(img/win, 1.)) + .5;

        vec3 col = texture2D(uMap, uv).rgb;
        vec3 f = texture2D(uFlow, uv).rgb;
        float phase = atan(f.g - .5, f.r - .5) / 6.2831853;
        float head = fract(phase - uTime * uSpeed);        // comet: bright front, fading tail
        float soft = 1. - smoothstep(.9, 1., head);     // rounds off the front
        float pulse = pow(head, 5.) * soft;
        col *= 1. - f.b * .25;                              // dim the idle trace so the pulse reads
        col += f.b * pulse * vec3(.25, .85, 1.35);
        col += f.b * pow(head, 18.) * soft * .6;            // white-hot tip

        float ring = 0.;
        for (int i = 0; i < 6; i++) {
          float age = uTime - uShock[i].z;
          if (age > 0. && age < 4.) {
            float d = length((vUv - uShock[i].xy) * vec2(win, 1.)) - age * .6;
            ring += exp(-d*d / .0025) * exp(-age);
          }
        }
        col += ring * (f.b * 1.2 + .06) * vec3(.45, .8, 1.);
        gl_FragColor = vec4(col * .92, 1.);
      }`,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  function resize() {
    R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    R.setSize(innerWidth, innerHeight, false);
    mat.uniforms.uRes.value.set(innerWidth, innerHeight);
  }
  addEventListener('resize', resize); resize();

  /* ---- shock waves ---- */
  const slots = mat.uniforms.uShock.value; let slot = 0;
  const now = () => performance.now() / 1000;
  function shockAt(cx, cy) {
    slots[slot].set(cx / innerWidth, 1 - cy / innerHeight, now()); slot = (slot + 1) % slots.length;
  }

  /* ---- controls + triggers ---- */
  const bar = document.createElement('div');
  bar.id = 'bgbar'; bar.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:30;display:flex;gap:8px';
  const mk = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.type = 'button';
    b.style.cssText = 'font:600 13px system-ui,sans-serif;color:#eafff6;background:rgba(4,14,18,.78);border:1px solid rgba(255,255,255,.22);border-radius:99px;padding:8px 14px;cursor:pointer;backdrop-filter:blur(8px)';
    b.onclick = fn; bar.appendChild(b); return b; };
  mk('💥 Shock wave', () => { shockAt(innerWidth * (.25 + Math.random() * .5), innerHeight * (.3 + Math.random() * .4)); });
  document.body.appendChild(bar);

  let lastClick = 0;
  addEventListener('pointerdown', e => {                                         // any left mouse click, anywhere
    if (e.button !== 0 || e.target.closest('#bgbar')) return;
    const t = now(); if (t - lastClick < .12) return; lastClick = t;
    shockAt(e.clientX, e.clientY);                                               // shock wave
  });

  return { update(t) { mat.uniforms.uTime.value = t; R.render(scene, cam); } };
}
