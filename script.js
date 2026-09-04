document.addEventListener('DOMContentLoaded', () => {
  // Update year automatically in footer
  const currentYearSpan = document.getElementById('currentYear');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // Initialize 3D Zoom Fly-Through Experience
  initZoomExperience();

  // Initialize 3D Interactive Logo Tilt
  initLogoTilt();

  // Initialize Alternating CTA Service Phrases
  initCtaPhraseRotation();
});

/* ==========================================================================
   3D Zoom Fly-Through Experience
   ========================================================================== */
function initZoomExperience() {
  const scrollTrack = document.getElementById('scrollTrack');
  const layers = Array.from(document.querySelectorAll('.zoom-layer'));
  const progressFill = document.getElementById('progressFill');
  const progressPercentage = document.getElementById('progressPercentage');
  const progressBar = document.getElementById('progressBar');
  const scrollHint = document.getElementById('scrollHint');

  if (!scrollTrack || layers.length === 0) return;

  const totalSteps = layers.length; // 4
  const maxStepIndex = totalSteps - 1; // 3

  let targetP = 0;   // Target virtual camera position [0, 3]
  let currentP = 0;  // Interpolated camera position for ultra-smooth 60/120fps motion
  let isWheeling = false;

  function getMaxScroll() {
    return Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
  }

  function getStepScrollY(stepIndex) {
    const maxScroll = getMaxScroll();
    return (stepIndex / maxStepIndex) * maxScroll;
  }

  function renderLayers() {
    // Smooth interpolation (lerp)
    currentP += (targetP - currentP) * 0.14;

    // Keep within boundaries
    if (currentP < 0) currentP = 0;
    if (currentP > maxStepIndex) currentP = maxStepIndex;

    // Render each text layer with 3D fly-through zoom
    layers.forEach((layer, i) => {
      const offset = currentP - i;

      if (Math.abs(offset) > 1.25) {
        layer.style.visibility = 'hidden';
        layer.style.opacity = '0';
        layer.style.transform = 'scale(0.3)';
        layer.classList.remove('active');
        return;
      }

      layer.style.visibility = 'visible';
      layer.style.zIndex = '99';

      if (offset >= 0) {
        // Outgoing text zooming TOWARDS & THROUGH the screen (In front of everything)
        const scale = 1 + Math.pow(offset, 1.15) * 6.5;
        const opacity = Math.max(0, 1 - Math.pow(offset * 1.5, 1.6));
        const blur = Math.min(25, Math.pow(offset, 1.1) * 22);

        layer.style.transform = `scale(${scale.toFixed(3)})`;
        layer.style.opacity = opacity.toFixed(3);
        layer.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';

        if (offset < 0.35) {
          layer.classList.add('active');
        } else {
          layer.classList.remove('active');
        }
      } else {
        // Incoming text approaching from the background
        const dist = -offset;
        const scale = Math.max(0.35, 1 - dist * 0.58);
        const opacity = Math.max(0, 1 - Math.pow(dist * 1.35, 1.7));
        const blur = Math.min(20, dist * 14);

        layer.style.transform = `scale(${scale.toFixed(3)})`;
        layer.style.opacity = opacity.toFixed(3);
        layer.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';

        if (dist < 0.35) {
          layer.classList.add('active');
        } else {
          layer.classList.remove('active');
        }
      }
    });

    // Update dynamic progress bar (85% -> 100%)
    const pct = Math.round(85 + (currentP / maxStepIndex) * 15);
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressPercentage) progressPercentage.textContent = `${pct}%`;
    if (progressBar) progressBar.setAttribute('aria-valuenow', pct);

    requestAnimationFrame(renderLayers);
  }

  function onScroll() {
    const scrollY = window.scrollY;
    const maxScroll = getMaxScroll();
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

    targetP = progress * maxStepIndex;

    // Scroll hint toggle
    if (scrollHint) {
      if (scrollY > 30) {
        scrollHint.classList.add('hidden');
      } else {
        scrollHint.classList.remove('hidden');
      }
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Mouse wheel step assistance
  window.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) < 14) return;

    if (isWheeling) {
      e.preventDefault();
      return;
    }

    if (e.deltaY > 0 && targetP < maxStepIndex) {
      e.preventDefault();
      isWheeling = true;
      const nextStep = Math.min(maxStepIndex, Math.floor(targetP + 0.95));
      window.scrollTo({
        top: getStepScrollY(nextStep),
        behavior: 'smooth'
      });
      setTimeout(() => { isWheeling = false; }, 480);
    } else if (e.deltaY < 0 && targetP > 0) {
      e.preventDefault();
      isWheeling = true;
      const prevStep = Math.max(0, Math.ceil(targetP - 0.95));
      window.scrollTo({
        top: getStepScrollY(prevStep),
        behavior: 'smooth'
      });
      setTimeout(() => { isWheeling = false; }, 480);
    }
  }, { passive: false });

  // Touch gestures for mobile
  let touchStartY = 0;
  window.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length > 0) {
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (isWheeling || !e.changedTouches || e.changedTouches.length === 0) return;
    const diffY = touchStartY - e.changedTouches[0].clientY;

    if (Math.abs(diffY) > 35) {
      if (diffY > 0 && targetP < maxStepIndex) {
        const nextStep = Math.min(maxStepIndex, Math.floor(targetP + 0.95));
        window.scrollTo({
          top: getStepScrollY(nextStep),
          behavior: 'smooth'
        });
      } else if (diffY < 0 && targetP > 0) {
        const prevStep = Math.max(0, Math.ceil(targetP - 0.95));
        window.scrollTo({
          top: getStepScrollY(prevStep),
          behavior: 'smooth'
        });
      }
    }
  }, { passive: true });

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
      if (targetP < maxStepIndex) {
        e.preventDefault();
        const nextStep = Math.min(maxStepIndex, Math.floor(targetP + 0.95));
        window.scrollTo({
          top: getStepScrollY(nextStep),
          behavior: 'smooth'
        });
      }
    } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
      if (targetP > 0) {
        e.preventDefault();
        const prevStep = Math.max(0, Math.ceil(targetP - 0.95));
        window.scrollTo({
          top: getStepScrollY(prevStep),
          behavior: 'smooth'
        });
      }
    }
  });

  // Start animation loop & initial position
  onScroll();
  renderLayers();
}

