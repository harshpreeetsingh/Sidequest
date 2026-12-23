# Sidequest

An illustrated adventure board for solo outings and same-device co-op.

![Desktop preview](preview.png)

Open index.html in a browser or serve with python3 -m http.server 8080 --bind 127.0.0.1. Choose a pin, complete a mission in real life and stamp the shared journal. Two stamps reveal a hidden sixth mission. Earn a crew level every 300 XP.

The map is fictional. No GPS, real-time tracking or online matchmaking. Only enter names with permission. Journal entries live in this browser. Clearing site data removes them.

## Browser checks

With Node 24, Chrome and Playwright available, run node browser.cjs. Requires Python 3 for a temporary loopback web server.

Use Remove stamp in the journal to undo a mission and its XP. Reload after editing in another tab to avoid overwriting a newer journal. Run npm ci and npm test with Chrome installed.
