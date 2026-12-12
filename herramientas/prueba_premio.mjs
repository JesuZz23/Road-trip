// Último día completo con su pieza: toca "Ir por la recompensa" y revisa errores y la pantalla del premio.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8794, salida = process.argv[2] || "premio.png";
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { const r = {}, p = {}; for (let i = 0; i < 40; i++) r[i] = true; for (let d = 0; d < 10; d++) p[d] = true;
  localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 4, abiertas: {}, fotos: {}, rescatadas: r, piezas: p, diasAbiertos: { 1: 1, 2: 1, 3: 1, 4: 1 }, fin: false, visto: true }));
  sessionStorage.setItem("visto-titulo", "1"); });
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.stack || e.message)); pag.on("console", m => { if (m.type() === "error") errores.push(m.text()); });
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1200); if (await pag.$("#splash")) { await pag.click("#splash"); await pag.waitForTimeout(1800); }
console.log("botón:", !!(await pag.$("#btnPremio")));
if (await pag.$("#btnPremio")) { await pag.click("#btnPremio"); let t0 = 0;
  for (const [k, t] of (process.argv[3] || "14000").split(",").map(Number).entries()) { await pag.waitForTimeout(t - t0); t0 = t; await pag.screenshot({ path: salida.replace(/\.png$/, `-${k}.png`) }); } }
console.log("premio on:", await pag.evaluate(() => document.querySelector("#premio")?.classList.contains("on")));
await pag.screenshot({ path: salida }); console.log("errores:", errores);
await nav.close(); srv.kill();
