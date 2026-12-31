const defaults = { zoom: 1, x: 50, y: 50 };

// Match the public grid. Zoom around the same point used for the initial crop.
export function frameImage(image, { zoom, x, y }) {
  const focus = x + '% ' + y + '%';
  image.style.objectPosition = image.style.transformOrigin = focus;
  image.style.transform = 'scale(' + zoom + ')';
}

// One set of controls follows the selection. The original file is never edited.
export function bindFraming(onEdit) {
  const panel = document.querySelector('#framing');
  const reset = document.querySelector('#reset-frame');
  const hint = document.querySelector('#frame-hint');
  const controls = Array.from(panel.querySelectorAll('.adjust'), row => {
    const [slider, number] = row.querySelectorAll('input');
    number.min = slider.min;
    number.step = slider.step;
    return { key: slider.id, slider, number };
  });
  let photo;

  function sync(editing) {
    const { block, image } = photo;
    // At 1× only the part outside the frame can move. Wide frames fit exactly.
    const ratio = image.naturalWidth / image.naturalHeight;
    const canX = block.zoom > 1 || (block.span === 1 && ratio > 3 / 4);
    const canY = block.zoom > 1 || (block.span === 1 && ratio < 3 / 4);
    for (const { key, slider, number } of controls) {
      slider.disabled = number.disabled = (key === 'x' && !canX) || (key === 'y' && !canY);
      slider.value = block[key];
      if (number !== editing) number.value = block[key];
    }
    reset.disabled = controls.every(({ key }) => block[key] === defaults[key]);
    if (!canX && !canY) hint.textContent = 'Zoom in to adjust the position.';
    else if (!canX) hint.textContent = 'Zoom in to adjust horizontally.';
    else if (!canY) hint.textContent = 'Zoom in to adjust vertically.';
    else hint.textContent = 'Use arrow keys for fine adjustments.';
  }

  function change(values, editing) {
    if (!photo || !Object.keys(values).some(key => photo.block[key] !== values[key])) return;
    Object.assign(photo.block, values);
    frameImage(photo.image, photo.block);
    sync(editing);
    onEdit();
  }

  for (const { key, slider, number } of controls) {
    slider.addEventListener('input', () => change({ [key]: slider.valueAsNumber }));
    number.addEventListener('input', () => {
      // Leave partial decimals alone while the user is typing.
      if (number.value && number.validity.valid) change({ [key]: number.valueAsNumber }, number);
    });
    number.addEventListener('change', () => {
      if (!photo) return;
      // The matching range clamps and rounds out-of-range or over-precise input.
      if (number.value) {
        slider.value = number.value;
        change({ [key]: slider.valueAsNumber });
      }
      number.value = photo.block[key];
    });
    number.addEventListener('keydown', event => {
      if (event.key === 'Enter') number.blur();
    });
  }
  reset.addEventListener('click', () => change(defaults));

  return function showFraming(selection) {
    photo = selection;
    panel.hidden = !photo;
    if (!photo) return;
    for (const { key, slider, number } of controls) {
      // Keep larger zoom values from older compositions available.
      if (key === 'zoom') slider.max = Math.max(4, photo.block.zoom);
      number.max = slider.max;
    }
    sync();
  };
}
