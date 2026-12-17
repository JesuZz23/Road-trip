// Final ya visto: toca "Volver al juego", recorre los días (Ir al…), abre el menú y vuelve al 2. Revisa errores.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8795, sal = process.argv[2] || "paseo.png";
const f = k => sal.replace(/\.png$/, `-${k}.png`);
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { if (sessionStorage.getItem("ya")) return; sessionStorage.setItem("ya", "1"); const r = {}, p = {}; for (let i = 0; i < 40; i++) r[i] = true; for (let d = 0; d < 10; d++) p[d] = true;
  localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 4, abiertas: {}, fotos: {}, rescatadas: r, piezas: p, diasAbiertos: { 1: 1, 2: 1, 3: 1, 4: 1 }, fin: true, visto: true }));
  sessionStorage.setItem("visto-titulo", "1"); });
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.stack || e.message));
const est = () => pag.evaluate(() => { const e = JSON.parse(localStorage.getItem("nuestroviaje-estado")); return `dia ${e.dia} fin ${e.fin} paseo ${e.paseo} | premio ${document.querySelector("#premio").classList.contains("on")}`; });
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1200); if (await pag.$("#splash")) { await pag.click("#splash"); await pag.waitForTimeout(1800); }
await pag.screenshot({ path: f(0) }); console.log("inicio:", await est());
await pag.click("#pVolver"); await pag.waitForTimeout(3500); await pag.screenshot({ path: f(1) }); console.log("volver:", await est());
await pag.click("#btnAvanzar"); await pag.waitForTimeout(3500); await pag.screenshot({ path: f(2) }); console.log("avanzar:", await est());
await pag.click("#btnAvanzar"); await pag.waitForTimeout(3500); await pag.screenshot({ path: f(5) }); console.log("avanzar otra vez:", await est());
await pag.click("#btnAtras"); await pag.waitForTimeout(3500); await pag.screenshot({ path: f(6) }); console.log("volver un día:", await est(), "atrás en día 1:", !!(await pag.$("#btnAtras")));
await pag.reload(); await pag.waitForTimeout(2500); if (await pag.$("#splash")) { await pag.click("#splash"); await pag.waitForTimeout(1800); } console.log("recarga:", await est());
await pag.click("#btnMenu"); await pag.waitForTimeout(800); await pag.screenshot({ path: f(3) });
await pag.click("[data-dia='4']"); await pag.waitForTimeout(3500); await pag.screenshot({ path: f(7) }); console.log("menú día 5:", await est(), "botón 2:", !!(await pag.$("#btnPremio")));
await pag.click("#btnPremio"); await pag.waitForTimeout(1500); await pag.screenshot({ path: f(4) }); console.log("ver el 2:", await est());
console.log("errores:", errores); await nav.close(); srv.kill();
