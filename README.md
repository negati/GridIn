# GridIn

A personal photography portfolio and visual publishing tool.

## Run locally

Double-click `Start-GridIn.cmd` in File Explorer and keep its window open.
Alternatively, run `node serve.mjs` from the project folder in a terminal.
The launcher uses Node.js 22 and its built-in modules. No package install is needed.

| Open in Chrome | What it serves |
| --- | --- |
| [Local editor](http://127.0.0.1:4310/) | The private composition workspace in `editor/` |
| [Portfolio preview](http://127.0.0.1:4311/GridIn/) | Files from `docs/` under the same path used by GitHub Pages |

Both addresses work only on this computer. Use the exact addresses above.
Refresh the page after editing a file. Press Ctrl+C in the launcher window
to stop both servers. If a port is already in use, check for an existing
GridIn window before starting another copy.

## Local editor

Click the title above the grid to rename the collection. **Photo details**
shows uncropped images and captions in grid order. Select a photo to
check its width and adjust how it fits the grid.
Use the panel button at the top right to give the grid more room.
On narrow screens, the details appear below the grid.

**Portfolio** opens the local copy of the public site in a new tab.
It only shows collections listed in `docs/data/collections.json`.
Your open draft stays in the editor.

### Import photographs

In desktop Chrome, choose **Import photos** and select one or more JPEG,
PNG or WebP files. Use Ctrl or Shift to select several files. The first
successful import replaces the built-in sample and keeps any custom title.
Later imports append to the collection, including after **Open draft**.

Photos appear in the order Chrome supplies them, centered in 3:4 frames
at 1× zoom. GridIn reports unreadable or unsupported files and keeps the
valid photos. If none are valid, the composition stays unchanged.

Import reads the photos locally. **Save to folder** copies the original
bytes under unique names, even when two photos have the same filename.
The private draft keeps the original filenames as labels. Keep the source
files available until you save. Save before reloading, closing the editor
or opening another draft to keep your changes.

### Select and remove a photo

Click a photo in the grid or its row in **Photo details** to select it.
Click it again or press Escape to clear the selection.

Choose **Remove from draft** in the expanded row. If the panel is hidden
or below the grid, you can also use the minus button on the selected photo.
Pressing Delete while the selected photo or its row has focus opens the
same confirmation.

Check the thumbnail and photo number, then choose **Remove photo** or
**Cancel**. Removal affects only that appearance in the open draft. Other
uses of the same image, original files and earlier saves stay untouched.

### Move a photo

Select a photo and use the **Move** arrows above the details list. With the
panel hidden or below the grid, the arrows stay within reach below the photos.
You can also use the keyboard arrows while the selected photo, its details
or the move buttons have focus.

- Left and right swap neighbours in the same row. Up and down swap photos
  in the same column. An arrow is disabled at an edge or an empty cell.
- To move a full-width row, select the wide photo and use up or down.
  It moves past the adjacent photo row as one image. Standard photos
  fill the available columns on either side.
- Text separates galleries. Moves stay within the current gallery.

The selected photo keeps its caption, zoom and position. Save the draft
to keep the new order.

### Frame a photo

Select a photo to show **Framing**. If the panel is hidden or below the
grid, choose **Frame** beside the move arrows. Drag a slider or type a
number to see the grid update. While a control has focus, the arrow keys
fine-tune its value and the photo stays in its grid position.

- **Zoom** ranges from 1× to 4× in steps of 0.01×.
- **Horizontal** and **Vertical** adjust the crop in steps of 0.1%.
  Use 0% for the left or top edge, 50% for the centre and 100% for the
  right or bottom edge. If a photo already fits along an axis, zoom in
  to make room to move it. Full-width photos fit both axes at 1×.
- **Reset** centres the selected photo at 1× without changing its width.

Use **Save to folder** to keep the new framing. Each appearance of a photo
has its own settings in `composition.json`. The image file stays untouched.

### Save and reopen a draft

1. Give the collection a title. You can also practice with the built-in sample.
2. Select **Save to folder**. Create and select an empty folder outside the
   repository, such as `%USERPROFILE%\GridIn-Private\Light-test`. Give Chrome
   access only to that folder. Wait for **Saved and read back**.
3. Open the editor again, choose **Open draft** and select the folder that
   contains both `composition.json` and `images/`. Stay one level above
   `images/`. Check for **Opened from** followed by the draft folder name.

The sample uses four generated PNGs. It does not need personal photographs.
The order is 03, 01, 02, then 04 at full width. Image paths are relative to
the draft folder, so keep `composition.json` and `images/` together.
Each save needs an empty folder. Opening a draft is read-only.
Neither operation exports or publishes a collection.

## Project layout

| Location | Purpose |
| --- | --- |
| `editor/` | Source for the editor that runs locally |
| `docs/` | Public portfolio and planned GitHub Pages publishing root |
| `docs/data/` | Collection index and exported composition data |
| `docs/images/` | Approved copies of photographs for the web |

## Private work

The entire GitHub repository is public, including the editor source. Keep
originals, drafts and working copies outside this repository. For local drafts
on Windows, use a folder such as `%USERPROFILE%\GridIn-Private` outside
OneDrive. Each draft will keep its `composition.json` and working images together.

## Publication

Saving a draft and previewing it should leave `docs/` unchanged. The planned
export step will write only selected photographs and their public data.

- `docs/data/collections.json` lists filenames in display order, for example
  `["gridin-coast.json"]`. An empty list shows no collections on the homepage.
  Files committed to the public repository remain accessible even when unlisted.
- `docs/data/gridin-<collection>.json` describes one collection.
- `docs/images/gridin-<collection>-<photo>.jpg` is an exported image. JPEG,
  PNG and WebP extensions are also allowed.

The portfolio currently opens the first listed collection. It keeps photos
in block order and uses three columns at every screen width. Gaps between
photos scale from 2 px on narrow screens to 3 px on medium screens and 4 px
on wide screens.

- A standard photo (`span: 1`) fills a single 3:4 frame.
- A full-width photo (`span: 3`) starts a new row and spans all three columns
  as one image. Its frame follows the photo's own proportions. If the previous
  row is incomplete, its empty spaces stay empty to preserve the order.

Both sizes use the saved zoom and position without changing the image file.

Select a photo to see the entire published image and its optional caption.
Use the on-screen arrows or the left and right arrow keys to move through
the collection. Moving past either end wraps around. Press Escape, use the
close button or select the empty space around the photo to return to the grid.

For local layout checks, [preview.html](http://127.0.0.1:4311/GridIn/preview.html)
uses the same grid code with embedded test photos. This optional file is
ignored by Git and absent from fresh clones. Keep it out of public exports.

Git ignores new files by default. The exceptions in `.gitignore` cover the
project files, local launcher, HTML, CSS and JavaScript directly in `editor/`
and `docs/`, and the export names above. Use letters, digits, underscores and
hyphens for file names before the extension. Update both `.gitignore` and
`serve.mjs` when adding new source locations.

These rules cannot check file contents or protect files already tracked by Git.
Before committing, review the staged files, captions and image metadata.
Once Pages is enabled, pushing changes to `docs/` on `main` can publish them.
