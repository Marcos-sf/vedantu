document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.slide');
  const progress = document.querySelector('.progress');
  const counter = document.querySelector('.slide-counter');
  const prevBtn = document.querySelector('.prev-btn');
  const nextBtn = document.querySelector('.next-btn');
  let currentIdx = 0;

  function showSlide(index) {
    if (index < 0 || index >= slides.length) return;

    slides.forEach((slide, i) => {
      slide.classList.remove('active', 'prev', 'next');
      if (i === index) {
        slide.classList.add('active');
      } else if (i < index) {
        slide.classList.add('prev');
      } else {
        slide.classList.add('next');
      }
    });

    currentIdx = index;
    updateControls();
  }

  function updateControls() {
    // Progress bar
    const percent = ((currentIdx + 1) / slides.length) * 100;
    if (progress) progress.style.width = `${percent}%`;

    // Slide Counter
    if (counter) counter.textContent = `${currentIdx + 1} / ${slides.length}`;

    // Nav buttons state
    if (prevBtn) prevBtn.style.opacity = currentIdx === 0 ? '0.3' : '1';
    if (nextBtn) nextBtn.style.opacity = currentIdx === slides.length - 1 ? '0.3' : '1';
  }

  // Event Listeners
  if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIdx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'Space') {
      showSlide(currentIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      showSlide(currentIdx - 1);
    }
  });

  // Touch Support
  let touchStartX = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  });

  document.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        showSlide(currentIdx + 1);
      } else {
        showSlide(currentIdx - 1);
      }
    }
  });

  // Initialize
  showSlide(0);
});
