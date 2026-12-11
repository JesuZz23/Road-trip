// Capturas de las pantallas de cambio de día en pixel art: botón de abajo, hoja "¿Avanzamos?", código del día y letrero grande.
// Uso: node prueba_avanzar.mjs <carpeta salida> [día que termina 0-3]
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const [sal = ".", dia = "0"] = process.argv.slice(2);
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8792;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(d => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: d, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true })); sessionStorage.setItem("visto-titulo", "1"); }, +dia);
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1500); await pag.click("#splash"); await pag.waitForTimeout(2500);
// marca el día como terminado con sus paradas rescatadas y el día siguiente abierto
await pag.evaluate(d => { porDia[d].forEach(i => est.rescatadas[i] = true); est.piezas[d] = true; est.diasAbiertos[d + 1] = true; guarda(); pintaAbajo(); }, +dia);
await pag.waitForTimeout(600); await pag.screenshot({ path: `${sal}/1-boton.png` });
await pag.evaluate(() => hojaAvanzar()); await pag.waitForTimeout(900); await pag.screenshot({ path: `${sal}/2-avanzar-a.png` });
await pag.waitForTimeout(1500); await pag.screenshot({ path: `${sal}/2-avanzar-b.png` });
await pag.evaluate(() => hojaCodigoDia(est.dia + 1)); await pag.waitForTimeout(700); await pag.keyboard.type("ABC"); await pag.waitForTimeout(300); await pag.screenshot({ path: `${sal}/3-codigo.png` });
await pag.evaluate(() => { cierraHoja(); hojaAvanzar(); }); await pag.waitForTimeout(700); await pag.evaluate(() => $("#si").click()); await pag.waitForTimeout(400); await pag.screenshot({ path: `${sal}/4-letrero.png` });
console.log(err.length ? "ERRORES: " + err : "sin errores"); await nav.close(); srv.kill();
