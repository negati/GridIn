import { renderGrid } from './grid.js';

const status = document.querySelector('#status');

async function readData(file) {
  const response = await fetch('data/' + file);
  if (!response.ok) throw new Error('Could not load ' + file);
  return response.json();
}

async function showPortfolio() {
  const collections = await readData('collections.json');
  if (!Array.isArray(collections)) throw new Error('Invalid collection list.');
  if (!collections.length) {
    status.textContent = 'No collections published yet.';
    return;
  }

  // Only load named exports under this site, including on GitHub Pages.
  const first = collections[0];
  if (typeof first !== 'string' || !/^gridin-[\w-]+\.json$/.test(first)) {
    throw new Error('Invalid collection filename.');
  }
  const collection = await readData(first);
  if (collection?.version !== 1 || typeof collection.title !== 'string' ||
      !Array.isArray(collection.blocks)) {
    throw new Error('Invalid collection.');
  }
  for (const block of collection.blocks) {
    if (block.type === 'photo' && (typeof block.src !== 'string' ||
        !/^images\/gridin-[\w-]+\.(jpe?g|png|webp)$/.test(block.src))) {
      throw new Error('Invalid image filename.');
    }
  }
  renderGrid(document.querySelector('.grid'), collection.blocks);
  const title = collection.title.trim();
  document.querySelector('h1').textContent = title;
  document.title = title ? title + ' · GridIn' : 'GridIn';
  status.hidden = true;
}

showPortfolio().catch(error => {
  console.error(error);
  status.textContent = 'Could not load the collection. Please try again later.';
});
