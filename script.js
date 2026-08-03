const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isCoarsePointer = window.matchMedia(
  "(hover: none), (pointer: coarse)",
).matches;
const enableFancyMotion = !prefersReducedMotion && !isCoarsePointer;

// ================= YEAR =================
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ================= KINETIC HERO HEADLINE =================
const kinetic = document.querySelector(".hero__kinetic");
if (kinetic) {
  const text = kinetic.dataset.text || kinetic.textContent;
  kinetic.setAttribute("aria-label", text);
  kinetic.innerHTML = text
    .split("")
    .map((char, i) => {
      const safe = char === " " ? "&nbsp;" : char;
      return `<span class="letter" style="animation-delay:${0.35 + i * 0.045}s">${safe}</span>`;
    })
    .join("");
}

// ================= HERO ROLE TYPING EFFECT =================
const roleEl = document.getElementById("hero-role");
const roles = [
  "AI-powered applications",
  "full-stack web solutions",
  "machine learning projects",
  "intelligent user experiences",
];

if (roleEl) {
  if (prefersReducedMotion) {
    roleEl.textContent = roles[0];
  } else {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = false;

    const tick = () => {
      const current = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        if (charIndex > current.length) {
          deleting = true;
          setTimeout(tick, 1500);
          return;
        }
      } else {
        charIndex--;
        if (charIndex < 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          charIndex = 0;
        }
      }
      roleEl.textContent = current.slice(0, charIndex);
      setTimeout(tick, deleting ? 32 : 60);
    };
    setTimeout(tick, 1800);
  }
}

// ================= NAV TOGGLE =================
const navToggle = document.querySelector(".nav__toggle");
const navMenu = document.querySelector(".nav__menu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("nav__menu--open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navMenu.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("nav__menu--open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// ================= ACTIVE NAV / DOT NAV / SCROLL PROGRESS =================
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav__link");
const dotLinks = document.querySelectorAll(".dot-nav__item");
const progressBar = document.getElementById("scroll-progress-bar");

const onScroll = () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar)
    progressBar.style.width = `${docHeight > 0 ? (scrollTop / docHeight) * 100 : 0}%`;

  let currentId = sections[0]?.id;
  const scrollPos = scrollTop + 140;
  sections.forEach((section) => {
    if (section.offsetTop <= scrollPos) currentId = section.id;
  });

  navLinks.forEach((link) => {
    const isMatch = link.getAttribute("href") === `#${currentId}`;
    link.classList.toggle(
      "nav__link--active",
      isMatch && !link.classList.contains("nav__link--cta"),
    );
  });
  dotLinks.forEach((dot) => {
    dot.classList.toggle(
      "dot-nav__item--active",
      dot.getAttribute("href") === `#${currentId}`,
    );
  });

  // timeline fill progress
  document.querySelectorAll(".timeline").forEach((tl) => {
    const track = tl.querySelector(".timeline__progress");
    if (!track) return;
    const rect = tl.getBoundingClientRect();
    const viewportCenter = window.innerHeight * 0.75;
    const total = rect.height;
    const covered = Math.min(Math.max(viewportCenter - rect.top, 0), total);
    track.style.height = `${total > 0 ? (covered / total) * 100 : 0}%`;
  });
};

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ================= SCROLL REVEAL =================
const revealEls = document.querySelectorAll(".reveal");
if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("reveal--visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal--visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

// ================= CERTIFICATE CARDS — per-card loading bar =================
const certCards = document.querySelectorAll(".cert-card__inner");
if (certCards.length) {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    certCards.forEach((el) => el.classList.add("cert-card__inner--visible"));
  } else {
    const certObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("cert-card__inner--visible");
            certObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -60px 0px" },
    );
    certCards.forEach((el, i) => {
      el.style.transitionDelay = `${i * 0.1}s`; // slight stagger between cards
      certObserver.observe(el);
    });
  }
}
// ================= ANIMATED COUNTERS =================
const counters = document.querySelectorAll("[data-count]");
if (counters.length && "IntersectionObserver" in window) {
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const isDecimal = el.dataset.decimal !== undefined;
        const duration = prefersReducedMotion ? 0 : 1200;
        const start = performance.now();

        const step = (now) => {
          const progress =
            duration === 0 ? 1 : Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = target * eased;
          el.textContent = isDecimal ? value.toFixed(1) : Math.round(value);
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        countObserver.unobserve(el);
      });
    },
    { threshold: 0.4 },
  );
  counters.forEach((el) => countObserver.observe(el));
}

// ================= CUSTOM CURSOR =================
if (enableFancyMotion) {
  document.body.classList.add("cursor-ready");
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (dot) {
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    }
  });

  const animateRing = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    if (ring) {
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
    }
    requestAnimationFrame(animateRing);
  };
  animateRing();

  document
    .querySelectorAll("a, button, .tilt, input, textarea")
    .forEach((el) => {
      el.addEventListener("mouseenter", () => ring?.classList.add("is-active"));
      el.addEventListener("mouseleave", () =>
        ring?.classList.remove("is-active"),
      );
    });
}

