// Niveles de cada sonido, escena sin pitos en sushi, panda, menú con ícono. Uso: node prueba_sonido2.mjs <carpeta salida>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const [sal] = process.argv.slice(2);
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8794;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const resc = {}; for (let i = 0; i < 5; i++) resc[i] = true;
await ctx.addInitScript(r => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: r, fin: false, visto: true })); sessionStorage.setItem("visto-titulo", "1"); }, resc);
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.message)); pag.on("console", m => { if (m.type() === "error") errores.push(m.text()); });
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1500);
await pag.mouse.click(200, 400);
await pag.evaluate(() => { const an = audio.createAnalyser(); an.fftSize = 2048; SON.bus.maestro.connect(an); window.__pico = 0; const b = new Float32Array(2048), fr = new Float32Array(1024);
  window.__esp = new Float32Array(1024).fill(-200);
  setInterval(() => { an.getFloatTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); window.__pico = Math.max(window.__pico, m);
    an.getFloatFrequencyData(fr); for (let k = 0; k < 1024; k++) __esp[k] = Math.max(__esp[k], fr[k]); }, 30);
  window.__log = []; for (const k of Object.keys(FX)) { const o = FX[k]; FX[k] = (...a) => { __log.push([SON.escena, k]); return o(...a); }; } });
// niveles: silencio música/ambiente y dispara cada sonido solo
await pag.evaluate(() => { SON.bus.musica.gain.value = 0; SON.bus.amb.gain.value = 0; });
for (const k of ["ladrido", "maullido", "muu", "relincho", "masticar", "paso", "pajarito", "pito"]) {
  await pag.evaluate(k => { SON.bus.amb.gain.value = k === "paso" ? 0 : .85; SON.escena = "__"; SON.ambiente && SON.ambiente.paradas.forEach(f => f()); SON.ambiente = null; MUS.c = null; __pico = 0; __esp.fill(-200); FX[k](0); }, k);
  await pag.waitForTimeout(2200);
  console.log(k.padEnd(9), await pag.evaluate(() => { let best = 0, bv = -200, sum = 0, w = 0; const hz = audio.sampleRate / 2048;
    for (let i = 1; i < 1024; i++) { const v = __esp[i]; if (v > bv) { bv = v; best = i; } const p = Math.pow(10, v / 10); sum += p * i * hz; w += p; }
    return `pico ${__pico.toFixed(3)}  frec. dominante ${Math.round(best * hz)} Hz  centroide ${Math.round(sum / w)} Hz`; }));
}
await pag.reload(); await pag.waitForTimeout(1500); await pag.mouse.click(200, 400);
await pag.evaluate(() => { window.__log = []; for (const k of Object.keys(FX)) { const o = FX[k]; FX[k] = (...a) => { __log.push([SON.escena, k]); return o(...a); }; } });
// recorrer escenas: buscar cada una y quedarse 25 s en carretera y oriental
const zonas = await pag.evaluate(() => plano.zonas.map(z => z.nombre));
console.log("zonas", zonas.join(" "));
for (const nombre of ["carretera", "oriental"]) {
  await pag.evaluate(n => { const z = plano.zonas.find(z => z.nombre === n), m = document.querySelector("#mundo"); m.scrollTop = (z.top + ZH / 2) * TL * escala - oculto - m.clientHeight / 2; }, nombre);
  await pag.waitForTimeout(25000);
  const r = await pag.evaluate(() => { const c = {}; __log.forEach(([e, k]) => { c[e] ??= {}; c[e][k] = (c[e][k] || 0) + 1; }); __log = []; return { escena: SON.escena, cancion: SON.cancion, c }; });
  console.log(nombre, JSON.stringify(r));
  await pag.screenshot({ path: `${sal}/${nombre}.png` });
}
await pag.click("#btnMenu"); await pag.waitForTimeout(700); await pag.screenshot({ path: `${sal}/menu.png` });
if (errores.length) console.log("ERRORES:", errores);
await nav.close(); srv.kill();
