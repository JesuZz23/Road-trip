// Prueba de la página de códigos con días plegables: simula que ya se dieron los códigos de los días 1 y 2,
// revisa que sólo quede abierto el día 3, que el avance se vea en los títulos y que tocar un título lo abra.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const salida = process.argv[2] || "colapsar.png";
const srv = spawn("python3", ["-m", "http.server", "8795", "--bind", "127.0.0.1", "--directory", "/home/yisus/Documents/proyectos/mapa/app/dist/el"], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { if (!sessionStorage.getItem("ya")) { localStorage.setItem("viaje-codigos-dados", JSON.stringify([...Array(11).keys()])); sessionStorage.setItem("ya", "1"); } });
const pag = await ctx.newPage(); const errores = []; pag.on("pageerror", e => errores.push(e.message));
await pag.goto("http://127.0.0.1:8795/codigos.html"); await pag.waitForTimeout(800);
const estado = () => pag.evaluate(() => [...document.querySelectorAll(".dia")].map(d => `${d.dataset.dia}:${d.open ? "abierto" : "cerrado"}:${d.querySelector(".avance").textContent}`).join("  "));
console.log("al abrir   ", await estado());
await pag.screenshot({ path: salida, fullPage: true });
await pag.tap('.dia[data-dia="dom"] summary'); console.log("toca dom   ", await estado());
await pag.tap('.dia[data-dia="lun"] .dia input, .dia[data-dia="lun"] input'); console.log("marca 1 lun", await estado());
if (errores.length) console.log("ERRORES:", errores);
await nav.close(); srv.kill();
