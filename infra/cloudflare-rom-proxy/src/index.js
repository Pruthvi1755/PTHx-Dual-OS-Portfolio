const MIME_TYPES = {
  html: 'text/html; charset=utf-8',
  htm: 'text/html; charset=utf-8',
  js: 'application/javascript; charset=utf-8',
  mjs: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8',
  wasm: 'application/wasm',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
};

const IMMUTABLE_EXTENSIONS = new Set([
  'gba',
  'n64',
  'z64',
  'v64',
  'nes',
  'bin',
  'cue',
  'iso',
  'chd',
  'pbp',
  'pk3',
  'pak',
  'wasm',
  'data',
  'jsdos',
  'sbk',
  'bds',
  'zip',
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'svg',
  'ico',
  'mp3',
  'wav',
  'ogg',
]);

function getExtension(key) {
  const cleanKey = key.split('?')[0].split('#')[0];
  const dotIndex = cleanKey.lastIndexOf('.');
  if (dotIndex === -1) return '';
  return cleanKey.slice(dotIndex + 1).toLowerCase();
}

function getMimeType(key) {
  const ext = getExtension(key);
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function getCacheControl(key) {
  const ext = getExtension(key);
  if (IMMUTABLE_EXTENSIONS.has(ext)) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=3600';
}

function buildCorsHeaders(request, env) {
  const allowedOrigin = env.ALLOWED_ORIGIN || '*';
  const requestOrigin = request.headers.get('Origin');
  const origin =
    allowedOrigin === '*'
      ? '*'
      : requestOrigin && allowedOrigin.split(',').map((s) => s.trim()).includes(requestOrigin)
        ? requestOrigin
        : allowedOrigin.split(',')[0].trim();

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Range, If-None-Match, If-Modified-Since, Content-Type',
    'Access-Control-Expose-Headers':
      'Content-Length, Content-Range, Accept-Ranges, ETag, Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

export default {
  async fetch(request, env) {
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
    }

    const url = new URL(request.url);
    const key = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    if (!key) {
      return new Response('Missing object key', { status: 400, headers: corsHeaders });
    }

    const rangeHeader = request.headers.get('range');
    const object = await env.ROM_BUCKET.get(key, {
      range: rangeHeader ? request.headers : undefined,
      onlyIf: request.headers,
    });

    if (!object) {
      return new Response(`Not Found: ${key}`, { status: 404, headers: corsHeaders });
    }

    const headers = new Headers(corsHeaders);
    if (typeof object.writeHttpMetadata === 'function') {
      object.writeHttpMetadata(headers);
    }

    const extMimeType = getMimeType(key);
    const storedContentType = object.httpMetadata?.contentType;
    headers.set(
      'Content-Type',
      storedContentType && storedContentType !== 'application/octet-stream'
        ? storedContentType
        : extMimeType,
    );
    headers.set('Cache-Control', object.httpMetadata?.cacheControl || getCacheControl(key));
    headers.set('Accept-Ranges', 'bytes');

    if (object.httpEtag) {
      headers.set('ETag', object.httpEtag);
    }

    // Conditional request matched (If-None-Match / If-Modified-Since)
    if (!('body' in object) || object.body === null) {
      return new Response(null, { status: 304, headers });
    }

    if (rangeHeader && object.range) {
      const offset = object.range.offset ?? 0;
      const length = object.range.length ?? Math.max(0, object.size - offset);
      const end = offset + length - 1;
      headers.set('Content-Range', `bytes ${offset}-${end}/${object.size}`);
      headers.set('Content-Length', String(length));

      if (request.method === 'HEAD') {
        return new Response(null, { status: 206, headers });
      }
      return new Response(object.body, { status: 206, headers });
    }

    headers.set('Content-Length', String(object.size));
    if (request.method === 'HEAD') {
      return new Response(null, { status: 200, headers });
    }

    return new Response(object.body, { status: 200, headers });
  },
};
