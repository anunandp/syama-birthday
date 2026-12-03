# Syama's Birthday Scrapbook

A small, static birthday website made with plain HTML, CSS and JavaScript. It includes the welcome screen, birthday wishes, a friendship note, a photo wall with an accessible lightbox, and a final cake-and-confetti celebration.

No backend, database, login, build step or paid service is required to view or deploy the site.

## Preview locally

From this folder, run:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>. (Opening `index.html` directly also works, but a local server is closer to the real thing.)

## Files

```text
.
├── index.html              Page markup and all of the writing
├── style.css               Layout, colours, animation and responsive rules
├── script.js               Gallery, lightbox, menu, cake and confetti
├── images.js               Generated photo manifest (do not edit by hand)
├── favicon.svg             Small monogram favicon
├── .nojekyll               Tells GitHub Pages to serve the files as-is
├── image/
│   ├── *.jpg               Original photos (kept untouched)
│   └── optimised/          Responsive WebP copies generated from the originals
└── scripts/
    └── build_gallery.py    Photo optimiser and manifest generator
```

## Add or replace photos

1. Put JPG, JPEG, PNG or WEBP photos in `image/`. Keep the originals — the script never changes them.
2. Install Pillow once:

   ```powershell
   pip install pillow
   ```

3. Regenerate the responsive copies and `images.js`:

   ```powershell
   python scripts/build_gallery.py
   ```

4. Refresh the page. Every supported photo in `image/` is picked up automatically; no HTML editing is needed.

The script creates 480 px and 720 px WebP versions when the original is large enough, plus a tiny blurred placeholder. Photos are shown in their natural aspect ratio, so faces are never cropped by the layout.

### Photo descriptions

By default, each photo gets a neutral description ("A friendship memory from Syama's birthday scrapbook, photo 1 of 3"). To write your own, create `image/alts.json`:

```json
{
  "Screenshot_20260215-153253.WhatsApp~2.jpg": "A short, respectful description of the photo."
}
```

Use the exact file name as the key, then run `python scripts/build_gallery.py` again.

## Deploy to GitHub Pages

This folder is already a complete static site. Make **its contents** the root of a GitHub repository, then publish the root branch.

```powershell
git init
git add .
git commit -m "Add Syama's birthday scrapbook"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

Then, on GitHub:

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select the **main** branch and the **/ (root)** folder, then click **Save**.
4. Wait a minute or two. The site will appear at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

The included `.nojekyll` file is important: it stops GitHub Pages from running Jekyll and keeps the folder names and asset paths exactly as they are.

If the repository itself is named `YOUR-USERNAME.github.io`, the site will be served at `https://YOUR-USERNAME.github.io/` instead.

### Updating the site later

```powershell
git add .
git commit -m "Update photos and wishes"
git push
```

GitHub Pages redeploys automatically after each push.

## Notes

- **Privacy:** a public GitHub repository and GitHub Pages site are public. Anyone with the URL can view the photos. If you want the photos kept private, use a private repository with a Pages plan that supports private publishing, or host the folder somewhere private instead.
- **Fonts:** the page loads Fraunces, Outfit and Caveat from Google Fonts. If the visitor is offline, the site falls back to the system serif/sans-serif fonts and still works.
- **Accessibility:** the photo viewer is a native `<dialog>` with keyboard arrows, Home/End, Escape to close, and focus returned to the photo that opened it. The menu, cake button and surprise button are all keyboard operable.
- **Motion:** a header button pauses the decorative background motion, and the site respects the operating system's "reduce motion" setting.
- **Reduced data:** `image/optimised/` contains the files actually loaded by the gallery. If you replace photos, the generator removes stale WebP files for you.
