# Deploying the site

The live site is <https://sl1ced1ce.github.io/portfolio-site/>. GitHub Pages serves it from the `gh-pages` branch, which holds only the built files. `main` holds the source code. Merging a pull request into `main` does **not** update the live site by itself: the built files have to be pushed to `gh-pages`, either by hand (below) or by the GitHub Actions workflow in `.github/workflows/deploy.yml`, if that has been added.

## How it fits together

| Piece | What it does |
| --- | --- |
| `npm run build` | Runs `tsc -b && vite build` and writes the site to `dist/`. `dist/` is git-ignored, so it never goes into `main`. |
| `npm run deploy` | Runs `predeploy` first (which is `npm run build`), then `gh-pages -d dist`, which commits the contents of `dist/` to the `gh-pages` branch and pushes it. |
| `vite.config.ts` → `base: "./"` | Makes asset paths relative, so the site works under the `/portfolio-site/` sub-path. |
| GitHub Pages (repo **Settings → Pages**) | Source is "Deploy from a branch", branch `gh-pages`, folder `/ (root)`. Each push to `gh-pages` triggers the built-in **pages-build-deployment** run, which publishes the site. |

## Deploying by hand

You need Node.js (the same major version as CI, 22 or newer works), and git set up so you can push to this repository.

1. **Get the latest `main`.**

   ```sh
   git checkout main
   git pull origin main
   ```

   Only deploy from an up-to-date `main`, so the live site matches what has been merged. Deploying from a feature branch publishes unmerged work.

2. **Install exactly the locked dependencies.**

   ```sh
   npm ci
   ```

   `npm ci` installs what `package-lock.json` says, so your build matches everyone else's.

3. **(Optional) Check the build locally before publishing.**

   ```sh
   npm run build
   npm run preview
   ```

   Open the URL `vite preview` prints and click through the site. Stop it with `Ctrl+C`.

4. **Deploy.**

   ```sh
   npm run deploy
   ```

   This builds the site again and pushes `dist/` to `gh-pages`. A successful run ends with `Published`.

5. **Watch GitHub publish it.** Open the repo's **Actions** tab. A run named **pages-build-deployment** starts within a few seconds and usually finishes in under a minute.

6. **Check the live site.** Open <https://sl1ced1ce.github.io/portfolio-site/> and hard-refresh (`Ctrl+Shift+R`, or `Cmd+Shift+R` on a Mac), since the browser may have cached the old version.

## Rolling back

`gh-pages` keeps a commit for every deploy. To go back to an earlier version, either:

- check out the older commit on `main`, then run `npm ci` and `npm run deploy` from there, or
- revert the bad change on `main` through a pull request and deploy again.

## Troubleshooting

- **`npm run deploy` fails with an authentication or permission error.** Your local git can't push to GitHub. Check that `git push` works on a test branch first.
- **The deploy succeeded but the site hasn't changed.** Wait for the **pages-build-deployment** run to finish, then hard-refresh. If it is still old, confirm the newest commit on the `gh-pages` branch has today's date.
- **The site loads but is blank, or images are missing.** Check the browser console for 404s. Files in `public/` should be referenced by relative paths (for example `images/project.webp`, not `/images/project.webp`), because the site lives under `/portfolio-site/`.
- **`gh-pages` complains about a stale cache.** Delete `node_modules/.cache/gh-pages` and run `npm run deploy` again.
