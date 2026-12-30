# Brand logo

`build_logo.py` builds the Bitanga Studio SVG logo set from `source/Bitanga.png`.

```bash
brew install potrace          # once
python3 tools/brand/build_logo.py
node tools/brand/render_images.cjs
```

`build_logo.py` writes:

- `public/brand/*.svg`: standalone logo files
- `src/app/icon.svg`: the favicon
- `src/components/ui/brandLogoPaths.ts`: path data for the inline `BrandLogo` component

`render_images.cjs` then writes the PNG icons and share images in `src/app/`
(`apple-icon.png`, `opengraph-image.png`, `twitter-image.png`).

Run `python3 tools/brand/build_logo.py --help` for style options.
