# Aayush Kumar Yadav — Portfolio

A responsive personal portfolio built with HTML, local CSS and vanilla JavaScript. The site has zero runtime CDN dependencies and is hardened for static hosting on GitHub Pages.

## Features

- Dark/light theme and accent-colour controls with validated `localStorage` persistence
- Smooth GPU-composited motion (scroll progress bar, staggered hero entrance, scroll reveal, ambient glow, smooth mobile menu and Back-to-Top button) with `prefers-reduced-motion` support
- **Frameworks & Ecosystem** section with a continuous CSS marquee and filterable cards (Web & Mobile, AI & ML, Security & Infra)
- Filterable Projects section with Problem/Solution highlights and tech stack badges
- Education timeline plus **Workshops & Training**
- Accessible certification cards with a validated lightbox image preview for the available certificate, plus Honors & Programs
- Contact details and a sanitized form that prepares encoded `mailto:` and Gmail compose links
- Strict Content Security Policy (`script-src 'self'`, `style-src 'self'`), referrer policy, `rel="noopener noreferrer"` on external tabs, and RFC 9116 `.well-known/security.txt`

## Repository contents

- `index.html`: portfolio content, metadata, CSP headers, and structure
- `css/style.css`: theme variables, smooth animations, marquee, responsive layout, and local utility styles
- `js/script.js`: XSS-safe rendering and interactions (themes, marquee, filters, scroll reveal, certificate modal, contact form)
- `assets/`: profile and certificate images
- `Resume-Aayush.pdf`: latest resume PDF linked from the hero section
- `.well-known/security.txt`: RFC 9116 vulnerability disclosure contact

## Run locally

Open the repository folder in VS Code and use Live Server, or open `index.html` in a browser. No build step or external assets are required.

## Update content

- Edit portfolio sections in `index.html`.
- Edit frameworks in `FRAMEWORKS` and certificate cards in `CERTIFICATES` inside `js/script.js`. Add an `image` path only when the matching file exists in `assets/certificates/`.
- Replace `Resume-Aayush.pdf` with the latest resume using the same filename to keep the download link current.
