<?php
/** LA PAGE DU PROFESSEUR : l'adresse à taper sur les tablettes, en grand, et son QR code. Servie à cet ordinateur seulement. */
declare(strict_types=1);
$port = (int) ($_SERVER['SERVER_PORT'] ?? 80); $adresses = [];
foreach ((function_exists('net_get_interfaces') ? net_get_interfaces() : []) ?: [] as $nom => $i) {
    if (empty($i['up'])) continue;
    foreach ($i['unicast'] ?? [] as $u) if (preg_match('/^(192\.168|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.0\.2\.)/', $a = (string) ($u['address'] ?? ''))) $adresses[] = ['nom' => $nom, 'url' => 'http://' . $a . ($port === 80 ? '' : ":$port")];
}
// Sur un Mac, « en0 » est le Wi-Fi : c'est par lui que les tablettes arrivent.
usort($adresses, fn($a, $b) => strnatcmp($a['nom'], $b['nom']));
$compte = json_decode((string) @file_get_contents($D . '/compte.json'), true) ?: ['email' => '?', 'mdp' => '?'];
$h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES);
header('Content-Type: text/html; charset=UTF-8'); header('Cache-Control: no-store'); header('X-Frame-Options: DENY');
?><!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AtoutMath en classe</title>
<link rel="stylesheet" href="/vendor/outfit/outfit.css">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:22px;padding:28px;background:#eef1f8;color:#1e2338;font:600 19px/1.45 Outfit,system-ui,sans-serif;text-align:center}
main{background:#fff;border-radius:26px;padding:34px 44px;box-shadow:0 8px 34px #1e233822;display:flex;gap:44px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:1100px}
h1{margin:0;font-size:30px;font-weight:800}.url{font-size:clamp(34px,6vw,68px);font-weight:800;color:#4338ca;margin:6px 0;letter-spacing:.01em}.qr svg{width:270px;height:270px;display:block}
.petit{color:#59607a;font-size:16px;margin:0}.bt{display:inline-block;margin-top:14px;background:#4338ca;color:#fff;text-decoration:none;border-radius:13px;padding:13px 26px;font-weight:700}code{background:#eef1f8;border-radius:7px;padding:3px 10px;font:700 18px ui-monospace,Menlo,monospace}</style>
<h1>AtoutMath tourne sur cet ordinateur</h1>
<?php if (!$adresses): ?><main><p>Cet ordinateur n'est relié à aucun réseau.<br>Connectez-le au Wi-Fi de votre borne : l'adresse apparaîtra ici.</p></main>
<?php else: $u = $adresses[0]['url']; ?><main><div><p class="petit">Sur les tablettes, reliées au même Wi-Fi, taper :</p><p class="url"><?= $h(preg_replace('#^http://#', '', $u)) ?></p><p class="petit">ou viser le QR code avec l'appareil photo.</p>
<a class="bt" href="<?= $h($u) ?>/" target="_blank" rel="noopener">Ouvrir AtoutMath ici</a></div><div class="qr" data-url="<?= $h($u) ?>/"></div></main>
<?php foreach (array_slice($adresses, 1) as $a): ?><p class="petit">Si elle ne répond pas, essayer : <b><?= $h(preg_replace('#^http://#', '', $a['url'])) ?></b></p><?php endforeach; endif; ?>
<p class="petit">Votre compte sur cet ordinateur : <code><?= $h($compte['email']) ?></code> <code><?= $h($compte['mdp']) ?></code></p>
<p class="petit">Laissez la fenêtre du Terminal ouverte pendant la séance. Pour tout arrêter, fermez-la.</p>
<script type="module">const z = document.querySelector('.qr'); if (z) { const { qrcodeSVG } = await import('/js/core/qrcode.js'); z.innerHTML = qrcodeSVG(z.dataset.url, { module: 6, marge: 2 }); }
let u = z && z.dataset.url; setInterval(async () => { try { const t = await (await fetch('/classe', { cache: 'no-store' })).text(), n = (t.match(/data-url="([^"]+)"/) || [])[1]; if (n !== u && (n || u)) location.reload(); } catch (e) { /* le serveur est arrêté */ } }, 5000);</script></html>
