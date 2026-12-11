// Toca botones y registra qué sonido (SON.ui) dispara cada uno: ninguno mudo, ninguno doble. Uso: node prueba_sonido_botones.mjs
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
const DIST = "/home/yisus/Documents/proyectos/mapa/app/dist/ella", PUERTO = 8801;
const srv = spawn("python3", ["-m", "http.server", String(PUERTO), "--bind", "127.0.0.1", "--directory", DIST], { stdio: "ignore" });
await new Promise(r => setTimeout(r, 700));
const nav = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true });
const ctx = await nav.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("nuestroviaje-estado", JSON.stringify({ dia: 0, abiertas: {}, fotos: {}, rescatadas: {}, fin: false, visto: true })); });
const pag = await ctx.newPage(); const err = []; pag.on("pageerror", e => err.push(e.message));
await pag.goto(`http://127.0.0.1:${PUERTO}/`); await pag.waitForTimeout(1200);
await pag.click("#splash"); await pag.waitForTimeout(2500);
await pag.evaluate(() => { window.__s = []; const o = SON.ui; SON.ui = t => { __s.push(t); return o(t); }; });
const paso = async (nombre, accion) => { await pag.evaluate(() => __s = []); await accion(); await pag.waitForTimeout(500); console.log(nombre.padEnd(28), JSON.stringify(await pag.evaluate(() => __s))); };
await paso("⋯ opciones", () => pag.click("#btnMenu"));
await paso("menú: ¿cómo se juega?", () => pag.click("#mAyuda"));
await paso("ayuda: entendido", () => pag.click("#empezar"));
await paso("⋯ opciones otra vez", () => pag.click("#btnMenu"));
await paso("menú: cerrar", () => pag.click("#mCerrar"));
await paso("candado del mapa", () => pag.click(".nodo"));
const hay = async sel => (await pag.locator(sel).count()) > 0;
if (await hay("#btnLuego")) await paso("candado: más tarde", () => pag.click("#btnLuego"));
else if (await hay("#btnSos")) { await paso("candado: código de rescate", () => pag.click("#btnSos")); }
await paso("tocar fuera (velo)", () => pag.evaluate(() => document.querySelector("#velo").click()));
await paso("botón de sonido", () => pag.click("#btnSon"));
await paso("botón de sonido (prende)", () => pag.click("#btnSon"));
console.log("errores:", err);
await nav.close(); srv.kill();