/* ==========================================================================
   3D Interactive Logo Tilt
   ========================================================================== */
function initLogoTilt() {
  const logoWrapper = document.getElementById('brandLogoWrapper');
  if (!logoWrapper) return;

  let targetRotateX = 0;
  let targetRotateY = 0;
  let currentRotateX = 0;
  let currentRotateY = 0;
  let isHovering = false;

  function updateTilt() {
    currentRotateX += (targetRotateX - currentRotateX) * 0.12;
    currentRotateY += (targetRotateY - currentRotateY) * 0.12;

    const lift = isHovering ? 'scale(1.06) translateZ(30px)' : 'scale(1) translateZ(10px)';
    logoWrapper.style.transform = `perspective(800px) rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg) ${lift}`;

    // Dynamic Metallic Sheen Light Calculation
    // When the metal disc tilts, specular light glides across the metallic surface & iridescent ring
    const normX = currentRotateY / 24;  // [-1, 1]
    const normY = -currentRotateX / 24; // [-1, 1]

    const sheenX = 50 + normX * 44; // [6%, 94%]
    const sheenY = 50 + normY * 44; // [6%, 94%]
    const sheenAngle = 125 + normX * 40;
    const tiltIntensity = Math.sqrt(normX * normX + normY * normY);
    const baseOpacity = isHovering ? 0.75 : 0.45;
    const sheenOpacity = Math.min(0.92, baseOpacity + tiltIntensity * 0.35);

    logoWrapper.style.setProperty('--sheen-x', `${sheenX.toFixed(1)}%`);
    logoWrapper.style.setProperty('--sheen-y', `${sheenY.toFixed(1)}%`);
    logoWrapper.style.setProperty('--sheen-angle', `${sheenAngle.toFixed(1)}deg`);
    logoWrapper.style.setProperty('--sheen-opacity', `${sheenOpacity.toFixed(2)}`);

    requestAnimationFrame(updateTilt);
  }

  window.addEventListener('mousemove', (e) => {
    const rect = logoWrapper.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = (e.clientX - centerX) / (window.innerWidth / 2);
    const deltaY = (e.clientY - centerY) / (window.innerHeight / 2);

    targetRotateY = Math.max(-24, Math.min(24, deltaX * 24));
    targetRotateX = Math.max(-24, Math.min(24, -deltaY * 24));
  }, { passive: true });

  logoWrapper.addEventListener('mouseenter', () => {
    isHovering = true;
  });

  logoWrapper.addEventListener('mouseleave', () => {
    isHovering = false;
  });

  document.addEventListener('mouseleave', () => {
    targetRotateX = 0;
    targetRotateY = 0;
    isHovering = false;
  });

  // Mobile gyroscope support (if supported)
  if (window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission !== 'function') {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma !== null && e.beta !== null) {
        targetRotateY = Math.max(-20, Math.min(20, e.gamma * 0.6));
        targetRotateX = Math.max(-20, Math.min(20, (e.beta - 45) * 0.6));
      }
    }, { passive: true });
  }

  updateTilt();
}

