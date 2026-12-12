// 同じ Wi-Fi の iPad で試遊する：児童用ビルド（dist、デバッグ機能なし）をこのパソコンから LAN 内だけに配信する。
// 使い方：npm run lan（dist が無ければ先にビルド）。止めるときは Ctrl+C。
// ・インターネットへの公開はしない（ルーターの外からは見えない）。外部サービス・トンネルも使わない。
// ・セーブは iPad の Safari 内（localStorage）に保存される。パソコン側には送られない。
import { networkInterfaces } from 'node:os';
import { existsSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';

const PORT = Number(process.env.PORT ?? 4180);
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

if (!existsSync('dist/index.html') || process.argv.includes('--build')) {
  console.log('児童用ビルドを作っています（1〜2分）…');
  const r = spawnSync(npm, ['run', 'build'], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const PRIVATE = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;
const ips = Object.values(networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => a.address);
const lan = ips.filter((ip) => PRIVATE.test(ip));
console.log('\n=== MIRAMON WORLD を同じ Wi-Fi で試遊する ===');
if (!lan.length) console.log(`LAN（家庭・学校の Wi-Fi）の IP アドレスが見つかりません${ips.length ? `（見つかったアドレス：${ips.join(', ')}）` : ''}。パソコンを iPad と同じ Wi-Fi につないでください。`);
for (const ip of lan) console.log(`iPad の Safari で開く：  http://${ip}:${PORT}/`);
console.log('（最初に「このネットワークへの接続を許可しますか」と出たら、プライベートネットワークのみ許可してください）');
console.log('止めるときは Ctrl+C\n');

const p = spawn(npx, ['vite', 'preview', '--outDir', 'dist', '--host', '0.0.0.0', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'inherit' });
p.on('exit', (c) => process.exit(c ?? 0));
