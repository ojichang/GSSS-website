// Without JavaScript the figures and their direct video links remain readable.
(() => {
  const english = document.documentElement.lang === 'en';
  document.querySelectorAll('[data-carousel]').forEach((gallery) => {
    const slides = [...gallery.querySelectorAll('.carousel-slide')];
    const controls = gallery.querySelector('.carousel-controls');
    const counter = gallery.querySelector('.carousel-count');
    if (!slides.length || !controls || !counter) return;

    const choices = controls.querySelector('.media-choices');
    const buttons = [];
    const labels = slides.map(slide => slide.querySelector('template')
      ? (english ? 'Video' : '動画')
      : (english ? 'Image' : '画像'));
    let current = -1;
    gallery.setAttribute('aria-roledescription', english ? 'carousel' : 'カルーセル');
    slides.forEach((slide, index) => {
      let label = labels[index];
      if (labels.indexOf(label) !== labels.lastIndexOf(label)) {
        label += ' ' + (labels.slice(0, index + 1).filter(item => item === label).length);
      }
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', english ? 'slide' : 'スライド');
      slide.setAttribute('aria-label', `${label} ${index + 1} / ${slides.length}`);
      if (choices) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-controls', slide.parentElement.id);
        if (slide.querySelector('template')) button.className = 'media-video';
        button.addEventListener('click', () => show(index));
        choices.append(button);
        buttons.push(button);
      }
    });
    const show = (index) => {
      const next = (index + slides.length) % slides.length;
      if (next === current) return;
      // Removing the player stops playback, including audio, on a slide change.
      slides[current]?.querySelector('iframe')?.remove();
      current = next;
      slides.forEach((slide, position) => { slide.hidden = position !== current; });
      buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === current)));
      const slide = slides[current];
      const template = slide.querySelector('template');
      if (template) template.after(template.content.cloneNode(true));
      counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      counter.setAttribute('aria-label', slide.getAttribute('aria-label'));
    };
    controls.querySelector('[data-previous]').addEventListener('click', () => show(current - 1));
    controls.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
    controls.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
      if (choices?.contains(event.target)) buttons[current].focus();
    });
    // Handle horizontal gestures on images only. YouTube owns its player controls.
    for (const image of gallery.querySelectorAll('.carousel-slide > img')) {
      let start;
      image.addEventListener('touchstart', event => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      }, { passive: true });
      image.addEventListener('touchend', event => {
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
      });
    }
    show(0);
    gallery.classList.add('carousel-ready');
    controls.hidden = slides.length < 2;
    counter.hidden = slides.length < 2;
  });
})();
