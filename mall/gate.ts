// MALL – åtkomstvakt (edge-funktion). Byt rubrik till projektets namn.
// Gatar ALLT innehåll på sidan bakom en delad kod. När rätt kod angetts
// sätts en signerad "kom-ihåg"-cookie som gäller i 1 år, så varje enhet
// bara frågar en gång. Körs på Netlifys servrar – koden/hemligheten når
// aldrig besökarens webbläsare.

const PASSWORD = Deno.env.get("SAJT_LOSEN") ?? "";   // sätts som miljövariabel i Netlify
const SECRET_FALLBACK = "byt-mig-till-en-lang-slumpstrang";
const SECRET = Deno.env.get("SAJT_HEMLIGHET") ?? SECRET_FALLBACK;
const COOKIE = "gm_auth";
const MAX_AGE = 31536000; // 1 år i sekunder
const AUTH_PATH = "/__gate"; // dit inloggningsformuläret postar

const enc = new TextEncoder();

// Lösenord med å/ä/ö kan komma i olika Unicode-form från olika tangentbord.
function normLosen(v: string): string { return (v || "").normalize("NFC").trim(); }

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  // base64url utan padding
  let bin = "";
  const bytes = new Uint8Array(sig);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function makeToken(): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const base = "v1." + exp;
  return base + "." + (await hmac(base));
}

async function tokenValid(tok: string | undefined): Promise<boolean> {
  if (!tok) return false;
  const parts = tok.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const exp = parseInt(parts[1], 10);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmac("v1." + parts[1]);
  return constantTimeEqual(expected, parts[2]);
}

function readCookie(request: Request, name: string): string | undefined {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(/;\s*/)) {
    const eq = part.indexOf("=");
    if (eq > 0 && part.slice(0, eq) === name) {
      return decodeURIComponent(part.slice(eq + 1));
    }
  }
  return undefined;
}

function safeRedirect(target: string | null): string {
  // tillåt bara interna sökvägar (skydd mot öppen redirect)
  if (target && target.startsWith("/") && !target.startsWith("//")) return target;
  return "/";
}

function loginPage(opts: { error?: boolean; redirect: string }): Response {
  const err = opts.error
    ? `<p class="err">Fel kod – försök igen.</p>`
    : "";
  const redirectAttr = opts.redirect
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
  const html = `<!doctype html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>God Man</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100svh; display: grid; place-items: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background: #0f1115; color: #f3f4f6; padding: 24px;
  }
  .card {
    width: 100%; max-width: 380px; background: #1a1d24; border: 1px solid #2a2f3a;
    border-radius: 18px; padding: 32px 26px; box-shadow: 0 20px 60px rgba(0,0,0,.45); text-align: center;
  }
  .logo { font-size: 34px; margin-bottom: 6px; }
  h1 { font-size: 20px; margin: 0 0 4px; font-weight: 650; letter-spacing: .2px; }
  .sub { font-size: 14px; color: #9aa3b2; margin: 0 0 22px; }
  label { display:block; text-align:left; font-size:13px; color:#9aa3b2; margin:0 0 6px 2px; }
  #code {
    width: 100%; font-size: 16px; padding: 13px 14px; border-radius: 12px;
    border: 1px solid #343a46; background: #0f1115; color: #f3f4f6; outline: none;
  }
  #code:focus { border-color: #5b8cff; box-shadow: 0 0 0 3px rgba(91,140,255,.25); }
  .toggle {
    display: block; width: auto; margin: 10px 2px 0 auto; padding: 4px 2px;
    background: transparent; border: 0; color: #9aa3b2; font-size: 13px; font-weight: 600; cursor: pointer;
  }
  .toggle:hover { color: #cdd3dd; }
  button {
    width: 100%; margin-top: 16px; font-size: 16px; font-weight: 600; padding: 13px 14px;
    border: 0; border-radius: 12px; background: #5b8cff; color: #fff; cursor: pointer;
  }
  button:active { transform: translateY(1px); }
  .err { color: #ff8a8a; font-size: 13px; margin: 14px 0 0; }
  .hint { color: #6b7280; font-size: 12px; margin: 18px 0 0; }
</style>
</head>
<body>
  <form class="card" method="POST" action="${AUTH_PATH}">
    <div class="logo">🎬</div>
    <h1>God Man</h1>
    <p class="sub">Ange koden för att komma in</p>
    <label for="code">Kod</label>
    <input id="code" name="code" type="password" autocomplete="current-password" autofocus required>
    <button type="button" class="toggle" id="toggle" aria-pressed="false">Visa koden</button>
    <input type="hidden" name="redirect" value="${redirectAttr}">
    <button type="submit">Lås upp</button>
    ${err}
    <p class="hint">Enheten kommer ihåg dig – du behöver bara göra detta en gång.</p>
  </form>
  <script>
  (function(){
    var i=document.getElementById('code'), t=document.getElementById('toggle');
    if(i&&t){t.addEventListener('click',function(){
      var show=i.type==='password'; i.type=show?'text':'password';
      t.textContent=show?'Dölj koden':'Visa koden'; t.setAttribute('aria-pressed', show?'true':'false'); i.focus();
    });}
  })();
  </script>
</body>
</html>`;
  return new Response(html, {
    status: opts.error ? 401 : 401,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export default async (request: Request, context: any) => {
  const url = new URL(request.url);

  // Saknas lösenordet är sajten felkonfigurerad – svara begripligt i stället för att
  // släppa in alla. Sätt SAJT_LOSEN i Netlify och publicera om.
  if (!PASSWORD) {
    return new Response("Sajten är inte färdig: miljövariabeln SAJT_LOSEN saknas.", {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  // 1) Inloggningsformulärets POST
  if (request.method === "POST" && url.pathname === AUTH_PATH) {
    let code = "";
    let redirect = "/";
    try {
      const form = await request.formData();
      code = String(form.get("code") || "");
      redirect = safeRedirect(String(form.get("redirect") || "/"));
    } catch (_) { /* tom/ogiltig body */ }

    if (constantTimeEqual(normLosen(code), normLosen(PASSWORD))) {
      const tok = await makeToken();
      return new Response(null, {
        status: 303,
        headers: {
          "location": redirect,
          "set-cookie":
            `${COOKIE}=${tok}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
          "cache-control": "no-store",
        },
      });
    }
    return loginPage({ error: true, redirect });
  }

  // 2) Har enheten en giltig kom-ihåg-cookie? Släpp då igenom till innehållet.
  const tok = readCookie(request, COOKIE);
  if (await tokenValid(tok)) {
    return context.next();
  }

  // 3) Annars: visa inloggningssidan (för alla sökvägar)
  return loginPage({ error: false, redirect: url.pathname + url.search });
};

export const config = { path: "/*" };
