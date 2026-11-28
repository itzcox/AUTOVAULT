import { partSystems } from "@/features/catalog/directory";
export const dynamic = "force-static";
const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function GET() {
  const systems = partSystems
    .map(
      (group) =>
        `<details><summary>${escape(group.name)}</summary><ul>${group.parts.map((part) => `<li>${escape(part)}</li>`).join("")}</ul></details>`,
    )
    .join("");
  const html = `<!doctype html><html lang="en-GH"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline parts directory | AUTOVAULT</title><style>body{font:1rem/1.5 system-ui,sans-serif;color:#101010;margin:auto;max-width:44rem;padding:1.2rem}header{background:#101010;color:#ff6b00;font-weight:800;padding:1rem}details{border-top:1px solid #ccc;padding:.8rem 0}summary{cursor:pointer;font-weight:650}a{color:#803800}</style><header>AUTOVAULT</header><main><h1>Offline parts directory</h1><p>You can look up part names while disconnected. Reconnect to check stock, place orders or record sales.</p><p><a href="/">Try the shop again</a></p>${systems}</main></html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
    },
  });
}
