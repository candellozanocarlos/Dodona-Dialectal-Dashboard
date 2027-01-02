import { DIALECT_COLORS } from "../theme.js";
import { EN } from "../i18n/index.js";

// Inscripciones del corpus de Dodona con clasificación dialectal (DVC_v5_FINAL.xlsx, hoja Resúmenes, filas 145-148, 05-06/10/2026:
// Lhôte 140 pasa de NO JON-ÁT a Dórico por el futuro ἐσσε͂ται, Lhôte 74 entra como jónico dudoso, 3356B pasa del dórico a NO JON-ÁT
// y, al no contarse Corcira entre los dialectos noroccidentales (Méndez Dosuna 1985; 2018b), 1346A y Lhôte 96A vuelven a NO JON-ÁT;
// fila 146: 90 y 160A pasan de NO JON-ÁT a Doris mitior por el alfabeto ítalo-dórico; fila 147: 548B, de Doris mitior a Dórico NO, sin cambio de macrogrupo;
// fila 148: 2160 pasa de la mezcla dialectal al jónico-ático-koiné y 135A, de la mezcla a NO JON-ÁT, tras la autopsia;
// fila 149, 08/10/2026: cuestiones de criterio C1-C19, 1.437; fila 150, 09/10/2026: segunda tanda de la revisión de atribuciones,
// con las inscripciones sin clasificar que tienen un rasgo visible y la salida de las que solo lo tienen en lo restituido);
// fila 156, 21/10/2026: revisión del dórico general (2128B, 2286A, 2876B y 4138B pasan a Doris mitior; 2876B estaba sin clasificar).
// fila 157, 22/10/2026: 3641A pasa de sin clasificar a Doris mitior (dudosa) por el alfabeto corintio y κα̣.
// filas 158-165, 22-25/10/2026: decisiones sobre las cuestiones pendientes y revisión de atribuciones (detalle en
// Resúmenes); fila 165, 25/10/2026: 3116A pasa al noroccidental y se suprime la fila de Lhôte 74, que es DVC 1155B;
// fila 166, 26/10/2026: 424B pasa del noroccidental al ático (dudosa), sin cambio del total;
// fila 171, 27/10/2026: 3641A pasa de dudosa a segura (Doris mitior), sin cambio de grupos ni de totales;
// filas 175-176, 27-28/10/2026: revisión del jónico-ático y la koiné (Parte IV): 1006B a NO JON-ÁT; 2506, 3142A, 4054B,
// 2383A y 3033A a la mezcla; 4162B al tesalio (doble con el jónico): jónico-ático-koiné 144, mezcla 98, tesalio 80.
// Filas 177-181 (28/10-1/11/2026): tercera tanda del jónico-ático, 1417B dudosa, 262B a NO JON-ÁT (1.456; JAK 136).
// Filas 182-184, 2/11/2026: dialectos minoritarios (cap. 14): 382A, 2357B, 2374A, 2670B, 2830B, 172A y 989A a NO JON-ÁT;
// 968A, 2821A y 2822A al acayo; 1993A al dórico general; 2217A al jónico; 3977A sin clasificar (Otros 17 → 11).
// Filas 185-186, 3/11/2026: revisión de las no jónico-áticas dudosas (cap. 15): 109A al acayo (solo alfabeto), 257A y
// 574A al dórico general, 304B sin clasificar (NO JON-ÁT 848 → 844; Otros 12; 1.455).
// Fila 190, 6/11/2026: 9A a solo nombre, 1771B y 2638B a dudosas (NO JON-ÁT 765/77/2; global 1.121/307/27), sin cambio de los totales.
// Fila 195, 10/11/2026: 98A y 1012A pasan de la mezcla al jónico (dudosas) y Lhôte 133A a NO JON-ÁT (dudosa): mezcla 95, jónico-ático-koiné 139, NO JON-ÁT 845; global sin cambios.
// Fila 191, 9/11/2026: nueve consultas con εἰ como único rasgo a dudosas (JAK 76/59/2) y 35A a «FÓRMULA», dudosa (mezcla 33/54/11); global 1.112/317/26, sin cambio de los totales.
// Fila 204, 16/11/2026: 443A y 3347A (πέρ ante laguna) pasan de NO JON-ÁT a sin clasificar: NO JON-ÁT 843 (763/78/2); global 1.453 (1.110/317/26).
// Fila 205, 20/11/2026: diez inscripciones con la raíz πᾱσ- de παμπασία visible pasan al dórico general (dudosas): 324B, 716A, 1104A, 1986A,
// 3119B, 3334B, 3394A y 3791A (sin clasificar) y 1428A y Lhôte 58B (NO JON-ÁT): dórico general 186, NO JON-ÁT 841 (761/78/2); global 1.461 (1.108/327/26).
// Fila 211, 24/11/2026: 27A (texto no griego, Otros) pasa de segura a dudosa: Otros 0/10/2; global 1.461 (1.109/325/27), sin cambio de los totales.
// Fila 212, 25/11/2026 (revisión de la mezcla v110): 135A pasa del dórico general a la mezcla (solo nombre), 2939A sale de la mezcla
// (sin clasificar) y Lhôte 141A pasa a dudosa: dórico general 185, mezcla 95 (36/48/11); global 1.460 (1.108/326/26).
// Fila 213, 25/11/2026: 2823B pasa de sin clasificar a acaya de solo alfabeto, como 109A: Otros 13 (0/10/3); global 1.461 (1.108/326/27).
// Fila 214, 27/11/2026 (revisión de OTROS_DIALECTOS v57): Lhôte 148 pasa de sin clasificar a acaya de solo alfabeto y 172A, de NO JON-ÁT
// dudosa a segura: Otros 14 (0/10/4), NO JON-ÁT 841 (762/77/2); global 1.462 (1.109/325/28).
// Fila 222, 3/12/2026 (autopsias sin citar): 941B pasa al dórico general (dudosa) y 3355B a NO JON-ÁT (segura): dórico general 191,
// NO JON-ÁT 837 (757/78/2); global 1.464 (1.111/325/28).
// Fila 223, 3/12/2026: 3813A pasa de sin clasificar a la Doris severior, dudosa (17: 11/6/0); global 1.465 (1.111/326/28).
// Fila 224, 8/12/2026: 450A (dudosa) y 3140A (segura) pasan de sin clasificar a NO JON-ÁT (839: 758/79/2); global 1.467 (1.112/327/28).
// Fila 225, 8/12/2026: 995A (antes tesalia dudosa) y 644A (sin clasificar) pasan a NO JON-ÁT, seguras (841: 760/79/2); tesalio 80 (48/29/3); global 1.468 (1.114/326/28).
// Fila 226, 8/12/2026 (noroccidentales sin rasgo propio): 2012A y 3030A pasan al dórico general (seguras), 1078B, 2050A y Lhôte 95A a NO JON-ÁT (seguras)
// y 2552A a la Doris severior (dudosa): dórico general 193, noroccidental 69, Doris severior 18, NO JON-ÁT 844 (763/79/2); global 1.468 (1.119/321/28).
// Fila 227, 9/12/2026: 264A, 442A, 531A y 3297A (dórico general, 129/61/3) y 4105A (jónico-ático, 74/63/2) pasan a dudosas; global 1.468 (1.114/326/28).
// Fila 228, 9/12/2026: 1635B, ática, pasa a dudosa (hιεράν no excluye el tesalio): jónico-ático 73/64/2, ático 9/8; global 1.468 (1.113/327/28).
// Fila 233, 10/12/2026: 998B, 1366B, 1591A, 2639B, 2802B, 3222B, 3261B, 3330A, 3336A, 3677A y 4092A (solo la familia de πάομαι) y 1060A (tesalia) pasan a dudosas: dórico general 118/72/3, tesalio 47/30/3; global 1.468 (1.101/339/28).
// Fila 237, 11/12/2026: 4214A (ἐμὰν, con ᾱ) pasa a NO JON-ÁT, dudosa: no jónico-áticas 845 (763/80/2); global 1.469 (1.101/340/28).
// Fila 238, 13/12/2026 (revisión de los caps. 5 y 6): 157B (solo nombre), 1460B, 2087A y 3975A (dudosas) pasan de sin clasificar al dórico general; 1108A, de NO JON-ÁT
// al dórico general (dudosa); 2196A, de sin clasificar a NO JON-ÁT (dudosa); 160A, 558B, 1616B y 2229A, a seguras; 2423B, 2962B, 3648A y 3693B (mezcla), a dudosas;
// 150A y 934A (tesalias), de solo alfabeto a dudosas; 1088A, a solo nombre: dórico general 198 (121/72/5), NO JON-ÁT 845 (762/81/2), mezcla 95 (40/44/11), tesalio 80 (47/32/1); global 1.474 (1.099/347/28).
// Fila 240, 14/12/2026: 1574B pasa de NO JON-ÁT al dórico general (segura, por el signo Ͱ); 2815A (dórico general) y 2863B (mezcla), de seguras a dudosas:
// dórico general 199 (121/73/5), NO JON-ÁT 844 (761/81/2), mezcla 95 (39/45/11); global 1.474 (1.097/349/28).
// Fila 241, 14/12/2026 (nombres propios como único indicio): 375B y 2156A pasan al dórico general (solo nombre); 27 al grupo no jónico-ático (solo nombre); 2764B, a la mezcla (dudosa):
// dórico general 201 (121/73/7), NO JON-ÁT 871 (761/81/29), mezcla 96 (39/46/11); global 1.504 (1.097/350/57).
// Fila 244, 15/12/2026: 2810A pasa de sin clasificar al jónico-ático (dudosa): jónico-ático-koiné 140 (73/65/2); global 1.505 (1.097/351/57).
// Filas 246-247, 21-22/12/2026 (inscripciones publicadas fuera de las dos ediciones): Skalisti 2021 (AMI 16428) al dórico general (segura) y Alonso Déniz y Méndez Dosuna 2021
// (AMI 8994), Moustakis y Funke 2020 (Misc. 10755,32) y Skalisti 2023 (AMI 8998 y 8991) a NO JON-ÁT (seguras): dórico general 202 (122/73/7), NO JON-ÁT 875 (765/81/29); global 1.510 (1.102/351/57).
// Fila 250, 24/12/2026: 296A (beocio), de segura a dudosa: beocio 16 (8/6/2); global 1.510 (1.101/352/57).
// Fila 251, 25/12/2026: Lhôte 80B, título de la consulta tesalia 80A, deja de contarse aparte: NO JON-ÁT 874 (764/81/29); global 1.509 (1.100/352/57).
// Filas 254-255, 28/12/2026: Lhôte 18 (= DVC 1222A) y 78B (= DVC 1026A) dejan de contarse aparte: NO JON-ÁT 872 (763/80/29); global 1.507 (1.099/351/57).
// Fila 257, 29/12/2026: cada inscripción se cuenta por sus rasgos, con independencia de su relación con otras: Lhôte 80B (segura) y 379B, 1218B, 1361B, 2555B y 2880B (solo nombre) entran en NO JON-ÁT: 878 (764/80/34); global 1.513 (1.100/351/62).
// Fila 258, 29/12/2026: 542A pasa del dórico general a NO JON-ÁT (segura) y 4037A, de NO JON-ÁT a sin clasificar: dórico general 201 (121/73/7), NO JON-ÁT 878 (764/80/34); global 1.512 (1.099/351/62).
// Fila 259, 29/12/2026: 1375B, 2197B, 2203B y 2980, dórico general dudoso; Lhôte 11, mezcla segura; 156A, 163A y 2817B salen de NO JON-ÁT y entran 2749A (segura) y 1850A, 2031B y 2702B (dudosas): dórico general 201 (117/77/7), mezcla 96 (40/45/11), NO JON-ÁT 879 (765/80/34); global 1.513 (1.097/354/62).
// Fila 260, 30/12/2026: 186A, 187A y 190B (beocias) y 307A (tesalia), de seguras a dudosas, porque su alfabeto es objeto de desacuerdo: beocio 16 (5/9/2), tesalio 80 (46/33/1); global 1.513 (1.093/358/62).
// Fila 261, 30/12/2026: 799B, no jónico-ática, de segura a dudosa (τύχας sin contexto): NO JON-ÁT 879 (764/81/34); global 1.513 (1.092/359/62).
// Fila 262, 30/12/2026 (formas en -ας sin contexto): 1735B, 2146B, 2258A, 2357B y 2797A, de seguras a dudosas; 423B (segura) y 747B (dudosa) entran en NO JON-ÁT y 3604B queda sin clasificar: NO JON-ÁT 880 (759/87/34); global 1.514 (1.087/365/62).
// Fila 263, 2/1/2027: 150A (tesalia), de dudosa a segura (alfabeto confirmado por la autopsia): tesalio 80 (47/32/1); global 1.514 (1.088/364/62).
export const TOTAL_CORPUS = 1514;

