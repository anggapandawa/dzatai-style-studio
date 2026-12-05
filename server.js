// DzatAi Style Studio — server
// Zero-dependency Node.js server (Node 18+).
// Serves the frontend and proxies the Clothsy AI try-on API.
// The API key NEVER leaves the server: it is read from the environment
// (CLOTHSY_API_KEY) and only ever sent to api.clothsyai.fabricvton.com.
//
// API docs: https://clothsyai.fabricvton.com/docs/api/
//   Base URL: https://api.clothsyai.fabricvton.com/api/v1
//   Auth:     Authorization: Bearer <key> on every request
//   Flow:     POST /images (optional upload) -> POST /tryons
//             -> poll GET /tryons/{id} until success/failed
//   Cost:     1 credit per finished try-on (failed try-ons refunded)
//
// DEMO MODE: if CLOTHSY_API_KEY is not set, /api/tryon answers with a
// clearly labelled demo response (the shopper's own photo, flagged
// demo:true). It never pretends to be a real Clothsy result. This lets
// the UI be tested end to end before the hackathon key arrives.

import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.PORT || 3000);
const API_KEY = (process.env.CLOTHSY_API_KEY || "").trim();
const CLOTHSY_BASE = "https://api.clothsyai.fabricvton.com/api/v1";
const PUBLIC_DIR = join(fileURLToPath(import.meta.url), "..", "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > maxBytes) {
        reject(new Error("Body too large (max 8 MB)"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf-8") || "{}"));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

// ---------------------------------------------------------------- Clothsy ---

/** Upload raw image bytes, return the img_… id (valid 24h). */
async function clothsyUploadImage(buffer, contentType) {
  const form = new FormData();
  form.append("file", new Blob([buffer], { type: contentType }), "photo.jpg");
  const res = await fetch(`${CLOTHSY_BASE}/images`, {
    method: "POST",
    headers: { Authorization: `Bearer ${API_KEY}` },
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Image upload failed (HTTP ${res.status})`);
  }
  return data.id;
}

/** Start a try-on, return its id. */
async function clothsyStartTryon(person, garment, title) {
  const res = await fetch(`${CLOTHSY_BASE}/tryons`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ person, garment, title, consent: true }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Try-on failed to start (HTTP ${res.status})`);
  }
  return data.id;
}

/** Poll until the try-on finishes (success/failed) or times out. */
async function clothsyPollTryon(id, timeoutMs = 100_000) {
  const started = Date.now();
  for (;;) {
    const res = await fetch(`${CLOTHSY_BASE}/tryons/${id}`, {
      headers: { Authorization: `Bearer ${API_KEY}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Try-on lookup failed (HTTP ${res.status})`);
    }
    if (data.status === "success") return data;
    if (data.status === "failed") {
      throw new Error(data.error || "Clothsy could not generate this try-on");
    }
    if (Date.now() - started > timeoutMs) {
      throw new Error("Try-on timed out — please try again");
    }
    await sleep(2500);
  }
}

function dataUrlToBuffer(dataUrl) {
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/i.exec(dataUrl || "");
  if (!m) throw new Error("Photo must be a JPEG/PNG data URL");
  return { buffer: Buffer.from(m[2], "base64"), contentType: m[1] };
}

async function handleTryon(body) {
  const { personImage, garmentUrl, garmentImage, title } = body || {};
  if (!personImage) throw new Error("personImage is required");
  if (!garmentUrl && !garmentImage) {
    throw new Error("garmentUrl or garmentImage is required");
  }
  if (!title) throw new Error("title is required");
  if (body.consent !== true) {
    throw new Error("Consent is required: the shopper must agree to photo processing");
  }

  // ---- Demo mode: no key configured. Honest placeholder, never a fake result.
  if (!API_KEY) {
    await sleep(2500);
    return {
      mode: "demo",
      demo: true,
      resultUrl: personImage,
      tryonId: null,
      note: "Demo mode — no Clothsy API key configured. Set CLOTHSY_API_KEY for a real try-on.",
    };
  }

  // ---- Live mode: real Clothsy calls, server-side only.
  const { buffer, contentType } = dataUrlToBuffer(personImage);
  if (buffer.length > 4 * 1024 * 1024) {
    throw new Error("Photo is over the 4 MB limit");
  }
  const personId = await clothsyUploadImage(buffer, contentType);

  let garment;
  if (garmentImage) {
    const g = dataUrlToBuffer(garmentImage);
    if (g.buffer.length > 4 * 1024 * 1024) {
      throw new Error("Garment image is over the 4 MB limit");
    }
    garment = { imageId: await clothsyUploadImage(g.buffer, g.contentType) };
  } else {
    garment = { url: garmentUrl };
  }

  const tryonId = await clothsyStartTryon({ imageId: personId }, garment, title);
  const done = await clothsyPollTryon(tryonId);
  return {
    mode: "live",
    demo: false,
    resultUrl: done.resultUrl,
    tryonId,
    note: "Generated with the Clothsy AI try-on API.",
  };
}

// ------------------------------------------------------------------ HTTP ---

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const path = url.pathname;

    if (path === "/api/health") {
      return sendJson(res, 200, { ok: true, mode: API_KEY ? "live" : "demo" });
    }

    if (path === "/api/status") {
      return sendJson(res, 200, {
        keyConfigured: Boolean(API_KEY),
        mode: API_KEY ? "live" : "demo",
        note: API_KEY
          ? "Live mode — try-ons call the Clothsy AI try-on API."
          : "Demo mode — set CLOTHSY_API_KEY for real try-ons.",
      });
    }

    if (path === "/api/tryon" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await handleTryon(body);
      return sendJson(res, 200, result);
    }

    if (req.method === "GET") {
      const filePath = normalize(
        join(PUBLIC_DIR, path === "/" ? "index.html" : path)
      );
      if (!filePath.startsWith(PUBLIC_DIR)) {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      try {
        const data = await readFile(filePath);
        res.writeHead(200, {
          "content-type": MIME[extname(filePath)] || "application/octet-stream",
        });
        return res.end(data);
      } catch {
        return sendJson(res, 404, { error: "Not found" });
      }
    }

    return sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    // Never leak stack traces or key material to the client.
    console.error("[server]", err.message);
    return sendJson(res, 400, { error: err.message || "Request failed" });
  }
});

server.listen(PORT, () => {
  console.log(
    `DzatAi Style Studio running at http://localhost:${PORT} ` +
      `(mode: ${API_KEY ? "live" : "demo — set CLOTHSY_API_KEY for real try-ons"})`
  );
});
