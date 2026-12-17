# Mahmoud AbdElaal — 2026 Year in Review

An interactive, Spotify Wrapped-style **2026 Year in Review** web app built for the **Handshake 2026 Year in Review Challenge**. Designed with a zero-build HTML5, CSS3, and Vanilla JavaScript architecture for instant deployment on GitHub Pages.

## Highlights

- **6 Interactive Story Slides**: Intro Hero, By The Numbers (with count-up animations), Top Milestones, Creative & Technical Range, 2026 Archetype (*The Precision Builder*), and a Shareable Signature Card with desktop 3D tilt.
- **Multi-Modal Navigation**: Tap left/right edges, swipe on mobile touchscreens, press `ArrowLeft` / `ArrowRight` (`Home` / `End`), jump via top progress segments, or use the footer controls.
- **Share & Connect**: One-click **Copy LinkedIn Summary** with clipboard fallback and toast feedback, **Replay 2026**, and direct links to LinkedIn, GitHub, and Email.
- **Accessible & Responsive**: Full `100dvh` mobile experience (`375×812`+), centered `440px` vertical story frame on desktop, ARIA carousel semantics, `:focus-visible` outlines, and `prefers-reduced-motion` support.
- **SEO & Link Previews**: Complete Open Graph and Twitter Card metadata for clean link cards on LinkedIn and Handshake.

## Tech Stack

- **HTML5** (`index.html`)
- **CSS3** (`styles.css` — CSS custom properties, glassmorphism, fluid keyframes)
- **Vanilla JavaScript** (`app.js` — zero dependencies, zero build step)
- **Typography**: `Syne` + `Space Grotesk` via Google Fonts

## Local Preview

Run any static server from the project root:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Deploy to GitHub Pages

1. Push `index.html`, `styles.css`, `app.js`, and `README.md` to your GitHub repository (e.g., `2026-year-in-review`).
2. Open your repository on GitHub and navigate to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select your default branch (`main`) and folder **`/ (root)`**, then click **Save**.
5. Wait ~1 minute for deployment to finish, then visit:
   `https://mahmoud-abd-elaal.github.io/<repo-name>/`

All asset paths (`./styles.css`, `./app.js`) are relative, so the site works cleanly under any repository subpath.
