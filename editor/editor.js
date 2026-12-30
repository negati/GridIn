import { sample, sampleFiles } from './sample.js';
import { saveNewDraft, openDraft } from './storage.js';

const title = document.querySelector('#title');
const save = document.querySelector('#save');
const open = document.querySelector('#open');
const status = document.querySelector('#status');
const preview = document.querySelector('#preview');
const settings = document.querySelector('#settings');
let current;

function report(text, state = '') {
  status.textContent = text;
  status.dataset.state = state;
}

// Build the replacement first. A missing or invalid image leaves the last view intact.
async function display({ draft, files }) {
  const grid = document.createDocumentFragment();
  const rows = document.createDocumentFragment();
  for (const block of draft.blocks) {
    if (block.type === 'text') {
      const p = document.createElement('p');
      p.textContent = block.text;
      grid.append(p);
      continue;
    }
    const { src, zoom, x, y, span, caption } = block;
    const frame = document.createElement('figure');
    if (span === 3) frame.className = 'wide';
    const img = new Image();
    img.alt = caption;
    img.style.objectPosition = img.style.transformOrigin = x + '% ' + y + '%';
    img.style.transform = 'scale(' + zoom + ')';
    img.src = URL.createObjectURL(files.get(src));
    try {
      await img.decode();
    } finally {
      URL.revokeObjectURL(img.src);
    }
    frame.append(img);
    grid.append(frame);
    const row = document.createElement('div');
    row.textContent = [src, caption, zoom + '×', 'X ' + x + '%', 'Y ' + y + '%',
      span === 3 ? 'Full width' : 'Single'].join(' · ');
    rows.append(row);
  }
  preview.replaceChildren(grid);
  settings.replaceChildren(rows);
  title.value = draft.title;
  current = { draft, files };
}

function busy(value) {
  save.disabled = open.disabled = title.disabled = value;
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
    }
    const loaded = await openDraft(folder);
    await display(loaded);
    const action = saving ? 'Saved and read back' : 'Opened';
    report(action + ' from ' + folder.name + ' · ' + loaded.files.size + ' images.', 'success');
  } catch (error) {
    if (error.name === 'AbortError') return report('Folder selection cancelled.');
    const messages = {
      NotAllowedError: 'Folder access was declined. Choose a folder again to retry.',
      SyntaxError: 'The composition file contains invalid JSON.',
      EncodingError: 'One of the images could not be displayed.',
    };
    report(messages[error.name] || error.message, 'error');
  } finally {
    busy(false);
  }
}

save.addEventListener('click', () => chooseFolder(true));
open.addEventListener('click', () => chooseFolder(false));

try {
  await display({ draft: sample, files: await sampleFiles() });
  if (!window.showDirectoryPicker || !window.FileSystemFileHandle?.prototype.createWritable) {
    report('Use desktop Chrome on the local editor address for folder access.', 'error');
  } else {
    busy(false);
    report('Sample loaded · 4 generated images. Nothing saved yet.');
  }
} catch (error) {
  report(error.message, 'error');
}
