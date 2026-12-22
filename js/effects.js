/* ==========================================================================
   WEBS NOVA LABS — V2 Interactive 3D & Motion Engine
   - Lazy-loads Three.js for the Hero 3D Universe (graceful CSS fallback)
   - Lightweight 2D constellation canvas for Capabilities & Ecosystem
   - 3D perspective card tilt + cursor spotlight
   - Scroll-triggered Process timeline progress
   - Strictly pauses offscreen & respects prefers-reduced-motion
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Animated Process Timeline Progress
     ------------------------------------------------------------------------ */
  const timelineWrap = document.querySelector('.process-timeline-wrap');
  if (timelineWrap) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      timelineWrap.classList.add('in-view');
    } else {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              timelineWrap.classList.add('in-view');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      obs.observe(timelineWrap);
    }
  }

  if (prefersReduced) return;

  /* ------------------------------------------------------------------------
     2. 3D Perspective Tilt + Cursor Spotlight (Desktop Pointer Only)
     ------------------------------------------------------------------------ */
  if (isFinePointer) {
    const tiltCards = document.querySelectorAll('.service-card, .portfolio-card, .bento-card');
    tiltCards.forEach((card) => {
      let rafId = null;
      let rx = 0;
      let ry = 0;
      let mx = 50;
      let my = 50;

      const apply = () => {
        card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
        card.style.setProperty('--my', `${my.toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-5px)`;
        rafId = null;
      };

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        mx = px * 100;
        my = py * 100;
        const maxTilt = card.classList.contains('bento-card') ? 3.2 : 5.2;
        ry = (px - 0.5) * maxTilt * 2;
        rx = (0.5 - py) * maxTilt * 2;
        if (!rafId) rafId = requestAnimationFrame(apply);
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Lightweight Connected-Node Network Canvas (Capabilities & Ecosystem)
     ------------------------------------------------------------------------ */
  function initNetworkCanvas(canvas, nodeCount, maxDist) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let running = false;
    let rafId = null;
    const pointer = { x: -9999, y: -9999 };
    const section = canvas.parentElement;

    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00032,
      vy: (Math.random() - 0.5) * 0.00032,
      r: 1.4 + (i % 3) * 0.7,
      c: i % 3 === 0 ? '84,217,255' : i % 3 === 1 ? '139,92,246' : '53,109,255'
    }));

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > 1) a.vx *= -1;
        if (a.y < 0 || a.y > 1) a.vy *= -1;

        const ax = a.x * width;
        const ay = a.y * height;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.x * width;
          const by = b.y * height;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.18;
            ctx.strokeStyle = `rgba(84,217,255,${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        const pDist = Math.hypot(ax - pointer.x, ay - pointer.y);
        if (pDist < maxDist * 1.15) {
          const alpha = (1 - pDist / (maxDist * 1.15)) * 0.32;
          ctx.strokeStyle = `rgba(139,92,246,${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(${a.c},0.72)`;
        ctx.beginPath();
        ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (isFinePointer) {
      section.addEventListener('pointermove', (e) => {
        const rect = section.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
      }, { passive: true });
      section.addEventListener('pointerleave', () => {
        pointer.x = -9999;
        pointer.y = -9999;
      });
    }

    const start = () => {
      if (running || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    };

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => entries.forEach((en) => (en.isIntersecting ? start() : stop())),
        { threshold: 0.05 }
      );
      obs.observe(section);
    } else {
      start();
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }

  document.querySelectorAll('.section-net-canvas').forEach((canvas) => {
    const isSmall = window.innerWidth < 640;
    const count = Number(canvas.getAttribute('data-nodes')) || 28;
    initNetworkCanvas(canvas, isSmall ? Math.round(count * 0.55) : count, 145);
  });

  /* ------------------------------------------------------------------------
     4. Lazy-Loaded Three.js 3D Hero Universe (Graceful CSS Fallback)
     ------------------------------------------------------------------------ */
  const hero = document.querySelector('.hero');
  const heroCanvas = document.getElementById('heroUniverseCanvas');
  if (!hero || !heroCanvas) return;

  const canUseWebGL = () => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      return false;
    }
  };

  if (!canUseWebGL()) return;

  const loadThree = () =>
    new Promise((resolve, reject) => {
      if (window.THREE) return resolve(window.THREE);
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('THREE unavailable')));
      s.onerror = reject;
      document.head.appendChild(s);
    });

  const bootHeroUniverse = (THREE) => {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: heroCanvas,
        alpha: true,
        antialias: window.innerWidth > 640,
        powerPreference: 'high-performance'
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 0, 8.2);

    const group = new THREE.Group();
    const offsetX = () => (window.innerWidth > 960 ? 2.15 : 0);
    group.position.set(offsetX(), 0, 0);
    scene.add(group);

    // Central floating geometric icosahedron wireframe shell
    const shellGeo = new THREE.IcosahedronGeometry(1.72, 1);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0x54d9ff,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    group.add(shell);

    // Inner violet faceted octahedron core
    const coreGeo = new THREE.OctahedronGeometry(0.95, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x10182a,
      emissive: 0x8b5cf6,
      emissiveIntensity: 0.36,
      metalness: 0.8,
      roughness: 0.22,
      transparent: true,
      opacity: 0.72
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Lighting
    scene.add(new THREE.AmbientLight(0x88b4ff, 0.55));
    const keyLight = new THREE.PointLight(0x54d9ff, 3.2, 22);
    keyLight.position.set(4, 3, 5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x8b5cf6, 2.8, 22);
    rimLight.position.set(-4, -3, 4);
    scene.add(rimLight);

    // Orbital energy rings (cyan, violet, blue)
    const makeRing = (radius, tube, color, opacity, rx, ry) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(radius, tube, 12, 96),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity })
      );
      mesh.rotation.x = rx;
      mesh.rotation.y = ry;

      // Glowing orbiting node dot
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 12),
        new THREE.MeshBasicMaterial({ color })
      );
      node.position.set(radius, 0, 0);
      mesh.add(node);
      group.add(mesh);
      return mesh;
    };

    const ring1 = makeRing(2.45, 0.018, 0x54d9ff, 0.78, 1.18, 0.28);
    const ring2 = makeRing(2.92, 0.015, 0x8b5cf6, 0.68, 1.05, -0.45);
    const ring3 = makeRing(3.36, 0.012, 0x356dff, 0.44, 0.42, 0.16);

    // Subtle particle constellation field
    const isMobile = window.innerWidth < 640;
    const pCount = isMobile ? 65 : 150;
    const positions = new Float32Array(pCount * 3);
    const colors = new Float32Array(pCount * 3);
    const cCyan = new THREE.Color(0x54d9ff);
    const cViolet = new THREE.Color(0x8b5cf6);
    const cBlue = new THREE.Color(0x356dff);

    for (let i = 0; i < pCount; i++) {
      const r = 3.2 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.75;
      positions[i * 3 + 2] = r * Math.cos(phi) * 0.65;
      const pick = i % 3 === 0 ? cCyan : i % 3 === 1 ? cViolet : cBlue;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: isMobile ? 0.065 : 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      group.position.x = offsetX();
      const s = window.innerWidth < 640 ? 0.68 : window.innerWidth < 960 ? 0.84 : 1;
      group.scale.set(s, s, s);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let mx = 0;
    let my = 0;
    if (isFinePointer) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        mx = ((e.clientX - rect.left) / rect.width - 0.5) * 0.9;
        my = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
      }, { passive: true });
    }

    let running = true;
    let rafId = null;
    let t = 0;

    const tick = () => {
      if (!running) return;
      t += 0.008;
      shell.rotation.y += 0.0022;
      shell.rotation.x += 0.0011;
      core.rotation.y -= 0.004;
      core.rotation.z += 0.0025;
      ring1.rotation.z += 0.0055;
      ring2.rotation.z -= 0.004;
      ring3.rotation.z += 0.0028;
      particles.rotation.y += 0.0007;

      group.rotation.y += (mx * 0.45 - group.rotation.y) * 0.04;
      group.rotation.x += (my * 0.35 - group.rotation.x) * 0.04;
      group.position.y = Math.sin(t) * 0.14;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || document.hidden) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    };

    hero.classList.add('has-webgl');
    heroCanvas.classList.add('is-ready');
    tick();

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => entries.forEach((en) => (en.isIntersecting ? start() : stop())),
        { threshold: 0.02 }
      );
      obs.observe(hero);
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  };

  // Defer loading slightly so first paint & headline are never blocked
  const triggerLoad = () => {
    loadThree().then(bootHeroUniverse).catch(() => {
      /* Graceful fallback: CSS 3D orbital rings remain active */
    });
  };
  if ('requestIdleCallback' in window) {
    requestIdleCallback(triggerLoad, { timeout: 1200 });
  } else {
    setTimeout(triggerLoad, 180);
  }
})();
