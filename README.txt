Aayush Kumar Yadav - Portfolio

Responsive portfolio built with HTML, local CSS and vanilla JavaScript. No build step or external runtime assets are required.

Run locally:
1. Open this folder in VS Code and use Live Server, or open index.html in a browser.
2. The Download Resume button links to Resume-Aayush.pdf (latest 2-page PDF).
3. Update page content in index.html, frameworks in FRAMEWORKS and certificates in CERTIFICATES inside js/script.js.

Highlights:
- Dedicated Frameworks & Ecosystem section with smooth marquee and category filters.
- Workshops & Training section under Journey.
- Smooth scroll reveals, GPU-composited progress bar, mobile menu transitions, Back-to-Top button, and reduced-motion support.

Security:
- Strict self-hosted CSP (no inline scripts/styles, no external CDNs) and referrer policy are set in index.html.
- DOM updates avoid unsafe sinks (no innerHTML/eval/inline handlers).
- External links opened in a new tab use rel="noopener noreferrer".
- .well-known/security.txt provides an RFC 9116 vulnerability disclosure contact with an Expires field.
