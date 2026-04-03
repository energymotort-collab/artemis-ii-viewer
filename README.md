# Artemis II GitHub Pages Package

This folder is a clean standalone package for publishing the Artemis II viewer on GitHub Pages.

## Contents

- `index.html`
- `src/`
- `assets/`
- `data/`
- `vendor/`
- `legal/`
- `.github/workflows/deploy-pages.yml`
- `LICENSE`
- `NOTICE.md`

## Publish Steps

1. Create a new GitHub repository.
2. Copy the contents of this folder into that repository.
3. Push to `main` or `master`.
4. In GitHub open `Settings -> Pages`.
5. Set `Source` to `GitHub Actions`.
6. The workflow will deploy the site automatically.

## Notes

- This package is prepared for GitHub Pages as a static site.
- The viewer uses relative paths, so it works from the repository root.
- Legal pages are available in `legal/`.
