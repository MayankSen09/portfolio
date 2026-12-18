# R Mayank Sen | Portfolio

Extract the entire ZIP before opening index.html. Keep the assets folder next to it.
The portfolio runs as a static website. It needs no package installation, build step, or API keys.

## Preview locally

For a local web server on Windows, open a terminal in the extracted folder and run

    py -m http.server 8000 --bind 127.0.0.1

On macOS or Linux with Python 3, run

    python3 -m http.server 8000 --bind 127.0.0.1

Open http://127.0.0.1:8000 in a browser. Press Ctrl+C to stop the server.

## Editing the site

- index.html contains the biography, project cards, skills, experience, community and contact information.
- site.js contains project detail text, demo URLs, filters, navigation and audio controls.
- island.js draws the interactive 3D cat scene in the About section.
- style.css controls the colors, fonts, layout and mobile breakpoints.
- assets/ contains the artwork, fonts, font license and original resume PDF.

## Hosting

Use the folder containing index.html as the root of a static site. Review the resume and contact details before sharing it publicly. The PDF contains personal contact information.
