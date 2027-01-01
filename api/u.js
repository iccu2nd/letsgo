// Halaman tautan profil: koyami.web.id/u/<id>
const API = process.env.API_BASE_URL || 'https://koyami12.up.railway.app/'
const APK_URL = 'https://github.com/rezoraid/koyami-updates/releases/latest/download/koyami.apk'
const ID = /^[1-9]\d{0,14}$/

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const num = n => Number(n || 0).toLocaleString('id-ID')

function page(id, user) {
  const name = user?.displayName || user?.username || 'Profil di Koyami'
  const avatar = user?.avatarV > 0 ? new URL(`v1/users/${id}/avatar?v=${Number(user.avatarV)}`, API).href : ''
  const desc = user ? (user.locked ? 'Akun privat di Koyami' : `Level ${num(user.level)} di Koyami`) : 'Lihat profil di Koyami'
  const badge = user?.isOwner ? 'Admin' : user?.premium ? 'Premium' : ''
  const app = `koyami.web.id/u/${esc(id)}`
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(name)} · Koyami</title>
<meta property="og:title" content="${esc(name)}">
<meta property="og:description" content="${esc(desc)}">
${avatar ? `<meta property="og:image" content="${esc(avatar)}">` : ''}
<style>
@font-face{font-family:KoyamiPoppins;src:url(/fonts/koyami.ttf) format('truetype');font-weight:100 900;font-display:swap}
*{box-sizing:border-box;margin:0}
body{min-height:100vh;display:grid;place-items:center;background:#000;color:#ededef;font-family:KoyamiPoppins,system-ui,sans-serif;text-align:center}
main{width:100%;max-width:360px;padding:32px 24px}
.ava{position:relative;width:112px;height:112px;margin:0 auto;border-radius:50%;background:#1c1c1e;display:grid;place-items:center;font-size:40px;font-weight:700;overflow:hidden}
.ava img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
h1{font-size:22px;line-height:1.3;margin-top:16px;overflow-wrap:anywhere}
.check{display:inline-grid;place-items:center;width:18px;height:18px;margin-left:6px;border-radius:50%;background:#408dfb;color:#fff;font-size:11px;vertical-align:middle}
.tags{display:flex;justify-content:center;flex-wrap:wrap;gap:5px;margin-top:10px}
.tags span{border-radius:99px;padding:3px 14px;background:#262628;font-size:12px;font-weight:700}
.bio{color:#d1d1d6;font-size:14px;line-height:1.5;margin-top:14px;white-space:pre-line;overflow-wrap:anywhere}
.stats{display:flex;margin-top:18px;padding:14px 0;border-radius:16px;background:#161618}
.stats div{flex:1}
.stats b{display:block;font-size:16px}
.stats small{color:#9a9a9f;font-size:12px}
.actions{display:grid;gap:10px;margin-top:24px}
a{display:block;border-radius:99px;padding:13px;text-decoration:none;font-size:15px;font-weight:700;color:#ededef;border:1px solid #2a2a2a}
a.main{background:#ededef;color:#000;border-color:#ededef}
a.get{background:#25d366;color:#000;border-color:#25d366}
a.home{border:0;padding:6px;color:#9a9a9f;font-size:13px;font-weight:400}
</style>
</head>
<body>
<main>
<div class="ava">${esc(Array.from(name)[0] ?? '')}${avatar ? `<img src="${esc(avatar)}" alt="" onerror="this.remove()">` : ''}</div>
<h1>${esc(name)}${user?.verified ? '<span class="check" aria-label="Terverifikasi">✓</span>' : ''}</h1>
${user ? `<div class="tags">${badge ? `<span>${badge}</span>` : ''}<span>Lv. ${num(user.level)}</span></div>` : ''}
${user?.locked ? '<p class="bio">Akun ini privat</p>' : user?.bio ? `<p class="bio">${esc(user.bio)}</p>` : ''}
${user && !user.locked ? `<div class="stats"><div><b>${num(user.xp)}</b><small>XP</small></div><div><b>${num(user.commentCount)}</b><small>Komentar</small></div></div>` : ''}
<div class="actions">
<a class="main" id="open" href="https://${app}">Buka di Koyami</a>
<a class="get" href="${APK_URL}">Unduh APK</a>
<a class="home" href="/">Kunjungi beranda web</a>
</div>
</main>
<script>
if (/Android/i.test(navigator.userAgent)) {
  var a = document.getElementById('open')
  var fallback = location.origin + location.pathname + '?web=1'
  a.href = 'intent://${app}#Intent;scheme=https;package=id.koyami.app;S.browser_fallback_url=' + encodeURIComponent(fallback) + ';end'
  if (!/[?&]web=1/.test(location.search)) location.replace(a.href)
}
</script>
</body>
</html>`
}

export default async function handler(req, res) {
  const id = String(req.query.id ?? '')
  const valid = ID.test(id)
  let user = null
  let missing = !valid
  if (valid) {
    try {
      const r = await fetch(new URL(`v1/users/${id}`, API), { signal: AbortSignal.timeout(8000) })
      if (r.ok) user = (await r.json()).data
      else missing = r.status === 404
    } catch {}
  }
  res.statusCode = user ? 200 : missing ? 404 : 503
  res.setHeader('content-type', 'text/html; charset=utf-8')
  res.setHeader('cache-control', user ? 'public, s-maxage=60' : 'no-store')
  res.end(page(valid ? id : '0', user))
}
