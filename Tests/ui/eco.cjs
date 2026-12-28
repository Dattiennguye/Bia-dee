// Kiểm tra chế độ tiết kiệm cho máy yếu: tự bật trên máy yếu, không bật trên máy khỏe, bật/tắt được.
const { chromium } = require('playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let fail = 0; const ok = (n, c) => { console.log(c ? '✅' : '❌', n); if (!c) fail++; };
  for (const mode of ['weak', 'normal']) {
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true });
    const p = await ctx.newPage(); p.setDefaultTimeout(90000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((mode) => { localStorage.setItem('vigo.name', 'QA'); localStorage.setItem('vigo.quality', 'auto');
      Object.defineProperty(navigator, 'deviceMemory', { get: () => (mode === 'weak' ? 2 : 8) });
      Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => (mode === 'weak' ? 4 : 8) }); }, mode);
    await p.goto((process.env.BASE || 'http://localhost:8099') + '/?server=ws://127.0.0.1:1'); await sleep(2500);
    await p.click('[data-act="quick"]'); await p.waitForFunction(() => window.__vigo.screen === 'game'); await sleep(3000);
    const r = await p.evaluate(() => { const s = window.__vigo.scene; return { eco: s.eco, trail: s.trail.pts.visible, fl: s.floaters.length ? s.floaters[0].visible : false }; });
    ok(`${mode}: eco=${r.eco} (mong đợi ${mode === 'weak'})`, r.eco === (mode === 'weak'));
    ok(`${mode}: vệt màu/vật trôi nổi ${mode === 'weak' ? 'tắt' : 'bật'}`, mode === 'weak' ? !r.trail && !r.fl : r.trail && r.fl);
    ok(`${mode}: không lỗi JavaScript`, errs.length === 0);
    await ctx.close();
  }
  await b.close(); process.exit(fail ? 1 : 0);
})();
