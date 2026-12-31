import { sample, sampleFiles } from './sample.js';
import { saveNewDraft, openDraft } from './storage.js';
import { moveTargets } from './movement.js';
import { bindFraming, frameImage } from './framing.js';

const title = document.querySelector('#title');
const add = document.querySelector('#import');
const picker = document.querySelector('#photos');
const save = document.querySelector('#save');
const open = document.querySelector('#open');
const status = document.querySelector('#status');
const preview = document.querySelector('#preview');
const settings = document.querySelector('#settings');
const info = document.querySelector('#photo-info');
const frameTemplate = document.querySelector('#photo-frame');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const toggle = document.querySelector('#toggle');
const panel = document.querySelector('#details');
const photoTools = document.querySelector('#photo-tools');
const frameToggle = document.querySelector('#frame-toggle');
const arrows = photoTools.querySelectorAll('[data-move]');
const removal = document.querySelector('#removal');
const targetImage = removal.querySelector('img');
let current;
let selected = null;

function report(text, state = '') {
  if (status.textContent === text && status.dataset.state === state) return;
  status.textContent = text;
  status.dataset.state = state;
}

function hasUnsavedChanges() {
  return current.changed || title.value !== current.draft.title;
}

// A cancelled or failed operation leaves the open draft and its edits in place.
function reportIssue(message, state = 'error') {
  report(hasUnsavedChanges() ? 'Unsaved changes · ' + message : message, state);
}

function draftStatus() {
  if (hasUnsavedChanges()) return report('Unsaved changes');
  if (current.notice) return report(current.notice, 'success');
  report('Sample draft · Import photos to replace it');
}

const showFraming = bindFraming(() => {
  current.changed = true;
  draftStatus();
});

function photoDetails({ src, originalName, caption, span }) {
  const row = document.importNode(info.content.firstElementChild, true);
  row.querySelector('strong').textContent = caption.trim() || originalName || 'No caption';
  row.querySelector('small').textContent = caption.trim() && originalName ? originalName : src;
  row.querySelector('.span').textContent = span === 3 ? 'Full width · 3 columns' : 'Single column · 3:4';
  return row;
}

function showSelection(source) {
  if (!selected) return;
  // The side panel scrolls independently. On narrow screens stay in the chosen view.
  if (panel.offsetHeight) {
    selected.row.scrollIntoView({ block: 'nearest', container: 'nearest' });
  } else if (source === 'panel' && frameToggle.getAttribute('aria-expanded') === 'false') {
    return;
  }
  selected.frame.scrollIntoView({ block: 'nearest' });
}

function availableMoves() {
  if (!selected) return {};
  const { blocks } = current.draft;
  return moveTargets(blocks, blocks.indexOf(selected.block));
}

function updateMovement() {
  const moves = availableMoves();
  for (const arrow of arrows) arrow.disabled = moves[arrow.dataset.move] === undefined;
}

function selectPhoto(photo, source = 'grid') {
  if (selected) {
    selected.button.setAttribute('aria-pressed', 'false');
    selected.row.open = false;
  }
  selected = photo === selected ? null : photo;
  showFraming(selected);
  if (!selected) frameToggle.setAttribute('aria-expanded', 'false');
  if (selected) {
    selected.button.setAttribute('aria-pressed', 'true');
    selected.row.open = true;
    showSelection(source);
  }
  updateMovement();
}

// Reuse the decoded images and the open details row when changing the order.
function reorder(parent, from, to, swap) {
  const node = parent.children[from];
  const target = parent.children[to];
  const after = node.nextElementSibling;
  parent.insertBefore(node, from < to ? target.nextElementSibling : target);
  if (swap && Math.abs(from - to) > 1) parent.insertBefore(target, after);
}

function movePhoto(direction) {
  const to = availableMoves()[direction];
  if (to === undefined || preview.inert || removal.open) return;

  const { block, row, button } = selected;
  const focused = document.activeElement;
  const blocks = current.draft.blocks.slice();
  const from = blocks.indexOf(block);
  const swap = block.span === 1;
  if (swap) {
    [blocks[from], blocks[to]] = [blocks[to], block];
  } else {
    blocks.splice(from, 1);
    blocks.splice(to, 0, block);
  }
  current.draft = { ...current.draft, blocks };
  current.changed = true;

  // Text only appears on the canvas. Both views move by the same distance.
  const previous = Array.from(settings.children).indexOf(row);
  const position = previous + (to - from);
  reorder(preview, from, to, swap);
  reorder(settings, previous, position, swap);
  updateMovement();
  (focused.disabled ? button : focused).focus({ preventScroll: true });
  showSelection('move');
  report('Photo ' + (position + 1) + ' of ' + settings.childElementCount + ' · Unsaved');
}