/* ==========================================================================
   Rotating CTA Service Phrases
   ========================================================================== */
function initCtaPhraseRotation() {
  const ctaBtn = document.getElementById('ctaBottomBtn');
  const ctaQuestion = document.getElementById('ctaQuestion');
  if (!ctaBtn || !ctaQuestion) return;

  const servicePhrases = [
    {
      question: "Quer valorizar seu espaço com um Tour Virtual 360?",
      waMessage: "Olá! Gostaria de saber mais sobre o Tour Virtual 360 da Orbee 360."
    },
    {
      question: "Precisa otimizar seu Perfil do Google Meu Negócio?",
      waMessage: "Olá! Gostaria de otimizar e destacar meu Perfil do Google Meu Negócio."
    },
    {
      question: "Precisa criar ou modernizar o site da sua empresa?",
      waMessage: "Olá! Gostaria de solicitar um orçamento para criação de site."
    },
    {
      question: "Quer transformar seu networking com um Cartão Digital?",
      waMessage: "Olá! Gostaria de conhecer e criar um Cartão Digital interativo."
    }
  ];

  let currentIndex = 0;
  let isHovered = false;
  let rotationTimer = null;

  function updatePhrase(index) {
    const item = servicePhrases[index];

    // Step 1: Fade out old phrase upwards
    ctaQuestion.classList.add('fading-out');

    setTimeout(() => {
      // Step 2: Swap content & WhatsApp link
      ctaQuestion.textContent = item.question;
      ctaBtn.href = `https://wa.me/5511995313856?text=${encodeURIComponent(item.waMessage)}`;
      ctaBtn.title = `${item.question} Fale conosco no WhatsApp`;

      // Position new phrase downwards before fading in
      ctaQuestion.classList.remove('fading-out');
      ctaQuestion.classList.add('fading-in');

      // Force browser reflow to apply new transform instantly
      void ctaQuestion.offsetWidth;

      // Smoothly transition into place
      ctaQuestion.classList.remove('fading-in');
    }, 300);
  }

  function scheduleNext() {
    if (rotationTimer) clearInterval(rotationTimer);
    rotationTimer = setInterval(() => {
      if (!isHovered) {
        currentIndex = (currentIndex + 1) % servicePhrases.length;
        updatePhrase(currentIndex);
      }
    }, 4500);
  }

  // Pause alternation on user hover so it doesn't shift while reading or clicking
  ctaBtn.addEventListener('mouseenter', () => {
    isHovered = true;
  });

  ctaBtn.addEventListener('mouseleave', () => {
    isHovered = false;
  });

  scheduleNext();
}
