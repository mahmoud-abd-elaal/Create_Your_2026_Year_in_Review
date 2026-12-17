(() => {
  const stage = document.getElementById('stage');
  const storyFrame = document.getElementById('storyFrame');
  const slidesViewport = document.getElementById('slidesViewport');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const progressSegs = Array.from(document.querySelectorAll('.progress-seg'));
  const slideCounter = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const copySummaryBtn = document.getElementById('copySummaryBtn');
  const copyBtnLabel = document.getElementById('copyBtnLabel');
  const replayBtn = document.getElementById('replayBtn');
  const wrappedCard = document.getElementById('wrappedCard');
  const toast = document.getElementById('toast');

  const totalSlides = slides.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHoverTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let currentIndex = 0;
  let toastTimer = null;
  let copyLabelTimer = null;
  let activeRafIds = [];
  let touchStartX = 0;
  let touchStartY = 0;
  let lastSwipeAt = 0;

  function cancelActiveAnimations() {
    activeRafIds.forEach((id) => cancelAnimationFrame(id));
    activeRafIds = [];
  }

  function animateValue(el, target, suffix, duration) {
    if (reducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        const rafId = requestAnimationFrame(step);
        activeRafIds.push(rafId);
      }
    };
    const rafId = requestAnimationFrame(step);
    activeRafIds.push(rafId);
  }

  function triggerNumbersSlide(slide) {
    const counters = slide.querySelectorAll('.count-up');
    counters.forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || '';
      el.textContent = `0${suffix}`;
      animateValue(el, target, suffix, 900);
    });
  }

  function resetArchetypeSlide(slide) {
    const bars = slide.querySelectorAll('.trait-bar-fill');
    bars.forEach((bar) => {
      bar.style.width = '0%';
    });
  }

  function triggerArchetypeSlide(slide) {
    const bars = slide.querySelectorAll('.trait-bar-fill');
    const pcts = slide.querySelectorAll('.trait-pct');
    resetArchetypeSlide(slide);
    pcts.forEach((el) => {
      const target = Number(el.dataset.target || 0);
      el.textContent = '0%';
      animateValue(el, target, '%', 900);
    });
    if (reducedMotion) {
      bars.forEach((bar) => {
        bar.style.width = `${bar.dataset.width || 0}%`;
      });
      return;
    }
    const rafId = requestAnimationFrame(() => {
      const nestedId = requestAnimationFrame(() => {
        bars.forEach((bar) => {
          bar.style.width = `${bar.dataset.width || 0}%`;
        });
      });
      activeRafIds.push(nestedId);
    });
    activeRafIds.push(rafId);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, index));
    cancelActiveAnimations();
    currentIndex = clamped;

    const activeSlide = slides[currentIndex];
    const theme = activeSlide.dataset.theme || String(currentIndex + 1);
    storyFrame.dataset.theme = theme;
    stage.dataset.theme = theme;

    slides.forEach((slide, i) => {
      const isActive = i === currentIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.inert = !isActive;
      if (!isActive && i === 4) {
        resetArchetypeSlide(slide);
      }
    });

    progressSegs.forEach((seg, i) => {
      seg.classList.toggle('is-complete', i < currentIndex);
      seg.classList.toggle('is-current', i === currentIndex);
      seg.setAttribute('aria-selected', String(i === currentIndex));
    });

    slideCounter.textContent = `${currentIndex + 1} / ${totalSlides}`;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === totalSlides - 1;

    if (currentIndex === 1) {
      triggerNumbersSlide(activeSlide);
    } else if (currentIndex === 4) {
      triggerArchetypeSlide(activeSlide);
    }
  }

  function nextSlide() {
    if (currentIndex < totalSlides - 1) {
      goToSlide(currentIndex + 1);
    }
  }

  function prevSlide() {
    if (currentIndex > 0) {
      goToSlide(currentIndex - 1);
    }
  }

  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);

  progressSegs.forEach((seg) => {
    seg.addEventListener('click', () => {
      const targetIndex = Number(seg.dataset.index || 0);
      goToSlide(targetIndex);
    });
  });

  slidesViewport.addEventListener('click', (event) => {
    if (performance.now() - lastSwipeAt < 350) {
      return;
    }
    if (event.target.closest('a, button, [data-interactive], .wrapped-card')) {
      return;
    }
    const rect = storyFrame.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;
    if (currentIndex === 0) {
      nextSlide();
      return;
    }
    if (currentIndex === totalSlides - 1) {
      if (relativeX < 0.34) {
        prevSlide();
      }
      return;
    }
    if (relativeX < 0.34) {
      prevSlide();
    } else {
      nextSlide();
    }
  });

  slidesViewport.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) {
        return;
      }
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );

  slidesViewport.addEventListener(
    'touchend',
    (event) => {
      if (event.target.closest('a, button, [data-interactive]')) {
        return;
      }
      if (event.changedTouches.length !== 1) {
        return;
      }
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        lastSwipeAt = performance.now();
        if (dx < 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      }
    },
    { passive: true }
  );

  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextSlide();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prevSlide();
    } else if (event.key === 'Home') {
      event.preventDefault();
      goToSlide(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goToSlide(totalSlides - 1);
    }
  });

  if (wrappedCard && !reducedMotion && canHoverTilt) {
    wrappedCard.addEventListener('pointermove', (event) => {
      const rect = wrappedCard.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      wrappedCard.style.setProperty('--rx', `${(-ny * 10).toFixed(2)}deg`);
      wrappedCard.style.setProperty('--ry', `${(nx * 10).toFixed(2)}deg`);
      wrappedCard.style.setProperty('--gx', `${((nx + 0.5) * 100).toFixed(1)}%`);
      wrappedCard.style.setProperty('--gy', `${((ny + 0.5) * 100).toFixed(1)}%`);
    });

    wrappedCard.addEventListener('pointerleave', () => {
      wrappedCard.style.setProperty('--rx', '0deg');
      wrappedCard.style.setProperty('--ry', '0deg');
      wrappedCard.style.setProperty('--gx', '50%');
      wrappedCard.style.setProperty('--gy', '20%');
    });
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }

  copySummaryBtn.addEventListener('click', async () => {
    const summaryText = [
      'My 2026 Year in Review — The Precision Builder',
      '',
      '• Graduated with a B.Sc. in Computer Science & AI from Mansoura University & shipped a prescription-to-pharmacy delivery platform',
      '• Evaluated, transcribed & quality-checked 22+ Arabic dialects across 10+ global AI platforms',
      '• Completed 1 Year in Systems & Data Ops at Mostaqbal Misr',
      '• Launched the Dollar Jobs Community connecting MENA talent to remote global roles',
      '',
      `Explore my interactive 2026 Wrapped: ${window.location.href}`
    ].join('\n');

    try {
      await copyToClipboard(summaryText);
      copyBtnLabel.textContent = 'Copied to Clipboard!';
      showToast('LinkedIn summary copied');
      if (copyLabelTimer) {
        clearTimeout(copyLabelTimer);
      }
      copyLabelTimer = setTimeout(() => {
        copyBtnLabel.textContent = 'Copy LinkedIn Summary';
      }, 1800);
    } catch {
      showToast('Copy failed — please copy manually');
    }
  });

  replayBtn.addEventListener('click', () => {
    goToSlide(0);
    showToast('Replaying 2026 Wrapped');
  });

  goToSlide(0);
})();
