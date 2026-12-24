/** Checks that the page has no form and that every Apply button opens the checkout page. */
const fs = require('fs');

const CHECKOUT_URL = 'https://project.aksharyogaonline.com/web/checkout/6b2a59cec0b04cdbeaad8395';
const html = fs.readFileSync('index.html', 'utf8');
const js = fs.readFileSync('app.js', 'utf8');
const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
const errors = [];

function check(condition, message) {
  console.log(`${condition ? 'PASS' : 'FAIL'}: ${message}`);
  if (!condition) errors.push(message);
}

const applyLinks = html.match(/<a [^>]*apply-cta[^>]*>/g) || [];
check(applyLinks.length === 5, `5 Apply buttons (found ${applyLinks.length})`);
check(applyLinks.every(tag => tag.includes(`href="${CHECKOUT_URL}"`)), 'every Apply button opens the checkout page');
check(!/<(form|input|select|textarea)\b/.test(html), 'no form fields on the page');
check(!/trigger-apply-modal|modal-application/.test(html + js), 'no leftover form pop-up');
check(!/scholarship\/(submit|config)/.test(js), 'browser code does not call the old form API');
check(!fs.existsSync('apply.html'), 'old form page is gone');
check(
  (vercel.redirects || []).some(r => r.source === '/apply' && r.destination === CHECKOUT_URL),
  '/apply redirects to the checkout page'
);

check(!/submission-count|Applications Received/.test(html + js), 'no applications counter');

const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const broken = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]).filter(id => !ids.has(id));
check(broken.length === 0, `all in-page links resolve ${broken.join(', ')}`);

process.exit(errors.length ? 1 : 0);
