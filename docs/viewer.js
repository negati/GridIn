// Use a separate image so the thumbnail's framing never carries into the viewer.
export function openViewer(photos, start) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Photograph viewer');
  viewer.innerHTML = `
    <button class="close" type="button" aria-label="Close viewer" autofocus>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
    </button>
    <span class="count"></span>
    <button class="previous" type="button" aria-label="Previous photograph">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>
    </button>
    <figure aria-live="polite" aria-atomic="true">
      <img alt="">
      <figcaption></figcaption>
    </figure>
    <button class="next" type="button" aria-label="Next photograph">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>
    </button>`;

  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  const count = viewer.querySelector('.count');
  const previous = viewer.querySelector('.previous');
  const next = viewer.querySelector('.next');
  previous.hidden = next.hidden = count.hidden = photos.length === 1;
  let current = start;

  function show(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.src = photo.src;
    image.alt = 'Photograph ' + (current + 1) + ' of ' + photos.length;
    count.textContent = (current + 1) + ' / ' + photos.length;
    // Treat captions as plain text, including line breaks and angle brackets.
    caption.textContent = photo.alt;
    caption.hidden = !photo.alt;
    caption.scrollTop = 0;
  }

  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target.matches('figure')) viewer.close();
  });
  // Native dialog handles Escape and keeps keyboard focus out of the grid.
  viewer.addEventListener('close', () => {
    viewer.remove();
    photos[start].parentElement.focus({ preventScroll: true });
  });
  document.body.append(viewer);
  show(start);
  viewer.showModal();
}
