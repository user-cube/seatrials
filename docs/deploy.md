# Deploy

The build writes static files to `dist/`, so any static host works. Choose one address and keep it: progress is saved in the browser for each address, so people who move to a new one have to export and import it.

## Set your addresses

If you publish your own copy, change `src/config.ts` first:

- `SITE` is the published site. Shared links need it for their picture.
- `REPO` is the repository. It gets the problem reports as issues.
- `VIDEOS` is where the videos are. You can keep this address, or use your own bucket and change it in `public/_headers` too.

## Cloudflare Pages (recommended)

1. Connect the repository.
2. Set the build command to `npm run build` and the output directory to `dist`.
3. Add your domain under Custom domains.

Cloudflare reads the version of Node.js from `.node-version`, like the workflows.

Security headers are in `public/_headers`.

## GitHub Pages

1. Choose "GitHub Actions" in Settings > Pages.
2. Run the workflow "Publish to GitHub Pages" in the Actions tab.

The security headers do not apply there.

## Addresses of the pages

Each page has its own address, title and picture, so people can share only what they want: `/` to choose an exam, `/kcna`, `/kcna-mocks`, `/kcna-topics`, `/kcna-notes`, `/kcna-reference` and `/kcna-exam`. Each topic of the notes has one too, from the name of its file: `/kcna-notes-storage`. If you rename the file, the old address stops working. The build writes one HTML file for each, a `sitemap.xml` and a `robots.txt`: see `scripts/pages.ts`. Each file also has the text of its page in `<noscript>`, for search engines that do not run JavaScript: see `scripts/outline.ts`.

Addresses that do not exist get `404.html`, which the build makes from `scripts/404.template.html`. Its links start at the path in `SITE`.
