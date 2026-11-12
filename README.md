# computational-semiogenic-sentimental-neural-searching

Production-first semiogenic sentimental neural search for laptop discovery and review analysis.

---
sdk: docker
port: 7860
---

## Deploy

This repo is a single containerized Node app: Vite frontend built at build time, Express API (`server/index.js`) serving `/api/health`, `/api/search`, and the static frontend.

Build and run:

```
docker build -t semiogenic-search .
docker run -p 7860:7860 semiogenic-search
```

For Hugging Face Spaces, create a Docker Space with this repo and the app is live at the Space URL.