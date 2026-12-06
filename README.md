# Nafisha Anjum — portfolio

Personal research portfolio for Nafisha Anjum, AI researcher in trustworthy machine learning.

Plain HTML, CSS and JavaScript. No build step and no dependencies apart from Google Fonts.

## Files

- `index.html` holds all the content: about, research, publications, timeline, skills and contact.
- `styles.css` holds the design tokens (colors, type scale) at the top, then the layout.
- `main.js` runs the hero network animation, project glyphs, scroll effects and theme toggle. Profile links are in the `LINKS` list at the top.

## Publish with GitHub Pages

1. Create a public repository named **`naanjum.github.io`** on GitHub.
2. Upload these files to the root of the repository, or push them:
   ```bash
   git remote add origin https://github.com/naanjum/naanjum.github.io.git
   git branch -M main
   git push -u origin main
   ```
3. In the repository, open **Settings → Pages**, set the source to **Deploy from a branch**, and choose `main` and `/ (root)`.
4. After a minute or two the site is live at **https://naanjum.github.io**.

If you use a different repository name, such as `portfolio`, the address becomes `https://naanjum.github.io/portfolio/`.

## Preview locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Accessibility

- Works with keyboard only, and focus is always visible.
- If the visitor has reduced motion turned on, animations are replaced with a still frame.
- Light and dark themes. The site follows the system setting until the visitor picks one.
