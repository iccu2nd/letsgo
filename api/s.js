// Halaman tautan bagikan: koyami.web.id/s/<id>
const API = process.env.API_BASE_URL || 'https://koyami12.up.railway.app/'
const APK_URL = 'https://github.com/rezoraid/koyami-updates/releases/latest/download/koyami.apk'
const ID = /^[a-z0-9_-]{2,20}:[^\s/\\?#]{1,300}$/i

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

function page(id, title, cover) {
  const app = `koyami://series/${encodeURIComponent(id)}`
  const image = /^https?:\/\//.test(cover) ? cover : ''
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(title)} · Koyami</title>
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="Baca di Koyami">
${image ? `<meta property="og:image" content="${esc(image)}">` : ''}
<style>
@font-face{font-family:KoyamiPoppins;src:url(/fonts/koyami.ttf) format('truetype');font-weight:100 900;font-display:swap}
*{box-sizing:border-box;margin:0}
body{min-height:100vh;display:grid;place-items:center;background:#000;color:#ededef;font-family:KoyamiPoppins,system-ui,sans-serif;text-align:center}
main{width:100%;max-width:360px;padding:32px 24px}
img{display:block;width:190px;max-width:100%;aspect-ratio:3/4;object-fit:cover;margin:0 auto 20px;border-radius:16px;border:1px solid #262628}
h1{font-size:19px;line-height:1.4;overflow-wrap:anywhere}
p{margin-top:4px;color:#9a9a9f;font-size:13px}
.actions{display:grid;gap:10px;margin-top:24px}
a{display:block;border-radius:99px;padding:13px;text-decoration:none;font-size:15px;font-weight:700;color:#ededef;border:1px solid #2a2a2a}
a.main{background:#ededef;color:#000;border-color:#ededef}
a.get{background:#25d366;color:#000;border-color:#25d366}
a.home{border:0;padding:6px;color:#9a9a9f;font-size:13px;font-weight:400}
</style>
</head>
<body>
<main>
${image ? `<img src="${esc(image)}" alt="" onerror="this.remove()">` : ''}
<h1>${esc(title)}</h1>
<p>Baca di Koyami</p>
<div class="actions">
<a class="main" id="open" href="${esc(app)}">Buka di Koyami</a>
<a class="get" href="${APK_URL}">Unduh APK</a>
<a class="home" href="/">Kunjungi beranda web</a>
</div>
</main>
<script>
if (/Android/i.test(navigator.userAgent)) {
  var a = document.getElementById('open')
  var fallback = location.origin + location.pathname + '?web=1'
  a.href = 'intent://' + a.getAttribute('href').slice('koyami://'.length) + '#Intent;scheme=koyami;package=id.koyami.app;S.browser_fallback_url=' + encodeURIComponent(fallback) + ';end'
  if (!/[?&]web=1/.test(location.search)) location.replace(a.href)
}
</script>
</body>
</html>`
}

export default async function handler(req, res) {
  const id = String(req.query.id ?? '')
  let data = null
  if (ID.test(id)) {
    try {
      const r = await fetch(new URL(`v1/series/${encodeURIComponent(id)}`, API), { signal: AbortSignal.timeout(8000) })
      if (r.ok) data = (await r.json()).data
    } catch {}
  }
  res.statusCode = data ? 200 : 404
  res.setHeader('content-type', 'text/html; charset=utf-8')
  res.setHeader('cache-control', data ? 'public, s-maxage=300' : 'no-store')
  // Saat API gagal, tombol tetap tampil supaya komiknya masih bisa dibuka di app.
  res.end(page(id, data?.title || 'Komik di Koyami', data?.cover || ''))
}