function askToRemove() {
  if (!selected) return;
  const { block, row } = selected;
  const number = Array.from(settings.children).indexOf(row) + 1;
  targetImage.src = URL.createObjectURL(current.files.get(block.src));
  removal.querySelector('strong').textContent = block.caption.trim() || block.originalName || block.src;
  removal.querySelector('small').textContent = 'Photo ' + number + ' of ' + settings.childElementCount;
  removal.showModal();
}

function removePhoto() {
  const { block, frame, row } = selected;
  const next = row.nextElementSibling || row.previousElementSibling;
  const inPanel = row.contains(document.activeElement);
  selectPhoto(null);
  // One file can appear several times. Remove only this block from the composition.
  const blocks = current.draft.blocks.filter(item => item !== block);
  current.draft = { ...current.draft, blocks };
  if (!blocks.some(item => item.type === 'photo' && item.src === block.src)) {
    current.files.delete(block.src);
  }
  frame.remove();
  row.remove();
  current.changed = true;
  updateCount();
  report('Photo removed · Unsaved');
  if (next) {
    const index = Array.from(settings.children).indexOf(next);
    const focus = inPanel ? next.querySelector('summary') : preview.querySelectorAll('.tile')[index];
    focus.focus({ preventScroll: true });
  } else {
    add.focus({ preventScroll: true });
  }
}

// Only add a photo once both views can display it. Decode one file at a time.
async function appendPhoto(grid, rows, block, file) {
  const { caption, originalName, span } = block;
  const frame = document.importNode(frameTemplate.content.firstElementChild, true);
  const button = frame.querySelector('.tile');
  if (span === 3) frame.className = 'wide';
  const img = button.querySelector('img');
  img.alt = caption.trim() || originalName || '';
  button.setAttribute('aria-label', 'Select ' + (img.alt || block.src));
  frameImage(img, block);
  const row = photoDetails(block);
  const thumbnail = row.querySelector('img');
  img.src = thumbnail.src = URL.createObjectURL(file);
  try {
    await Promise.all([img.decode(), thumbnail.decode()]);
  } finally {
    URL.revokeObjectURL(img.src);
  }
  const photo = { block, frame, button, row, image: img };
  button.addEventListener('click', () => selectPhoto(photo));
  row.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    selectPhoto(photo, 'panel');
  });
  row.querySelector('.remove').addEventListener('click', askToRemove);
  frame.querySelector('.remove-compact').addEventListener('click', askToRemove);
  grid.append(frame);
  rows.append(row);
}

function photoCount(total) {
  return total + (total === 1 ? ' photo' : ' photos');
}

function updateCount() {
  count.textContent = photoCount(settings.childElementCount);
  empty.hidden = settings.childElementCount > 0;
}

function showBlocks(grid, rows, append = false) {
  if (!append) {
    selectPhoto(null);
    preview.replaceChildren();
    settings.replaceChildren();
  }
  preview.append(grid);
  settings.append(rows);
  updateCount();
  if (append) updateMovement();
}

// Build the replacement first. A missing or invalid image leaves the last view intact.
async function display({ draft, files }, notice) {
  const isSample = draft === sample;
  if (isSample) draft = structuredClone(sample);
  const grid = document.createDocumentFragment();
  const rows = document.createDocumentFragment();
  for (const block of draft.blocks) {
    if (block.type === 'text') {
      const p = document.createElement('p');
      p.textContent = block.text;
      grid.append(p);
    } else {
      await appendPhoto(grid, rows, block, files.get(block.src));
    }
  }
  title.value = draft.title;
  current = { draft, files, notice, isSample };
  showBlocks(grid, rows);
  draftStatus();
}

function busy(value) {
  add.disabled = save.disabled = open.disabled = title.disabled = value;
  preview.inert = settings.inert = photoTools.inert = value;
}

// A picker filter alone also lets renamed files through.
async function photoExtension(file) {
  const header = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (/\.jpe?g$/i.test(file.name) && header.startsWith('\xff\xd8\xff')) return 'jpg';
  if (/\.png$/i.test(file.name) && header.startsWith('\x89PNG\r\n\x1a\n')) return 'png';
  if (/\.webp$/i.test(file.name) && header.startsWith('RIFF') && header.slice(8) === 'WEBP') return 'webp';
  return null;
}

