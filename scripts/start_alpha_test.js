const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_INDEX = path.join(ROOT_DIR, 'dist', 'index.html');

console.log('========================================================');
console.log('  TAGAZE - Alpha Test Launcher');
console.log('  All-in-One Fastify Engine (Port 3000) + Cloudflare Tunnel');
console.log('========================================================\n');

// 1. Build web bundle to ensure latest frontend changes are served
console.log('[INFO] Preparing web bundle (npm run build:web)...');
try {
  execSync('npm run build:web', { cwd: ROOT_DIR, stdio: 'inherit' });
  console.log('[OK] Web bundle ready.\n');
} catch (err) {
  console.error('[ERROR] Failed to build web bundle:', err.message);
  process.exit(1);
}

// 2. Start Fastify Server (Port 3000)
console.log('[1/2] Starting TAGAZE Game Server on http://localhost:3000...');
const serverProcess = spawn('npm', ['run', 'dev:server'], {
  cwd: ROOT_DIR,
  shell: true,
  stdio: 'inherit'
});

serverProcess.on('error', (err) => {
  console.error('[ERROR] Failed to launch game server:', err.message);
});

// Wait 2 seconds for server to bind port
setTimeout(() => {
  console.log('\n[2/2] Launching Cloudflare Quick Tunnel (HTTPS Proxy)...');
  console.log('========================================================');
  console.log('[LOCAL ACCESS]  http://localhost:3000 [Local Test on Host]');
  console.log('[GUIDE] Locate the generated HTTPS URL below for remote testers:');
  console.log('        e.g. https://xxxx-xxxx-xxxx.trycloudflare.com');
  console.log('');
  console.log('        Share this URL with friends (Select [註冊新帳號] to create an account).');
  console.log('        Press Ctrl+C anytime to terminate the session.');
  console.log('========================================================\n');

  const tunnelProcess = spawn('npx', ['cloudflared', 'tunnel', '--protocol', 'http2', '--url', 'http://localhost:3000'], {
    cwd: ROOT_DIR,
    shell: true,
    stdio: 'inherit'
  });

  tunnelProcess.on('error', (err) => {
    console.error('[ERROR] Failed to start cloudflared tunnel:', err.message);
    console.error('Tip: You can manually run: npx cloudflared tunnel --protocol http2 --url http://localhost:3000');
  });

  process.on('SIGINT', () => {
    console.log('\n[SHUTDOWN] Terminating TAGAZE server and tunnel...');
    try { tunnelProcess.kill(); } catch (_) {}
    try { serverProcess.kill(); } catch (_) {}
    process.exit(0);
  });
}, 2000);
