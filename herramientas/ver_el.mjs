// Vista previa de la app de él (Viaje): abre una página de dist/el y la captura. Uso: node ver_el.mjs <pagina.html> salida.png
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const [pagina = "codigos.html", salida = "el.png"] = process.argv.slice(2);
const srv = spawn("python3", ["-m", "http.server", "8794", "--bind", "127.0.0.1", "--directory", "/home/yisus/Documents/proyectos/mapa/app/dist/el"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.message)); pag.on("console", m => { if (m.type() === "error") errores.push(m.text()); });
await pag.goto(`http://127.0.0.1:8794/${pagina}`); await pag.waitForTimeout(1500);
await pag.screenshot({ path: salida, fullPage: true });
console.log((await pag.evaluate(() => document.body.innerText)).slice(1400, 4000));
if (errores.length) console.log("ERRORES:", errores);
await nav.close(); srv.kill();