// Inscripciones de cada capítulo.
export const TOTAL_TES = 80; // fila 225, 8/12/2026: sale 995A (a NO JON-ÁT); fila 216, 30/11/2026: 1060A (doble con el beocio) se cuenta con el tesalio; 75 hasta el 23/10; entran como dudosas 1158B (23/10) y 1352A, 3034B y 995A (24/10, fila 164); 4162B, doble con el jónico (28/10, fila 176)
export const TOTAL_BEOC = 16; // fila 216, 30/11/2026: sale 1060A (al tesalio)
export const TOTAL_SEV = 18; // fila 226, 8/12/2026: entra 2552A (dudosa); fila 223, 3/12/2026: entra 3813A (dudosa)
// Dórico general: Doris mitior 171 + Dórico Magna Grecia 2 (DIALECTO_SUB); dórico noroccidental: Dórico NO (fila 166 de Resúmenes).
// Fila 173, 27/10/2026: 1673B, 3612B y 3871 pasan de Doris mitior a NO JON-ÁT (dórico general 176 → 173; no jónico-áticas 839 → 842).
// Fila 182, 2/11/2026: entra 1993A (-μες; antes eleo): Doris mitior 172 + Dórico Magna Grecia 2 = 174.
// Fila 186, 3/11/2026: entran 257A y 574A: Doris mitior 174 + Dórico Magna Grecia 2 = 176.
// Fila 205, 20/11/2026: entran diez con παμπασία legible: Doris mitior 184 + Dórico Magna Grecia 2 = 186.
// Fila 212, 25/11/2026: sale 135A (a la mezcla): Doris mitior 183 + Dórico Magna Grecia 2 = 185.
// Filas 216-217, 30/11/2026: entran 558B, 1616B y 2229A: Doris mitior 186 + Dórico Magna Grecia 2 = 188.
// Fila 218, 30/11/2026: vuelven 848 y 3174A: Doris mitior 188 + Dórico Magna Grecia 2 = 190.
// Fila 222, 3/12/2026: entra 941B: Doris mitior 189 + Dórico Magna Grecia 2 = 191.
// Fila 226, 8/12/2026: entran 2012A y 3030A: Doris mitior 191 + Dórico Magna Grecia 2 = 193; noroccidental, 69.
// Fila 238, 13/12/2026: entran 157B, 1108A, 1460B, 2087A y 3975A: Doris mitior 196 + Dórico Magna Grecia 2 = 198.
// Fila 240, 14/12/2026: entra 1574B: Doris mitior 197 + Dórico Magna Grecia 2 = 199.
// Fila 241, 14/12/2026: entran 375B y 2156A: Doris mitior 199 + Dórico Magna Grecia 2 = 201.
// Fila 246, 21/12/2026: entra Skalisti 2021 (AMI 16428): Doris mitior 200 + Dórico Magna Grecia 2 = 202.
// Fila 258, 29/12/2026: sale 542A: Doris mitior 199 + Dórico Magna Grecia 2 = 201.
export const TOTAL_DOR = 201;
export const TOTAL_DOR_NO = 69;

