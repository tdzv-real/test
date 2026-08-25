import { createFileRoute } from "@tanstack/react-router";

const ALLOWED = /(^|\.)duckduckgo\.com$/;

const SKIN = `
<style>
  *{box-sizing:border-box}
  body{margin:0;padding:16px 18px 28px;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;
    background:#0b0b0b;color:#e9e9e9;font-size:13px;line-height:1.55}
  img,svg,.logo,#logo,.header,.header__logo-wrap,form,input[type=submit]{}
  table{border-collapse:collapse;width:100%;max-width:100%}
  td{padding:2px 4px;vertical-align:top;word-break:break-word}
  tr.result-sponsored,.badge--ad{display:none}
  a{color:#fff;text-decoration:none}
  a:hover{text-decoration:underline}
  a.result-link{font-size:14px;font-weight:500}
  .result-snippet{color:#a8a8a8}
  .link-text{color:#7fb98a;font-size:11px}
  .filters,.filter,.nav-link,.next_form{margin-top:14px}
  input,select,button{background:#161616;color:#eee;border:1px solid #2b2b2b;border-radius:8px;padding:6px 10px;font:inherit}
  hr{border:0;border-top:1px solid #1e1e1e;margin:10px 0}
</style>`;

function search(q: string) {
  const u = new URL("https://lite.duckduckgo.com/lite/");
  u.searchParams.set("q", q);
  return u;
}

async function render(upstream: URL) {
  const res = await fetch(upstream.toString(), {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
      accept: "text/html",
    },
  });

  let html = await res.text();

  // drop upstream chrome we do not want inside the OS window
  html = html.replace(/<link[^>]+rel=["']?stylesheet[^>]*>/gi, "");
  html = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  html = html.replace(/<form[^>]*>[\s\S]*?<\/form>/i, "");
  html = html.replace(/<img[^>]*>/gi, "");

  // route duckduckgo links back through the proxy, send everything else to a new tab
  html = html.replace(/href=["'](https?:\/\/[^"']+)["']/gi, (m, href: string) => {
    try {
      return ALLOWED.test(new URL(href).hostname)
        ? `href="/api/public/proxy?url=${encodeURIComponent(href)}"`
        : `href="${href}" target="_blank" rel="noreferrer"`;
    } catch {
      return m;
    }
  });
  html = html.replace(/href=["']\/\/([^"']+)["']/gi, (m, rest: string) => {
    const href = `https://${rest}`;
    return ALLOWED.test(new URL(href).hostname)
      ? `href="/api/public/proxy?url=${encodeURIComponent(href)}"`
      : `href="${href}" target="_blank" rel="noreferrer"`;
  });

  // keep only the tables that actually hold results, drop upstream header chrome
  const tables = html.match(/<table[\s\S]*?<\/table>/gi) ?? [];
  const results = tables.filter((t) => /result-link|result-snippet/i.test(t));
  const next = /<input[^>]+value=["']Next Page[^>]*>/i.test(html)
    ? `<form method="post" action="/api/public/proxy"><input type="hidden" name="q" value="${
        upstream.searchParams.get("q") ?? ""
      }"></form>`
    : "";
  const body = results.length
    ? results.join("\n")
    : `<p style="color:#888">No results.</p>`;
  html = `<!doctype html><html><head><meta charset="utf-8">${SKIN}</head><body>${body}${next}</body></html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

/** Minimal read-only proxy for the DuckDuckGo lite endpoint so it can be framed. */
export const Route = createFileRoute("/api/public/proxy")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const target = url.searchParams.get("url");
        if (target) {
          let upstream: URL;
          try {
            upstream = new URL(target);
          } catch {
            return new Response("Bad url", { status: 400 });
          }
          if (!ALLOWED.test(upstream.hostname)) {
            return new Response("Host not allowed", { status: 403 });
          }
          return render(upstream);
        }
        return render(search(url.searchParams.get("q") ?? ""));
      },
      POST: async ({ request }) => {
        const form = await request.formData();
        return render(search(String(form.get("q") ?? "")));
      },
    },
  },
});
