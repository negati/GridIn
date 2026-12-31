// Match the three-column grid. Text and full-width photos each start a new row.
export function moveTargets(blocks, index) {
  const single = i => blocks[i]?.type === 'photo' && blocks[i].span === 1;
  const moves = {};
  let start = index;
  while (single(start - 1)) start--;

  if (blocks[index].span === 3) {
    // Move the wide image past the adjacent row, stopping at text.
    if (blocks[index - 1]?.type === 'photo') {
      const previous = index - start;
      moves.up = previous ? index - (previous % 3 || 3) : index - 1;
    }
    if (blocks[index + 1]?.type === 'photo') {
      moves.down = index + 1;
      if (single(moves.down)) {
        while (moves.down < index + 3 && single(moves.down + 1)) moves.down++;
      }
    }
    return moves;
  }

  // Only swap with occupied cells. Never wrap across a row or skip a divider.
  const column = (index - start) % 3;
  if (column > 0) moves.left = index - 1;
  if (column < 2 && single(index + 1)) moves.right = index + 1;
  if (index - start >= 3) moves.up = index - 3;
  if (single(index + 1) && single(index + 2) && single(index + 3)) moves.down = index + 3;
  return moves;
}
