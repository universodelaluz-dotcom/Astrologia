// Arma los diccionarios de lecturas de la app (www/lecturas/xx.js) a partir de
// tools/lecturas/xx.tsv, una línea por texto: inglés<TAB>traducción.
//   node tools/armar-lecturas.cjs [claves.json]
// Con la salida de extraer-textos.cjs cuenta además lo que aún no está
// traducido.
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, 'lecturas');
const out = path.join(__dirname, '..', 'www', 'lecturas');
const holes = s => (s.match(/\{\d+\}/g) || []).sort().join('');
fs.mkdirSync(out, { recursive: true });

// Diccionarios de los PDF: tools/pdf.tsv, una línea por texto en español.
const filas = fs.readFileSync(path.join(__dirname, 'pdf.tsv'), 'utf8').split(/\r?\n/).filter(Boolean);
const idiomas = filas.shift().split('\t').slice(1);
idiomas.forEach((lang, j) => {
  const dict = {};
  filas.forEach((line, i) => {
    const [es, ...tr] = line.split('\t');
    if (tr.length !== idiomas.length) throw new Error(`pdf.tsv:${i + 2}: faltan columnas`);
    if (tr[j] && holes(es) !== holes(tr[j])) throw new Error(`pdf.tsv:${i + 2} (${lang}): los huecos {n} no coinciden`);
    dict[es] = tr[j];
  });
  fs.writeFileSync(path.join(out, 'pdf-' + lang + '.js'),
    '// Generado por tools/armar-lecturas.cjs desde tools/pdf.tsv. No editar a mano.\n' +
    `(window.I18N_PDF = window.I18N_PDF || {}).${lang} = ${JSON.stringify(dict)};\n`);
  console.log('pdf', lang, Object.keys(dict).length, 'textos');
});

for (const file of fs.readdirSync(src).filter(f => f.endsWith('.tsv'))) {
  const lang = file.slice(0, -4);
  const dict = {};
  fs.readFileSync(path.join(src, file), 'utf8').split(/\r?\n/).forEach((line, i) => {
    if (!line) return;
    const [en, tr] = line.split('\t');
    if (!tr) throw new Error(`${file}:${i + 1}: falta la traducción`);
    if (holes(en) !== holes(tr)) throw new Error(`${file}:${i + 1}: los huecos {n} no coinciden`);
    dict[en] = tr;
  });
  fs.writeFileSync(path.join(out, lang + '.js'),
    `// Generado por tools/armar-lecturas.cjs desde tools/lecturas/${file}. No editar a mano.\n` +
    `(window.I18N_TXT = window.I18N_TXT || {}).${lang} = ${JSON.stringify(dict)};\n`);
  console.log(lang, Object.keys(dict).length, 'textos');
  if (process.argv[2]) {
    const keys = Object.values(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))).flat();
    console.log(lang, 'sin traducir (incluye textos en español e interfaz):', keys.filter(k => !dict[k]).length);
  }
}
