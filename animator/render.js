// node render.js timeline.json out.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
(async () => {
  const [tlPath, out] = process.argv.slice(2);
  const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const fps = tl.fps || 30, dur = tl.duration;
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'engine.html'));
  await page.evaluate(t => window.load(t), tl);
  const args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-'];
  const aud = tl.audio || [];
  aud.forEach(a => { if (a.ss) args.push('-ss', String(a.ss)); args.push('-i', a.file); });
  if (aud.length) {
    const f = aud.map((a, i) => `[${i + 1}:a]adelay=${Math.round(a.start * 1000)}|${Math.round(a.start * 1000)},volume=${a.vol ?? 1}[a${i}]`).join(';');
    args.push('-filter_complex', f + ';' + aud.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${aud.length}:normalize=0,apad[aout]`, '-map', '0:v', '-map', '[aout]', '-t', String(dur));
  }
  args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(dur * fps);
  for (let i = 0; i < N; i++) {
    await page.evaluate(t => window.render(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stderr.write(`kare ${i}/${N}\r`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
})();
