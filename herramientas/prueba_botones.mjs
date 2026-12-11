// Mide el volumen de los sonidos de botones contra el fondo (música + ambiente). Uso: node prueba_botones.mjs
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8797;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true })); });
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1500);
await pag.mouse.click(200, 500); await pag.waitForTimeout(3000);   // toca el splash: entra y enciende el audio
await pag.evaluate(() => { const an = audio.createAnalyser(); an.fftSize = 1024; SON.bus.maestro.connect(an); const b = new Float32Array(1024);
  window.__pico = 0; window.__rmsMax = 0; setInterval(() => { an.getFloatTimeDomainData(b); let m = 0, q = 0; for (const v of b) { m = Math.max(m, Math.abs(v)); q += v * v; }
    __pico = Math.max(__pico, m); __rmsMax = Math.max(__rmsMax, Math.sqrt(q / b.length)); }, 20); });
await pag.waitForTimeout(500);
await pag.evaluate(() => { __pico = 0; __rmsMax = 0; }); await pag.waitForTimeout(6000);
const fondo = await pag.evaluate(() => [__pico, __rmsMax]);
console.log(`fondo (6 s, ${await pag.evaluate(() => SON.escena)}): pico ${fondo[0].toFixed(3)}  rms máx ${fondo[1].toFixed(3)}`);
for (const k of ["toque", "candado", "letra", "completo", "error", "abre", "foto", "sigue", "noche", "buenas"]) {
  await pag.evaluate(k => { __pico = 0; __rmsMax = 0; SON.ui(k); }, k); await pag.waitForTimeout(900);
  const [p, r] = await pag.evaluate(() => [__pico, __rmsMax]);
  console.log(`${k.padEnd(9)} pico ${p.toFixed(3)}  rms máx ${r.toFixed(3)}  (${(r / fondo[1]).toFixed(1)}× el fondo)`);
}
if (err.length) console.log("ERRORES", err);
await nav.close(); srv.kill();
