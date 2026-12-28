// Saca de la app todos los textos en inglés que acaban en pantalla, como claves
// de los diccionarios de lecturas (www/lecturas/xx.js).
//   node --expose-internals tools/extraer-textos.cjs [salida.json]
// Cada expresión de texto (literal, plantilla o suma) se aplana con {0}, {1}…
// en los huecos y se corta por etiquetas HTML, igual que los nodos de la página.
const fs = require('fs');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');

const SPANISH = /[áéíóúñ¿¡]|(^|\s)(el|la|los|las|de|del|que|tu|tus|una|con|por|para|al|su|más|como|pero|sin|hoy|está|es)(?=\s|$|[.,:;])/i;
const ENWORD = /(^|[\s("'—–·])(the|an|of|and|to|is|are|you|your|with|for|in|on|it|this|that|not|be|or|but|do|does|at|as|from|if|when|what|how)(?=[\s.,:;!?)]|$)/i;
const SKIP = new Set(['sw.js', 'medir.js', 'tema.js', 'traductor.js']);

function parts(n, out) {
  if (n.type === 'Literal' && typeof n.value === 'string') out.push(n.value);
  else if (n.type === 'TemplateLiteral') {
    n.quasis.forEach((q, i) => { out.push(q.value.cooked || ''); if (i < n.expressions.length) out.push(null); });
  } else if (n.type === 'BinaryExpression' && n.operator === '+') { parts(n.left, out); parts(n.right, out); }
  else out.push(null);
}
const isText = n => (n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral' ||
  (n.type === 'BinaryExpression' && n.operator === '+' && (isText(n.left) || isText(n.right)));

function segments(flat) {
  return flat.replace(/<br\s*\/?>/gi, '\u0001').replace(/<\/?[a-zA-Z][^<>]*>/g, '\u0001')
    .replace(/<[a-zA-Z/][^<>\u0001]*$/, '').replace(/^[^<>\u0001]*"\s*>/, '')
    .split('\u0001').map(s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
}

function wanted(s) {
  const lit = s.replace(/\{\d+\}/g, ' ').trim();
  if (!/[A-Za-z]{2}/.test(lit) || /[áéíóúñ¿¡]/.test(lit)) return false;
  // La prosa puede llevar ";" o "=": con cuatro palabras o más no es código.
  const prose = ENWORD.test(lit) && lit.split(/\s+/).length > 4 && !/[{}<>]|="|\w:\s?[\w#-]+;/.test(lit);
  if (!prose && /[{};=<>]|^\W*[#.][\w-]+|https?:|\bpx\b|\d+px|rgba?\(|var\(--|^[a-z0-9_-]+$|^[a-z]+[A-Z]\w*$|="|\.(png|js|wav|jpg)$/.test(lit)) return false;
  if (ENWORD.test(lit)) return true;
  if (SPANISH.test(lit)) return false;
  return /^[^a-z]*[A-Z]/.test(lit) || /\s[a-z]{3,}/.test(lit) || /\{\d+\} [a-z]{3,}/.test(s);
}

const out = {};
const seen = new Set();
const files = ['index.html', ...fs.readdirSync('www').filter(f => f.endsWith('.js') && !SKIP.has(f))];
for (const f of files) {
  const src = fs.readFileSync('www/' + f, 'utf8');
  const codes = f.endsWith('.html') ? [...src.matchAll(/<script(?![^>]*\bsrc)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]) : [src];
  const list = [];
  const add = n => {
    const p = []; parts(n, p);
    let i = 0;
    const flat = p.map(x => x === null ? '{' + (i++) + '}' : x).join('');
    for (let s of segments(flat)) {
      let k = 0; s = s.replace(/\{\d+\}/g, () => '{' + (k++) + '}');
      if (wanted(s) && !seen.has(s)) { seen.add(s); list.push(s); }
    }
  };
  const walk = (n, parentText) => {
    if (!n || typeof n.type !== 'string') return;
    const text = isText(n);
    if (text && !parentText) add(n);
    // Dentro de una suma o plantilla solo se vuelve a empezar en lo que no es texto.
    const inChain = text && (n.type === 'TemplateLiteral' || n.type === 'BinaryExpression');
    for (const key of Object.keys(n)) {
      const v = n[key];
      for (const c of Array.isArray(v) ? v : [v]) {
        if (c && typeof c.type === 'string') {
          const direct = inChain && (c.type === 'Literal' || c.type === 'BinaryExpression' || c.type === 'TemplateElement');
          walk(c, direct);
        }
      }
    }
  };
  for (const c of codes) walk(acorn.parse(c, { ecmaVersion: 'latest' }), false);
  out[f] = list;
}
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out));
let n = 0, ch = 0;
for (const [f, l] of Object.entries(out)) { const c = l.join('').length; n += l.length; ch += c; console.log(f, l.length, c); }
console.log('TOTAL', n, ch);
module.exports = out;
