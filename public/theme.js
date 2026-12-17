// Runs before the page is drawn, so a saved theme does not flash. With nothing saved, the system decides.
try { const t = localStorage.getItem('cm.theme'); if (t) document.documentElement.dataset.theme = t; } catch { /* no storage */ }
