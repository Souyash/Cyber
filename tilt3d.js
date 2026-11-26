/* ==========================================================================
   Trapsdetect 3D Card Tilt & Holographic Depth - tilt3d.js
   Hardware-accelerated perspective gyro & spotlight glare
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  init3DTilt();
});

function init3DTilt() {
  const tiltElements = document.querySelectorAll('[data-3d-tilt]');

  tiltElements.forEach(el => {
    // Add 3D perspective to parent if not already set
    if (!el.parentElement.style.perspective) {
      el.parentElement.style.perspective = '1200px';
    }

    el.style.transformStyle = 'preserve-3d';
    el.style.transition = 'transform 0.15s ease-out, box-shadow 0.2s ease-out';

    // Create glare overlay
    let glare = el.querySelector('.tilt-glare');
    if (!glare) {
      glare = document.createElement('div');
      glare.className = 'tilt-glare pointer-events-none absolute inset-0 rounded-inherit opacity-0 transition-opacity duration-300';
      glare.style.background = 'radial-gradient(circle at 50% 50%, rgba(0, 163, 255, 0.18), transparent 65%)';
      el.style.position = 'relative';
      el.appendChild(glare);
    }

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -10; // max 10 deg
      const rotateY = ((x - centerX) / centerX) * 10;

      el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(12px)`;
      el.style.boxShadow = `${-rotateY * 1.5}px ${rotateX * 1.5}px 30px rgba(0, 163, 255, 0.15)`;

      if (glare) {
        glare.style.opacity = '1';
        glare.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0, 229, 255, 0.25), transparent 60%)`;
      }
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      el.style.boxShadow = 'none';
      if (glare) {
        glare.style.opacity = '0';
      }
    });
  });
}
