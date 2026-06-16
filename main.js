
  // ── Mouse Trail ──
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:9999;width:100%;height:100%;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const particles = [];
  let mouseX = 0, mouseY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    for (let i = 0; i < 3; i++) {
      particles.push({
        x: mouseX + (Math.random() - 0.5) * 6,
        y: mouseY + (Math.random() - 0.5) * 6,
        size: Math.random() * 4 + 1.5,
        life: 1,
        decay: 0.025 + Math.random() * 0.02,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2 - 0.3,
        hue: 20 + Math.random() * 15
      });
    }
  });

  function animTrail() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= p.decay;
      p.x += p.vx;
      p.y += p.vy;
      p.size *= 0.97;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 90%, 55%, ${p.life * 0.7})`;
      ctx.fill();
    }
    requestAnimationFrame(animTrail);
  }
  animTrail();

  // ── Language Toggle ──
  function setLang(lang) {
    if (lang === 'en') {
      document.body.classList.add('en');
      document.getElementById('btn-en').classList.add('active');
      document.getElementById('btn-fa').classList.remove('active');
      document.documentElement.setAttribute('lang', 'en');
      document.documentElement.setAttribute('dir', 'ltr');
    } else {
      document.body.classList.remove('en');
      document.getElementById('btn-fa').classList.add('active');
      document.getElementById('btn-en').classList.remove('active');
      document.documentElement.setAttribute('lang', 'fa');
      document.documentElement.setAttribute('dir', 'rtl');
    }
  }

  // ── Timeline animated fill on scroll ──
  const dotGlowTimeouts = new Map();

function updateTimelineFill() {
    const container = document.getElementById('timeline-container');
    const fill = document.getElementById('timeline-fill');
    if (!container || !fill) return;

    const containerTop = container.getBoundingClientRect().top + window.scrollY;
    const containerHeight = container.offsetHeight;
    const scrolled = window.scrollY + window.innerHeight * 0.62;
    const raw = (scrolled - containerTop) / containerHeight;
    const progress = Math.min(Math.max(raw, 0), 1);

    const dots = container.querySelectorAll('.timeline-dot');
    let lastDotPos = 0.88;
    if (dots.length > 0) {
      const lastDot = dots[dots.length - 1];
      const dr = lastDot.getBoundingClientRect();
      lastDotPos = (dr.top + window.scrollY + dr.height / 2 - containerTop) / containerHeight;
    }
    const fadeStart = lastDotPos + 0.5;

    if (progress > fadeStart) {
      const fade = 1 - (progress - fadeStart) / (1.0 - fadeStart);
      fill.style.opacity = Math.max(fade, 0);
    } else {
      fill.style.opacity = 1;
    }
    fill.style.height = (progress * 100) + '%';

    const allDots = container.querySelectorAll('.timeline-dot');
    allDots.forEach((dot, i) => {
      const dr = dot.getBoundingClientRect();
      const dotPos = (dr.top + window.scrollY + dr.height / 2 - containerTop) / containerHeight;
      const reached = progress >= dotPos - 0.01;

      if (reached && !dot.dataset.lit) {
        dot.dataset.lit = '1';
        const delay = i * 40;
        const t = setTimeout(() => {
          dot.style.borderColor = 'var(--orange)';
          dot.style.boxShadow = '0 0 14px rgba(232,98,26,0.55), 0 0 28px rgba(232,98,26,0.2)';
          if (!dot.classList.contains('active')) {
            dot.style.background = 'rgba(232,98,26,0.18)';
          }
        }, delay);
        dotGlowTimeouts.set(i, t);
      } else if (!reached && dot.dataset.lit) {
        delete dot.dataset.lit;
        clearTimeout(dotGlowTimeouts.get(i));
        dot.style.borderColor = 'rgba(232,98,26,0.25)';
        dot.style.boxShadow = 'none';
        if (!dot.classList.contains('active')) {
          dot.style.background = 'var(--black-3)';
        }
      }
    });
  }
  window.addEventListener('scroll', updateTimelineFill, { passive: true });
  setTimeout(updateTimelineFill, 100);

  // ── Header scroll effect ──
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  });

  // ── Ghost reveal on scroll ──
  const fadeEls = document.querySelectorAll('.fade-up');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const delay = parseFloat(e.target.style.transitionDelay) || 0;
        setTimeout(() => {
          e.target.classList.add('visible');
        }, delay * 1000);
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  fadeEls.forEach(el => {
    // Also add to timeline cards and skill cards that don't have fade-up
    revealObserver.observe(el);
  });

  // Ghost reveal for timeline items (cards + dots)
const tlItems = document.querySelectorAll('.timeline-item');
  tlItems.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 0.9s ease ' + (i * 0.05) + 's, transform 0.9s ease ' + (i * 0.05) + 's';
  });

  const tlObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
        tlObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  tlItems.forEach(el => tlObserver.observe(el));

  // Ghost reveal for skill cards
  const skillCards = document.querySelectorAll('.skill-card');
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const delay = parseFloat(e.target.style.transitionDelay) || 0;
        e.target.style.opacity = '0';
        e.target.style.filter = 'blur(4px)';
        e.target.style.transform = 'translateY(20px)';
        setTimeout(() => {
          e.target.style.transition = 'opacity 0.7s ease, filter 0.7s ease, transform 0.7s ease';
          e.target.style.opacity = '1';
          e.target.style.filter = 'blur(0)';
          e.target.style.transform = 'translateY(0)';
        }, delay * 1000 + 50);
        skillObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  skillCards.forEach(el => {
    el.style.opacity = '0';
    skillObserver.observe(el);
  });

