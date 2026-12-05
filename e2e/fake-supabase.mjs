// Stand-in for the Supabase REST and Storage endpoints the e2e suite reads.
// Started by playwright.config.ts on FAKE_SUPABASE_PORT (default 54329).
// FAKE_SUPABASE_FAIL=1 makes the pieces table answer HTTP 500.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const photo = readFileSync(path.join(here, "fixtures", "peca.jpg"));
const port = Number(process.env.FAKE_SUPABASE_PORT ?? 54329);
const fail = process.env.FAKE_SUPABASE_FAIL === "1";

// Stored oldest first on purpose: the app must sort them newest first.
const pecas = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    nome: "Bolsa de palha",
    descricao: "Bolsa de palha com alça de couro, feita à mão.",
    foto_path: "bolsa.jpg",
    created_at: "2026-01-01T10:00:00.000Z",
    updated_at: "2026-01-01T10:00:00.000Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    nome: "Boina de lã",
    descricao: "Boina de lã merino, em tons de terra.",
    foto_path: "boina.jpg",
    created_at: "2026-01-02T10:00:00.000Z",
    updated_at: "2026-01-02T10:00:00.000Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    nome: "Tapete redondo",
    descricao: "Tapete de crochê com fio de algodão.",
    foto_path: "tapete.jpg",
    created_at: "2026-01-03T10:00:00.000Z",
    updated_at: "2026-01-03T10:00:00.000Z",
  },
];

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");

  if (pathname.startsWith("/rest/v1/pecas")) {
    if (fail) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "fake failure" }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(pecas));
    return;
  }

  if (pathname.startsWith("/storage/v1/object/public/pecas/")) {
    res.writeHead(200, { "Content-Type": "image/jpeg" });
    res.end(photo);
    return;
  }

  if (pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("fake supabase");
    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(port, "127.0.0.1", () => {
  console.log(`fake supabase on http://127.0.0.1:${port}${fail ? " (failing)" : ""}`);
});
