// Small test images let us check framing and file order without anyone's photos.
export const sample = {
  version: 1,
  title: 'Last light',
  blocks: [
    { type: 'text', text: 'Obala · Предвечерје' },
    { type: 'photo', src: 'images/03.png', zoom: 1.15, x: 27, y: 65, span: 1, caption: 'Headland' },
    { type: 'photo', src: 'images/01.png', zoom: 1.08, x: 52.5, y: 40, span: 1, caption: 'Sundown' },
    { type: 'photo', src: 'images/02.png', zoom: 1.23, x: 76, y: 55, span: 1, caption: 'Far shore' },
    { type: 'photo', src: 'images/04.png', zoom: 1, x: 50, y: 50, span: 3, caption: 'Blue hour' },
  ],
};

function landscape(photo, index) {
  const canvas = document.createElement('canvas');
  const wide = photo.span === 3;
  const w = canvas.width = wide ? 1200 : 800;
  const h = canvas.height = wide ? 360 : 600;
  const ctx = canvas.getContext('2d');
  const shore = Math.round(h * (.55 + (photo.zoom - 1) * photo.y / 100) / photo.zoom);
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, wide ? '#28445f' : '#8b9eaf');
  gradient.addColorStop(shore / h, wide ? '#eba381' : '#ffc485');
  gradient.addColorStop(shore / h + .002, wide ? '#587891' : '#688392');
  gradient.addColorStop(1, '#192f42');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  if (index === 1 || wide) {
    ctx.fillStyle = '#fff5cd';
    ctx.beginPath();
    ctx.arc(w * (wide ? .7 : .51), h * .36, wide ? 13 : 47, 0, 2 * Math.PI);
    ctx.fill();
  }
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = ['#736979', '#435465', '#1b303c'][layer];
    ctx.beginPath();
    const base = shore + layer * 9;
    ctx.moveTo(0, base);
    for (let x = 0; x <= w; x++) {
      const u = x / w;
      const distance = [u, 1, 1 - u, Math.min(u, 1 - u)][index];
      const slope = Math.max(0, .66 - distance - layer * .12);
      const height = slope * h * (.85 + .13 * Math.sin(x / 57 + layer) + .04 * Math.sin(x / 11));
      ctx.lineTo(x, base - height);
    }
    ctx.lineTo(w, base);
    ctx.fill();
  }
  for (let i = 0; i < 360; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff24' : '#142e4240';
    ctx.fillRect((i * 193) % w, shore + 22 + (i * 31) % (h - shore), 4 + i % 36, 1);
  }
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

export async function sampleFiles() {
  const photos = sample.blocks.filter(block => block.type === 'photo');
  const files = new Map();
  for (const [index, photo] of photos.entries()) {
    files.set(photo.src, await landscape(photo, index));
  }
  return files;
}
