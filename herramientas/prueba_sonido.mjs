// Prueba de sonido, giro y transición de fin de día. Uso: node prueba_sonido.mjs <carpeta salida>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const [sal] = process.argv.slice(2);
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8793;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const resc = {}; for (let i = 0; i < 5; i++) resc[i] = true;
await ctx.addInitScript(r => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: { 5: { lugar: "Prueba", texto: "t", mensaje: "m" } }, fotos: {}, rescatadas: r, fin: false, visto: true })); sessionStorage.setItem("visto-titulo", "1"); }, resc);
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.message)); pag.on("console", m => { if (m.type() === "error") errores.push(m.text()); });
await pag.goto(`http://127.0.0.1:${PUERTO}/`);
await pag.waitForTimeout(1500);
await pag.mouse.click(200, 400);   // primer toque: enciende el audio
await pag.evaluate(() => { const an = audio.createAnalyser(); an.fftSize = 2048; SON.bus.maestro.connect(an); window.__an = an; window.__pico = 0;
  const b = new Float32Array(2048); setInterval(() => { an.getFloatTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); window.__pico = Math.max(window.__pico, m); window.__rms = Math.sqrt(b.reduce((s, v) => s + v * v, 0) / b.length); }, 50); });
await pag.waitForTimeout(3000);
console.log("audio:", await pag.evaluate(() => ({ estado: audio.state, escena: SON.escena, cancion: SON.cancion, pico: __pico.toFixed(3), rms: __rms.toFixed(4) })));
// recorrer escenas haciendo scroll
for (const f of [0, .25, .5, .75, 1]) {
  await pag.evaluate(f => { const m = document.querySelector("#mundo"); m.scrollTop = f * (m.scrollHeight - m.clientHeight); }, f);
  await pag.waitForTimeout(1800);
  console.log("scroll", f, await pag.evaluate(() => ({ escena: SON.escena, cancion: SON.cancion, pico: __pico.toFixed(3) })));
}
// candado + letras
await pag.evaluate(() => { __pico = 0; SON.ui("candado"); }); await pag.waitForTimeout(300);
console.log("ui candado pico", await pag.evaluate(() => __pico.toFixed(3)));
// transición fin de día
await pag.evaluate(() => { est.rescatadas[5] = true; guarda(); pintaNodos(); pintaAbajo(); chip(); hojaRecuerdo(5, true, revelar); });
await pag.waitForTimeout(700);
await pag.click("#btnOk");
const t0 = Date.now();
for (const ms of [400, 1200, 1900, 2500, 3200, 4500]) { await pag.waitForTimeout(ms - (Date.now() - t0)); await pag.screenshot({ path: `${sal}/t-${ms}.png` });
  console.log(ms, await pag.evaluate(() => ({ moviendo: pareja.s !== pareja.obj, mov: SON.mov && SON.mov.modo, fiesta: document.querySelector("#fiesta").classList.contains("on"), op: getComputedStyle(document.querySelector("#fiesta")).opacity }))); }
await pag.click("#fiestaOk"); await pag.waitForTimeout(800);
// de lado
await pag.setViewportSize({ width: 874, height: 402 }); await pag.waitForTimeout(800);
await pag.screenshot({ path: `${sal}/lado.png` });
console.log("lado:", await pag.evaluate(() => document.body.className));
await pag.setViewportSize({ width: 402, height: 874 }); await pag.waitForTimeout(800);
await pag.screenshot({ path: `${sal}/vuelta.png` });
console.log("pico final", await pag.evaluate(() => __pico.toFixed(3)));
if (errores.length) console.log("ERRORES:", errores);
await nav.close(); srv.kill();
