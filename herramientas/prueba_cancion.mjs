// Toca varias canciones del mapa y mide su volumen (pico y promedio) para compararlas. Uso: node prueba_cancion.mjs romance termales paramo cafetero
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8799, nombres = process.argv.slice(2);
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true })); });
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(3000); await pag.touchscreen.tap(200, 500); await pag.waitForTimeout(6000);
await pag.evaluate(() => { const an = audio.createAnalyser(); an.fftSize = 2048; SON.bus.maestro.connect(an); window.__an = an; });
for (const n of nombres) {
  const r = await pag.evaluate(async n => { SON.musica(n); await new Promise(r => setTimeout(r, 2500)); const b = new Float32Array(2048); let pico = 0, suma = 0, k = 0;
    for (let i = 0; i < 60; i++) { __an.getFloatTimeDomainData(b); for (const v of b) { pico = Math.max(pico, Math.abs(v)); suma += v * v; k++; } await new Promise(r => setTimeout(r, 100)); }
    return { suena: SON.cancion, pico: pico.toFixed(3), rms: Math.sqrt(suma / k).toFixed(3) }; }, n);
  console.log(n.padEnd(10), JSON.stringify(r));
}
console.log("errores:", err); await nav.close(); srv.kill();
