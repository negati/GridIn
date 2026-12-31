// Paths are relative to the draft. Never follow an absolute path from a JSON file.
function imageNames(draft) {
  if (draft?.version !== 1 || typeof draft.title !== 'string' || !Array.isArray(draft.blocks)) {
    throw new Error('This is not a supported GridIn composition.');
  }
  const names = new Set();
  for (const block of draft.blocks) {
    if (block?.type === 'text' && typeof block.text === 'string') continue;
    if (block?.type !== 'photo' || typeof block.src !== 'string' ||
        !/^images\/[\w-]+\.(png|jpe?g|webp)$/i.test(block.src) ||
        (block.originalName !== undefined && typeof block.originalName !== 'string') ||
        !Number.isFinite(block.zoom) || block.zoom < 1 ||
        ![block.x, block.y].every(value => Number.isFinite(value) && value >= 0 && value <= 100) ||
        ![1, 3].includes(block.span) || typeof block.caption !== 'string') {
      throw new Error('A block has an invalid image reference, framing setting or text.');
    }
    names.add(block.src);
  }
  return names;
}

async function writeFile(folder, name, data) {
  const file = await folder.getFileHandle(name, { create: true });
  const writer = await file.createWritable();
  try {
    await writer.write(data);
    await writer.close();
  } catch (error) {
    await writer.abort().catch(() => {});
    throw error;
  }
}

// Only create new drafts. Never replace a previous save or an original.
export async function saveNewDraft(folder, draft, files) {
  const sources = imageNames(draft);
  for (const src of sources) {
    if (!(files.get(src) instanceof Blob)) throw new Error('Missing image: ' + src);
  }
  if (!(await folder.keys().next()).done) {
    throw new Error('Choose an empty folder. Existing files were left untouched.');
  }

  const images = await folder.getDirectoryHandle('images', { create: true });
  for (const src of sources) {
    await writeFile(images, src.slice('images/'.length), files.get(src));
  }
  // Write the composition last. An interrupted image copy cannot look complete.
  await writeFile(folder, 'composition.json', JSON.stringify(draft, null, 2));
}

export async function openDraft(folder) {
  // Name the selected folder so a wrong selection is easy to correct.
  let path = 'composition.json';
  try {
    const json = await folder.getFileHandle(path);
    const draft = JSON.parse(await (await json.getFile()).text());
    const sources = imageNames(draft);
    const files = new Map();
    if (!sources.size) return { draft, files };
    path = 'images';
    const images = await folder.getDirectoryHandle(path);
    for (const src of sources) {
      path = src;
      const handle = await images.getFileHandle(src.slice('images/'.length));
      files.set(src, await handle.getFile());
    }
    return { draft, files };
  } catch (error) {
    if (error.name !== 'NotFoundError' && error.name !== 'TypeMismatchError') throw error;
    const hint = path === 'composition.json'
      ? 'Select the draft folder that contains both composition.json and the images subfolder.'
      : 'Check that the draft and its images are together.';
    throw new DOMException('Could not find ' + path + ' in “' + folder.name + '”. ' + hint, error.name);
  }
}
