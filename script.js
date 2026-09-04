document.addEventListener('DOMContentLoaded', () => {
  // Update year automatically in footer
  const currentYearSpan = document.getElementById('currentYear');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // Initialize 3D Zoom Fly-Through Experience
  initZoomExperience();
});

function initZoomExperience() {
  const scrollTrack = document.getElementById('scrollTrack');
  const layers = Array.from(document.querySelectorAll('.zoom-layer'));
  const progressFill = document.getElementById('progressFill');
  const progressPercentage = document.getElementById('progressPercentage');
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
        // Out of viewport / distance clipping
        layer.style.visibility = 'hidden';
        layer.style.opacity = '0';
        layer.style.transform = 'translate3d(0, 0, -500px) scale(0.3)';
        layer.classList.remove('active');
        return;
      }

      layer.style.visibility = 'visible';

      if (offset >= 0) {
        // ===================================================================
        // Case 1: Outgoing text zooming TOWARDS & THROUGH the screen (viewer)
        // ===================================================================
        // Scale explodes from 1x up to 7x as it breaches the camera
        const scale = 1 + Math.pow(offset, 1.15) * 5.8;
        const translateZ = offset * 500;
        
        // Fades out and blurs as it passes through the viewer's face
        const opacity = Math.max(0, 1 - Math.pow(offset * 1.5, 1.6));
        const blur = Math.min(25, Math.pow(offset, 1.1) * 22);

        layer.style.transform = `translate3d(0, 0, ${translateZ.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        layer.style.opacity = opacity.toFixed(3);
        layer.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';

        if (offset < 0.35) {
          layer.classList.add('active');
        } else {
          layer.classList.remove('active');
        }
      } else {
        // ===================================================================
        // Case 2: Incoming text approaching from the deep background
        // ===================================================================
        const dist = -offset; // 0 (in focus) to 1+ (far in depth)
        
        // Emerges from depth: starts at ~0.4x and grows to 1x
        const scale = Math.max(0.35, 1 - dist * 0.58);
        const translateZ = -dist * 420;
        
        // Starts soft/invisible and focuses sharply as it arrives
        const opacity = Math.max(0, 1 - Math.pow(dist * 1.35, 1.7));
        const blur = Math.min(20, dist * 14);

        layer.style.transform = `translate3d(0, 0, ${translateZ.toFixed(1)}px) scale(${scale.toFixed(3)})`;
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

    requestAnimationFrame(renderLayers);
  }

  // =========================================================================
  // Scroll Sync (Continuous 1:1 control with trackpad, scrollbar or wheel)
  // =========================================================================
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

  // =========================================================================
  // Wheel Assistance (Immediate zoom transition on discrete mouse wheel flick)
  // =========================================================================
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

  // =========================================================================
  // Touch Gestures for Mobile
  // =========================================================================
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