async function importPhotos(files) {
  // Only replace the built-in sample. A reopened draft always keeps its blocks.
  const replaceSample = current.isSample;
  const used = new Set(replaceSample ? [] : Array.from(current.files.keys(), src => src.toLowerCase()));
  const grid = document.createDocumentFragment();
  const rows = document.createDocumentFragment();
  const blocks = [];
  const copies = new Map();
  const skipped = [];
  let number = used.size + 1;
  for (const [index, file] of files.entries()) {
    report('Importing ' + (index + 1) + ' of ' + files.length + '…');
    try {
      const extension = await photoExtension(file);
      if (!extension) {
        skipped.push(file.name);
        continue;
      }
      // Camera filenames can repeat. Use the original name only as a private label.
      let src;
      do {
        src = 'images/photo-' + String(number++).padStart(4, '0') + '.' + extension;
      } while (used.has(src));
      const block = {
        type: 'photo', src, originalName: file.name,
        zoom: 1, x: 50, y: 50, span: 1, caption: '',
      };
      await appendPhoto(grid, rows, block, file);
      blocks.push(block);
      copies.set(src, file);
    } catch (error) {
      if (!(error instanceof DOMException)) throw error;
      skipped.push(file.name);
    }
  }

  if (blocks.length) {
    if (replaceSample) {
      if (title.value === sample.title) title.value = '';
      current = { draft: { version: 1, title: title.value, blocks: [] }, files: new Map() };
    }
    const append = current.draft.blocks.length > 0;
    current.draft.blocks.push(...blocks);
    for (const [src, file] of copies) current.files.set(src, file);
    current.changed = true;
    showBlocks(grid, rows, append);
  }
  const result = blocks.length ? 'Imported ' + photoCount(blocks.length) : 'No photos imported';
  if (skipped.length) {
    const names = skipped.slice(0, 3).join(', ') + (skipped.length > 3 ? '…' : '');
    reportIssue(result + '. Skipped ' + skipped.length + ' (' + names + '). Choose readable JPEG, PNG or WebP files.');
  } else {
    report(result + ' · Unsaved');
  }
}

async function chooseFolder(saving) {
  busy(true);
  try {
    const folder = await window.showDirectoryPicker({
      id: 'gridin-drafts', mode: saving ? 'readwrite' : 'read',
    });
    if (saving) {
      report('Saving working copies…');
      const draft = { ...current.draft, title: title.value };
      await saveNewDraft(folder, draft, current.files);
    } else {
      report('Opening draft…');
    }
    const loaded = await openDraft(folder);
    const action = saving ? 'Saved and read back' : 'Opened';
    await display(loaded, action + ' from ' + folder.name);
    panel.querySelector('.panel-body').scrollTop = 0;
    window.scrollTo(0, 0);
  } catch (error) {
    if (error.name === 'AbortError') return reportIssue('Folder selection cancelled.', '');
    const messages = {
      NotAllowedError: 'Folder access was declined. Choose a folder again to retry.',
      SyntaxError: 'The composition file contains invalid JSON.',
      EncodingError: 'One of the images could not be displayed.',
    };
    reportIssue(messages[error.name] || error.message);
    window.scrollTo(0, 0);
  } finally {
    busy(false);
  }
}

add.addEventListener('click', () => picker.click());
picker.addEventListener('change', async () => {
  const files = Array.from(picker.files);
  picker.value = ''; // Allow another import of the same file.
  if (!files.length) return;
  busy(true);
  window.scrollTo(0, 0);
  try {
    await importPhotos(files);
  } catch (error) {
    reportIssue(error.message);
  } finally {
    busy(false);
  }
});
save.addEventListener('click', () => chooseFolder(true));
open.addEventListener('click', () => chooseFolder(false));
title.addEventListener('input', draftStatus);
for (const arrow of arrows) {
  arrow.addEventListener('click', () => movePhoto(arrow.dataset.move));
}
frameToggle.addEventListener('click', () => {
  const expanded = frameToggle.getAttribute('aria-expanded') === 'true';
  frameToggle.setAttribute('aria-expanded', String(!expanded));
  showSelection('move');
});
toggle.addEventListener('click', () => {
  const collapsed = panel.classList.toggle('collapsed');
  toggle.setAttribute('aria-expanded', String(!collapsed));
  showSelection('grid');
});
document.querySelector('#confirm-remove').addEventListener('click', () => {
  removal.close();
  removePhoto();
});
removal.addEventListener('close', () => {
  URL.revokeObjectURL(targetImage.src);
  targetImage.removeAttribute('src');
});
document.addEventListener('keydown', event => {
  if (!selected || removal.open || preview.inert || event.target === title) return;
  if (event.key === 'Escape') return selectPhoto(null);
  if (event.target instanceof HTMLInputElement) return;
  const onPhoto = selected.frame.contains(event.target) || selected.row.contains(event.target);
  if (onPhoto && event.key === 'Delete' && !event.repeat) askToRemove();
  if ((!onPhoto && !event.target.closest('[data-move]')) ||
      event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  if (event.key.startsWith('Arrow')) {
    event.preventDefault();
    movePhoto(event.key.slice(5).toLowerCase());
  }
});

try {
  await display({ draft: sample, files: await sampleFiles() });
  if (!window.showDirectoryPicker || !window.FileSystemFileHandle?.prototype.createWritable) {
    report('Use desktop Chrome on the local editor address for folder access.', 'error');
  } else {
    busy(false);
  }
} catch (error) {
  report(error.message, 'error');
}
