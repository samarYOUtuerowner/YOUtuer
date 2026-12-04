# ITuer

A YouTube-inspired video browsing demo with a hand-drawn orange logo. The app is a static site: open `index.html` directly or run a local server with `python3 -m http.server 4173`.

## Publishing

GitHub Pages deploys the site on pushes to `main` using `.github/workflows/pages.yml`. The custom domain is:

`https://samarveer.git.67.io/`

Configure DNS for `samarveer.git.67.io` with a CNAME pointing to `samaryoutuerowner.github.io`. GitHub Pages must also have this custom domain enabled in the repository settings.