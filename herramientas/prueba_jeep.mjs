// Prueba del viaje en 4x4: pone la pareja en la parada anterior y llama revelar() para ver al grupo subirse, el viaje y la bajada. Uso: node prueba_jeep.mjs 3 18 salida.png 300,1200,2600,...
// Uso: node ver.mjs <dia 0-4> <parada activa global (0-based)> <salida.png> [tiempos ms separados por coma]
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";

const [dia = "0", activa = "2", salida = "escena.png", tiempos = "2500"] = process.argv.slice(2);
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella";
const PUERTO = 8796;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));

const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const resc = {}; for (let i = 0; i < +activa; i++) resc[i] = true;
await ctx.addInitScript(([d, r]) => {
  localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: d, abiertas: {}, fotos: {}, rescatadas: r, fin: false, visto: true }));
  sessionStorage.setItem("visto-titulo", "1");
}, [+dia, resc]);
const pag = await ctx.newPage();
const errores = []; pag.on("pageerror", e => errores.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`);
await pag.waitForTimeout(1200); if (await pag.$("#splash")) { await pag.click("#splash"); await pag.waitForTimeout(1800); }   // toca INSERT COIN
await pag.evaluate(() => { pareja.s = pareja.obj = plano.pl.ac[plano.zonas[zonaActual() - 1].idx] - 31; mundoEl.scrollTop = centraEn(enLinea(plano.pl, pareja.s).y - 20); revelar(); }); let t0 = 0;
for (const [k, t] of tiempos.split(",").map(Number).entries()) {
  await pag.waitForTimeout(t - t0); t0 = t;
  const f = tiempos.includes(",") ? salida.replace(/\.png$/, `-${k}.png`) : salida;
  await pag.screenshot({ path: f });
  console.log("captura", f);
}
if (errores.length) console.log("ERRORES:", errores);
await nav.close(); srv.kill();
