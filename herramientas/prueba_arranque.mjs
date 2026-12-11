// Mide la melodía de entrada del splash y que la música del mapa espere a que termine. Uso: node prueba_arranque.mjs
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8798;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: process.env.LIBRE ? ["--autoplay-policy=no-user-gesture-required"] : [] });   // sin LIBRE: el audio arranca bloqueado, como en el iPhone
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true }));
  // engancha un medidor en cuanto exista el audio
  const vigila = setInterval(() => { let ok = false; try { ok = !!SON.bus; } catch (_) {} if (!ok) return; clearInterval(vigila); const an = audio.createAnalyser(); an.fftSize = 1024; SON.bus.maestro.connect(an);
    const b = new Float32Array(1024); window.__t0 = audio.currentTime; window.__curva = [];
    setInterval(() => { an.getFloatTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); __curva.push([audio.currentTime - __t0, m, SON.bus.musica.gain.value]); }, 100); }, 5); });
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(5500);
await pag.touchscreen.tap(200, 500); await pag.waitForTimeout(6000);
const curva = await pag.evaluate(() => __curva);
for (const s of [0.3, 0.8, 1.5, 2.2, 2.8, 3.5, 4.5, 5.5]) { const f = curva.find(([u]) => u >= s); if (f) console.log(`t=${s}s  pico ${f[1].toFixed(3)}  música ${f[2].toFixed(2)}`); }
console.log("estado del audio:", await pag.evaluate(() => audio.state)); console.log("pico máximo", Math.max(...curva.map(c => c[1])).toFixed(3), "| canción del mapa:", await pag.evaluate(() => SON.cancion));
if (err.length) console.log("ERRORES", err);
await nav.close(); srv.kill();
