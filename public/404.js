// The page for addresses that do not exist has its text in every language. This shows the one the site would use: see loadSettings in src/lib/storage.ts.
let lang;
try { lang = JSON.parse(localStorage.getItem('cm.settings')).lang; } catch { /* nothing saved */ }
const texts = [...document.querySelectorAll('[data-l]')];
if (!texts.some(e => e.dataset.l === lang)) lang = navigator.language.startsWith('pt') ? 'pt' : 'en';
for (const e of texts) e.hidden = e.dataset.l !== lang;
document.documentElement.lang = lang;
document.title = `${document.querySelector(`[data-l="${lang}"] h1`).textContent} · Sea Trials`;
