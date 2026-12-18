# R Mayank Sen · Lakeside

A static portfolio with a 3D project gallery, a rotatable tabby and two interactive examples. The renderer draws voxel geometry into a pixel buffer with an orthographic camera and per-pixel depth testing. The site has no runtime packages or build step.

## Run locally

Extract the archive. Open a terminal in the folder containing this README and run one of these commands with Python 3.

**Windows**

```powershell
py secure_server.py
```

**macOS or Linux**

```sh
python3 secure_server.py
```

Open [the local site](http://127.0.0.1:8000/). Use Ctrl+C to stop the server. Opening the HTML directly from disk can trigger browser restrictions on fonts or integrity checks.

## Explore

- Choose **3D gallery** in Selected projects to explore the models.
- Drag to rotate and tilt. Pinch, scroll over the model, or use the zoom buttons. Reset restores the starting view.
- Select a thumbnail or use the previous and next buttons. Focus the model to use arrow keys for rotation, plus and minus for zoom, and Home to reset. Page Up and Page Down change projects. Escape closes the current dialog.
- Pause stops the gallery animation. The page also respects the device’s reduced-motion preference. Audio starts only when you turn it on.
- Open SentinelAI or ShadowSig and choose **View project** to try the local simulations. The values and signers are illustrative. No trading, signing, proof generation or wallet access takes place.

## Edit the site

- `dist/index.html` holds project summaries, skills, experience, community and contact details.
- `dist/site.js` holds longer project descriptions, demo destinations, sample interactions, navigation and audio.
- `dist/worlds.js` builds the landscapes, exhibits and controls. Keep its project order aligned with the eight entries marked `data-id` in the HTML.
- `dist/voxel.js` is the 3D renderer. `dist/island.js` builds the tabby and `dist/leaves.js` handles the drifting leaves.
- `dist/style.css` and `dist/gallery.css` define the layouts. The custom pixel font covers the current headings. DM Sans and its license are in `dist/assets`.

After changing scripts or CSS, run `py refresh_integrity.py` on Windows or `python3 refresh_integrity.py` on macOS or Linux. This updates SHA-384 integrity values in the HTML and regenerates the optional response headers. Run `py check_site.py` or `python3 check_site.py` for the static checks.

## Deployment and privacy

Serve only the contents of `dist` over HTTPS. The included page policy allows local scripts, images, fonts and styles. It blocks inline handlers, background connections, frames, plug-ins and form submissions. Scripts and stylesheets have integrity checks. Disable any hosting option that rewrites their bytes or injects scripts. There is no application database or analytics. External links open separate websites with their own policies.

The generated `dist/_headers` file supplies response headers on compatible static hosts. On other hosts configure equivalent headers in the web server. Enable HTTPS and HSTS at your hosting provider. The included Python server binds to localhost only and is intended for local testing. Its framing restrictions require a standalone page. Check the actual response headers after deploying.

The original PDF includes contact information, including the phone number. Review it before making a copy public. Private access depends on the host’s authentication settings. The ZIP contains the files themselves, including the résumé, and carries no access restrictions. The robots directive requests that crawlers skip the page. Adjust it if you choose to launch publicly and want search indexing.


## Community and contacts

The nine photos are local copies from posts by @r_mayank_sen and @99thFloorIN. Each photo in the Community section of `dist/index.html` includes its original X post URL. `dist/connect.js` handles slow scrolling to the right, touch scrolling, mouse dragging, hover, keyboard focus and reduced motion. The matching layout is in `dist/connect.css`.

**Let’s talk** opens LinkedIn, X, GitHub, Linktree and email. **Scan QR** switches to a locally stored QR that encodes a vCard with the same contact information. The original résumé is separate. If you change the contact details, regenerate the QR from the revised vCard and test it before deployment.


## Security notes

No API keys, server-side secrets, analytics or third-party runtime scripts are required. The résumé and QR contain contact information and will be readable by anyone who can access the deployed files. Set your hosting access controls deliberately. Integrity hashes detect altered assets relative to the HTML; they cannot protect a compromised host.
