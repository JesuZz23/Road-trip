// Fin de día: la barra de abajo debe quedar vacía hasta tocar "Continuar" en la pieza. Uso: node prueba_abajo.mjs <carpeta>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const sal = process.argv[2], DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8803;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const resc = {}; for (let i = 0; i < 5; i++) resc[i] = true;
await ctx.addInitScript(r => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: { 5: { lugar: "Prueba", texto: "t", mensaje: "m" } }, fotos: {}, rescatadas: r, fin: false, visto: true })); }, resc);
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1200);
await pag.click("#splash"); await pag.waitForTimeout(2500);
const abajo = () => pag.evaluate(() => ({ abajo: document.querySelector("#abajo").textContent.trim().slice(0, 40) || "(vacío)", fiesta: document.querySelector("#fiesta").classList.contains("on") }));
// última foto puesta: se completa el día como lo hace la app
await pag.evaluate(() => { est.rescatadas[5] = true; guarda(); pintaNodos(); pintaAbajo(); chip(); hojaRecuerdo(5, true, revelar); });
await pag.waitForTimeout(600); console.log("recuerdo abierto       ", await abajo());
await pag.click("#btnOk");
for (const ms of [300, 1200, 2500]) { await pag.waitForTimeout(ms === 300 ? 300 : ms - (ms === 1200 ? 300 : 1200)); console.log(`${ms} ms tras Seguir`.padEnd(23), await abajo()); }
await pag.waitForTimeout(2000); await pag.screenshot({ path: `${sal}/abajo-fiesta.png` });
await pag.click("#fiestaOk");
await pag.waitForTimeout(300); console.log("300 ms tras Continuar  ", await abajo());
await pag.waitForTimeout(400); await pag.screenshot({ path: `${sal}/abajo-subiendo.png` });
await pag.waitForTimeout(900); console.log("1,6 s tras Continuar   ", await abajo()); await pag.screenshot({ path: `${sal}/abajo-final.png` });
console.log("errores:", err);
await nav.close(); srv.kill();
