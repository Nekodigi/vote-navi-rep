#!/bin/bash
cd /vercel/share/v0-project
git add -A
git commit -m "Fix: inline Kokkai API sync logic in route files, remove sync-to-firestore dependency"
git push origin HEAD:v0/spring2026team02-4488-913d62d0
git push origin HEAD:main
