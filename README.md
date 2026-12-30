# GridIn

A personal photography portfolio and visual publishing tool.

## Run locally

Double-click `Start-GridIn.cmd` in File Explorer and keep its window open.
Alternatively, run `node serve.mjs` from the project folder in a terminal.
The launcher uses Node.js 22 and its built-in modules. No package install is needed.

| Open in Chrome | What it serves |
| --- | --- |
| [Local editor](http://127.0.0.1:4310/) | Files from `editor/` and the private draft test |
| [Portfolio preview](http://127.0.0.1:4311/GridIn/) | Files from `docs/` under the same path used by GitHub Pages |

Both addresses work only on this computer. Use the exact addresses above.
Refresh the page after editing a file. Press Ctrl+C in the launcher window
to stop both servers. If a port is already in use, check for an existing
GridIn window before starting another copy.

## Test saving and reopening a draft

1. In desktop Chrome, open the editor and change the sample title so you can
   tell the saved version apart from the default.
2. Select **Save to folder**. Create and select an empty folder outside the
   repository, such as `%USERPROFILE%\GridIn-Private\Light-test`. Give Chrome
   access only to that folder. Wait for **Saved and read back**.
3. Close the editor tab. Open the editor again, choose **Open draft** and
   select the same folder. Check the title and expand **Framing and captions**.

The sample uses four generated PNGs. It does not need personal photographs.
The order is 03, 01, 02, then 04 at full width. Image paths are relative to
the draft folder, so keep `composition.json` and `images/` together.
For this test each save needs an empty folder. Opening a draft is read-only.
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

- `docs/data/collections.json` lists the published collections.
- `docs/data/gridin-<collection>.json` describes one collection.
- `docs/images/gridin-<collection>-<photo>.jpg` is an exported image. JPEG,
  PNG and WebP extensions are also allowed.

Git ignores new files by default. The exceptions in `.gitignore` cover the
project files, local launcher, HTML, CSS and JavaScript directly in `editor/`
and `docs/`, and the export names above. Use letters, digits, underscores and
hyphens for file names before the extension. Update both `.gitignore` and
`serve.mjs` when adding new source locations.

These rules cannot check file contents or protect files already tracked by Git.
Before committing, review the staged files, captions and image metadata.
Once Pages is enabled, pushing changes to `docs/` on `main` can publish them.
