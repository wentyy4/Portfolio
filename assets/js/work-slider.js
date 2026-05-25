/* Artem Web Studio - Selected Work rail */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cursor = document.getElementById('cursor');

  /* Work rail */
  const rail = document.getElementById('workRail');
  const railWrap = rail?.parentElement;
  const prevBtn = document.getElementById('workPrev');
  const nextBtn = document.getElementById('workNext');
  const progress = document.getElementById('workProgress');
  const counter = document.getElementById('workCounter');

  if (rail && railWrap) {
    const projs = Array.from(rail.querySelectorAll('.proj:not(.proj--end)'));
    const slides = projs;
    const total = projs.length;
    let targetSlide = null;
    let targetResetTimer = null;

    const getInset = () => parseFloat(window.getComputedStyle(rail).paddingInlineStart) || 0;
    const getActiveSlide = (list = slides) => {
      const inset = getInset();
      const wrapRect = railWrap.getBoundingClientRect();
      const visibleLeft = wrapRect.left + inset;
      const visibleRight = wrapRect.right - inset;
      let closest = list[0];
      let bestVisible = -1;
      let bestDist = Infinity;
      list.forEach(slide => {
        const rect = slide.getBoundingClientRect();
        const visible = Math.max(0, Math.min(rect.right, visibleRight) - Math.max(rect.left, visibleLeft));
        const dist = Math.abs(rect.left - visibleLeft);
        if (visible > bestVisible || (visible === bestVisible && dist < bestDist)) {
          bestVisible = visible;
          bestDist = dist;
          closest = slide;
        }
      });
      return closest;
    };
    const getSlideLeft = slide => slide.offsetLeft - slides[0].offsetLeft;
    const navigate = direction => {
      const current = targetSlide || getActiveSlide();
      const index = slides.indexOf(current);
      const nextIndex = Math.max(0, Math.min(slides.length - 1, index + direction));
      targetSlide = slides[nextIndex];
      railWrap.scrollTo({
        left: getSlideLeft(targetSlide),
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
      window.clearTimeout(targetResetTimer);
      targetResetTimer = window.setTimeout(() => { targetSlide = null; }, 500);
    };
    const cancelTarget = () => {
      targetSlide = null;
      window.clearTimeout(targetResetTimer);
    };

    const updateProgress = () => {
      const active = Math.max(0, projs.indexOf(getActiveSlide(projs)));
      if (progress) progress.style.width = `${((active + 1) / total) * 100}%`;
      if (counter) counter.textContent = `${String(active + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    };

    prevBtn?.addEventListener('click', () => navigate(-1));
    nextBtn?.addEventListener('click', () => navigate(1));

    railWrap.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();

    let dragPointer = null, startX = 0, startY = 0, startScroll = 0, didDrag = false, suppressClick = false;
    const dragThreshold = 5;

    railWrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      cancelTarget();
      dragPointer = e.pointerId;
      didDrag = false;
      suppressClick = false;
      startX = e.clientX;
      startY = e.clientY;
      startScroll = railWrap.scrollLeft;
    });

    railWrap.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dragPointer) return;
      const distanceX = e.clientX - startX;
      const distanceY = e.clientY - startY;
      if (!didDrag && Math.max(Math.abs(distanceX), Math.abs(distanceY)) < dragThreshold) return;
      if (!didDrag) {
        if (Math.abs(distanceY) > Math.abs(distanceX)) {
          dragPointer = null;
          return;
        }
        didDrag = true;
        railWrap.setPointerCapture(e.pointerId);
        railWrap.classList.add('is-dragging');
        cursor?.classList.remove('is-hover');
      }
      e.preventDefault();
      railWrap.scrollLeft = startScroll - distanceX;
    });

    const endDrag = (e) => {
      if (e.pointerId !== dragPointer) return;
      dragPointer = null;
      railWrap.classList.remove('is-dragging');
      cursor?.classList.remove('is-hover');
      if (!didDrag) return;
      suppressClick = true;
      const closest = getActiveSlide();
      railWrap.scrollTo({
        left: getSlideLeft(closest),
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
      window.setTimeout(() => {
        suppressClick = false;
        didDrag = false;
      }, 0);
    };
    railWrap.addEventListener('pointerup', endDrag);
    railWrap.addEventListener('pointercancel', endDrag);
    railWrap.addEventListener('dragstart', e => e.preventDefault());
    railWrap.addEventListener('click', (e) => {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
      suppressClick = false;
      didDrag = false;
    }, true);

    railWrap.addEventListener('wheel', () => {
      cancelTarget();
    }, { passive: true });
  }

})();
