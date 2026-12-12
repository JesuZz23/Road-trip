// Prueba de la bruma: abre el candado activo con su código y captura cómo se destapa la escena.
// Uso: node prueba_bruma.mjs <dia> <parada activa global> <CODIGO> <salida.png> <tiempos ms tras el código>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";

const [dia = "0", activa = "2", codigo = "", salida = "bruma.png", tiempos = "300,1000,1800,2800"] = process.argv.slice(2);
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella";
const PUERTO = 8791;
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
await pag.waitForTimeout(1500);
await pag.click(".nodo.activo"); await pag.waitForTimeout(600);
await pag.fill("#inCodigo", codigo); await pag.evaluate(() => document.querySelector("#fCodigo").requestSubmit());
let t0 = 0;
for (const [k, t] of tiempos.split(",").map(Number).entries()) {
  await pag.waitForTimeout(t - t0); t0 = t;
  const f = tiempos.includes(",") ? salida.replace(/\.png$/, `-${k}.png`) : salida;
  await pag.screenshot({ path: f });
  console.log("captura", f);
}
if (errores.length) console.log("ERRORES:", errores);
await nav.close(); srv.kill();