// Macrogrupos dialectales del corpus (suman TOTAL_CORPUS), de mayor a menor; DIALECTO_MACRO del Excel (30/11/2026, fila 217).
// Como en los gráficos de la tesis, el macrogrupo Dórico (265) se divide según DIALECTO_SUB en dórico general
// (Doris mitior 188 + Dórico Magna Grecia 2 = 190) y noroccidental (Dórico NO, 75).
// Fuente única de los gráficos “… en contexto” de todos los capítulos; cada macrogrupo lleva su color de DIALECT_COLORS.
export const MACROGRUPOS = [
  { name: "No jónico-ático (sin precisar)", value: 880, color: DIALECT_COLORS.noJonAt },
  { name: "Dórico general", value: TOTAL_DOR, color: DIALECT_COLORS.dorico },
  { name: "Dórico noroccidental", value: TOTAL_DOR_NO, color: DIALECT_COLORS.doricoNO },
  { name: "Jónico-ático-koiné", value: 140, color: DIALECT_COLORS.jonicoAtico },
  { name: "Mezcla dialectal", value: 96, color: DIALECT_COLORS.mezcla },
  { name: "Tesalio", value: TOTAL_TES, color: DIALECT_COLORS.tesalio },
  { name: "Beocio", value: TOTAL_BEOC, color: DIALECT_COLORS.beocio },
  { name: "Doris severior", value: TOTAL_SEV, color: DIALECT_COLORS.severior },
  { name: "Otros", value: 14, color: DIALECT_COLORS.otros },
].sort((a, b) => b.value - a.value);

// Porcentaje del corpus dialectal con coma decimal: pct(75) → "5,0" (en la página inglesa, "5.0").
export const pct = (n, total = TOTAL_CORPUS, dec = 1) => {
  const v = (n / total * 100).toFixed(dec);
  return EN ? v : v.replace(".", ",");
};
// Cifra con el punto de los miles, como en la tesis: miles(1463) → "1.463" (en la página inglesa, "1,463").
export const miles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".");
// Número con coma decimal en la página española y punto en la inglesa: decimal(4.4) → "4,4".
export const decimal = (v) => (EN ? String(v) : String(v).replace(".", ","));
