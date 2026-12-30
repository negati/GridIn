import { openViewer } from './viewer.js';

// Keep each photo in its original slot, even if another image loads first.
export function renderGrid(container, blocks) {
  const grid = document.createDocumentFragment();
  const photos = [];
  for (const block of blocks) {
    const { type, src, caption, span = 1, x = 50, y = 50, zoom = 1 } = block;
    if (type !== 'photo') continue;
    if (span !== 1 && span !== 3) throw new Error('Invalid photo width.');
    if (!Number.isFinite(zoom) || zoom < 1 ||
        ![x, y].every(value => Number.isFinite(value) && value >= 0 && value <= 100)) {
      throw new Error('Invalid thumbnail framing.');
    }
    const frame = document.createElement('figure');
    const button = document.createElement('button');
    const image = new Image();
    image.alt = caption?.trim() || '';
    const index = photos.length;
    photos.push(image);
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', 'View ' + (image.alt || 'photograph ' + (index + 1)));
    button.addEventListener('click', () => openViewer(photos, index));
    // Wide rows need the image's natural height. Only fixed-size tiles can wait.
    if (span === 3) frame.className = 'wide';
    else image.loading = 'lazy';

    // Zoom around the same point as the editor so a chosen horizon stays put.
    const focus = x + '% ' + y + '%';
    image.style.objectPosition = focus;
    image.style.transformOrigin = focus;
    image.style.transform = 'scale(' + zoom + ')';
    image.src = src;
    button.append(image);
    frame.append(button);
    grid.append(frame);
  }
  container.replaceChildren(grid);
}
