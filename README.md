# FLYWISE website

## GitHub Pages upload
Upload `index.html`, `app.js`, and `theme.css` to the root of your GitHub repository
(or extract this ZIP and upload the three files together).

Keep all three files in the same folder. The HTML uses relative paths for the
stylesheet and JavaScript so it works on GitHub Pages project URLs as well as
custom domains.

In your repository, open **Settings → Pages**, select **Deploy from a branch**,
choose your publishing branch (usually `main`) and folder (`/(root)`), then save.

Note: aircraft setup and calculation data are stored in the visitor's browser
using local storage; this package does not add a server or shared database.