// ================= 3D TILT =================
if (enableFancyMotion) {
  document.querySelectorAll(".tilt").forEach((el) => {
    const maxTilt = 10;
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateZ(6px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";
    });
  });

  // orbit badges + profile card subtle parallax based on cursor within hero
  const heroVisual = document.querySelector(".hero__visual");
  if (heroVisual) {
    const depthEls = heroVisual.querySelectorAll("[data-depth]");
    heroVisual.addEventListener("mousemove", (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      depthEls.forEach((el) => {
        const depth = parseFloat(el.dataset.depth) || 0.3;
        const moveX = px * 24 * depth;
        const moveY = py * 24 * depth;
        el.style.transform = el.classList.contains("profile-card")
          ? `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translate(${moveX}px, ${moveY}px)`
          : `translate(${moveX}px, ${moveY}px)`;
      });
    });
    heroVisual.addEventListener("mouseleave", () => {
      depthEls.forEach((el) => {
        el.style.transform = "";
      });
    });
  }
}

// ================= SPOTLIGHT (project cards) =================
if (enableFancyMotion) {
  document.querySelectorAll(".spotlight").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--y", `${e.clientY - rect.top}px`);
    });
  });
}

// ================= MAGNETIC BUTTONS =================
if (enableFancyMotion) {
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.28}px, ${y * 0.4}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0, 0)";
    });
  });
}

// ================= CONTACT FORM (demo only) =================
const contactForm = document.querySelector(".contact__form");
const toast = document.querySelector(".toast");
let toastTimeout;

if (contactForm && toast) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const requiredFields = contactForm.querySelectorAll("[required]");
    let valid = true;
    requiredFields.forEach((field) => {
      const isValid = field.checkValidity();
      field.setAttribute("aria-invalid", String(!isValid));
      if (!isValid) valid = false;
    });
    if (!valid) return;

    toast.classList.add("toast--visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(
      () => toast.classList.remove("toast--visible"),
      3200,
    );
    contactForm.reset();
  });
}

// ================= THREE.JS HERO SCENE =================
(function initHeroScene() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const heroSection = document.querySelector(".hero");
  let width = heroSection.clientWidth;
  let height = heroSection.clientHeight;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.z = 9;

  // Wireframe icosahedron
  const geometry = new THREE.IcosahedronGeometry(2.6, 1);
  const material = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    wireframe: true,
    transparent: true,
    opacity: 0.5,
  });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const geometry2 = new THREE.IcosahedronGeometry(1.1, 0);
  const material2 = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.4,
  });
  const mesh2 = new THREE.Mesh(geometry2, material2);
  scene.add(mesh2);

  // Layout (position/scale/camera distance) changes with viewport width so
  // both shapes stay inside the camera's frustum instead of being pushed
  // out of frame on narrow screens. A perspective camera's *horizontal*
  // field of view shrinks as aspect ratio shrinks, which is why the big
  // ball got clipped and the small one vanished on mobile before.
  const applyLayout = () => {
    width = heroSection.clientWidth;
    height = heroSection.clientHeight;

    if (width <= 520) {
      camera.position.z = 11;
      mesh.position.set(1.5, 0.5, 0);
      mesh2.position.set(-1.6, -1.0, -1);
      mesh.scale.setScalar(0.8);
      mesh2.scale.setScalar(0.85);
    } else if (width <= 980) {
      camera.position.z = 9.5;
      mesh.position.set(2.1, 0.45, 0);
      mesh2.position.set(-2.5, -1.1, -1);
      mesh.scale.setScalar(0.9);
      mesh2.scale.setScalar(1);
    } else {
      camera.position.z = 9;
      mesh.position.set(2.6, 0.4, 0);
      mesh2.position.set(-3.4, -1.2, -1);
      mesh.scale.setScalar(1);
      mesh2.scale.setScalar(1);
    }

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };
  applyLayout();

  // Particle field
  const particleCount = 220;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.035,
    transparent: true,
    opacity: 0.5,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let targetX = 0,
    targetY = 0;
  if (enableFancyMotion) {
    window.addEventListener("mousemove", (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
  }

  const clock = new THREE.Clock();
  const animate = () => {
    const elapsed = clock.getElapsedTime();
    mesh.rotation.x = elapsed * 0.08;
    mesh.rotation.y = elapsed * 0.12;
    mesh2.rotation.x = -elapsed * 0.1;
    mesh2.rotation.y = elapsed * 0.09;
    particles.rotation.y = elapsed * 0.02;

    camera.position.x += (targetX * 0.6 - camera.position.x) * 0.03;
    camera.position.y += (-targetY * 0.4 - camera.position.y) * 0.03;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };

  if (!prefersReducedMotion) {
    animate();
  } else {
    renderer.render(scene, camera);
  }

  window.addEventListener("resize", applyLayout);
})();

const traceObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("in-view", entry.isIntersecting);
    });
  },
  { threshold: 0.3 },
);

document
  .querySelectorAll(".trace-card")
  .forEach((card) => traceObserver.observe(card));
