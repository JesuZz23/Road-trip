// Captura del menú de opciones. Uso: node ver_menu.mjs <carpeta>
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const sal = process.argv[2], DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8800;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true })); });
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1200);
await pag.click("#splash"); await pag.waitForTimeout(2500);
await pag.click("#btnMenu"); await pag.waitForTimeout(700);
await pag.screenshot({ path: `${sal}/menu.png` });
// mantener el título 2 s: aparece el botón rojo escondido
const b = await pag.locator("#mTitulo").boundingBox(); await pag.mouse.move(b.x + 20, b.y + 10); await pag.mouse.down(); await pag.waitForTimeout(2200); await pag.mouse.up(); await pag.waitForTimeout(300);
await pag.screenshot({ path: `${sal}/menu-cero.png` });
console.log("errores:", err);
await nav.close(); srv.kill();
