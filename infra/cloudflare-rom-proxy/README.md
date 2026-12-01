# Cloudflare R2 Asset Proxy Worker

This Cloudflare Worker serves the portfolio's ~733 MB of game assets (`roms/`, `games/`, `bios/`) from a **Cloudflare R2 Standard** bucket while preserving folder structure, MIME types, caching, CORS, and HTTP `206` byte-range requests.

## Features

- Preserves object keys matching `public/` structure (`roms/...`, `games/...`, `bios/...`)
- HTTP byte-range streaming (`Range` -> `206 Partial Content` + `Content-Range` + `Accept-Ranges: bytes`)
- Accurate MIME types (`text/html`, `application/javascript`, `text/css`, `application/json`, `application/wasm`, `image/*`, `audio/*`, and `application/octet-stream` for ROM/disk binaries)
- Edge & browser caching (`Cache-Control: public, max-age=31536000, immutable` for binary ROMs/WASM/media, `max-age=3600` for HTML/JS/CSS/JSON) + `ETag` / `304 Not Modified` to minimize free-tier R2 Class B operations
- CORS headers for `GET`, `HEAD`, and `OPTIONS` (including `Range` and `Content-Range`)

## Deploy Steps

1. Create a **Cloudflare R2** bucket named `portfolio-roms` (Standard storage class, free tier: 10 GB storage, 10M Class B reads/mo, zero egress).
2. Upload local `public/roms/`, `public/games/`, and `public/bios/` preserving their folder prefixes:
   - `roms/...`
   - `games/...`
   - `bios/...`
3. Update `wrangler.toml` if you choose a different bucket name.
4. Deploy the Worker:
   ```bash
   npx wrangler deploy
   ```
5. Set `VITE_R2_ASSETS_URL` (or `VITE_ROM_PROXY_URL`) in Vercel Environment Variables to your Worker URL (`https://portfolio-rom-proxy.<your-subdomain>.workers.dev`) or direct R2 public URL (`https://pub-<id>.r2.dev`, with `r2-cors.json` applied).
