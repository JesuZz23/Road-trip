// Prueba del fin de día: celebración → descanso → código del día siguiente.
// Uso: node prueba_fiesta.mjs <carpeta salida> <codigo dia 2>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const [sal, cod] = process.argv.slice(2);
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8792;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const resc = {}; for (let i = 0; i < 6; i++) resc[i] = true;
await ctx.addInitScript(r => { if (!localStorage.getItem("nuestroviaje-estado")) localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: r, fin: false, visto: true })); }, resc);
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`);
const foto = async (n, ms) => { await pag.waitForTimeout(ms); await pag.screenshot({ path: `${sal}/${n}.png` }); console.log(n); };
await foto("1-fiesta-inicio", 2000); await foto("2-fiesta-a", 1200); await foto("3-fiesta-b", 1500);
await pag.click("#fiestaOk"); await foto("4-boton-descanso", 900);
await pag.click("#btnDescanso"); await foto("5-descanso", 800);
await pag.click("#btnCodDia"); await pag.keyboard.type("AAAAAA"); await foto("6-codigo-malo", 900);
await pag.keyboard.type(cod); await foto("7-codigo-bueno", 1200);
console.log("estado:", await pag.evaluate(() => localStorage.getItem("nuestroviaje-estado").slice(0, 200)));
await pag.reload(); await foto("8-recarga", 2500);
if (errores.length) console.log("ERRORES:", errores);
await nav.close(); srv.kill();
