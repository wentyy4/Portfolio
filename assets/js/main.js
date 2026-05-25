/* Artem Web Studio — Portfolio interactions */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header on scroll */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (window.scrollY > 24) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Custom cursor */
  const cursor = document.getElementById('cursor');
  const dot = cursor.querySelector('.cursor__dot');
  const ring = cursor.querySelector('.cursor__ring');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (isFine && !prefersReduced) {
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });
    const animateRing = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    };
    animateRing();

    document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
    document.addEventListener('mouseenter', () => cursor.classList.remove('is-hidden'));
    document.addEventListener('scroll', () => cursor.classList.remove('is-hover'), { passive: true });

    const hoverables = 'a, button, [data-magnetic], .proj, .bento__card, .channel, .chip';
    document.querySelectorAll(hoverables).forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
  } else {
    cursor.style.display = 'none';
  }

  /* Magnetic buttons */
  if (isFine && !prefersReduced) {
    document.querySelectorAll('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        const strength = el.classList.contains('round-btn') ? 0.35
          : el.classList.contains('proj__mockup') ? 0.04
          : 0.14;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* Hero parallax */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  let pmx = 0, pmy = 0;
  if (isFine && !prefersReduced) {
    document.addEventListener('mousemove', (e) => {
      pmx = (e.clientX / window.innerWidth - 0.5) * 2;
      pmy = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    const animateParallax = () => {
      parallaxEls.forEach(el => {
        const strength = parseFloat(el.dataset.parallax) || 0.05;
        const tx = pmx * strength * 60;
        const ty = pmy * strength * 60;
        el.style.translate = `${tx}px ${ty}px`;
      });
      requestAnimationFrame(animateParallax);
    };
    animateParallax();
  }

  /* Scroll reveal */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.step, .reveal-on-scroll').forEach(el => io.observe(el));

  /* Folio rotate */
  const folioWords = document.querySelectorAll('.folio-rotate');
  if (folioWords.length) {
    let idx = 0;
    setInterval(() => {
      folioWords.forEach(w => w.style.opacity = '0.35');
      idx = (idx + 1) % folioWords.length;
      folioWords[idx].style.opacity = '1';
    }, 2200);
  }


  /* Smooth scroll for anchors */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          const offset = 80;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });
})();
