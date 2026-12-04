// Drives the real app page (dist/test.html, wired to in-memory fakes) in Chromium.
// Run: node billing/build.mjs --pdfmake-dir <pdfmake/build>; node billing/test/ui.test.cjs <screenshotDir>
const path = require('path');
const { chromium } = require('playwright');
const assert = require('assert/strict');
const out = process.argv[2] || '.';
const page_ = 'file://' + path.join(__dirname, '..', 'dist', 'test.html');

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', (d) => d.accept());
  const shot = (n) => page.screenshot({ path: path.join(out, n + '.png'), fullPage: true });
  const idle = () => page.waitForFunction(() => document.getElementById('busy').hidden, null, { timeout: 15000 });
  const gst = (s14) => page.evaluate((s) => s + PB.gstinCheckChar(s), s14);

  await page.goto(page_);
  await idle();
  // First run: no GSTIN yet, so the app opens Settings.
  await page.waitForSelector('[data-s="firm.gstin"]');
  await shot('01-settings-first-run');
  const firm = await gst('07ABCDE1234F1Z');
  await page.fill('[data-s="firm.address1"]', '1 Sample Road, Sample Nagar');
  await page.fill('[data-s="firm.pin"]', '110001');
  await page.fill('[data-s="firm.gstin"]', firm.toLowerCase());
  assert.match(await page.textContent('[data-s="firm.gstin"] + .hint'), /Delhi/);
  await page.fill('[data-s="bank.name"]', 'Sample Bank');
  await page.fill('[data-s="bank.accountNo"]', '000011112222');
  await page.fill('[data-s="bank.ifsc"]', 'SAMP0000001');
  await page.fill('[data-s="bank.upi"]', 'proline@upi');
  await page.click('.sticky-actions [data-action="settings-save"]');
  await page.waitForFunction(() => /Settings saved/.test(document.getElementById('toast').textContent));
  await idle();

  // Items: starter list.
  await page.click('.tabs [data-view="items"]');
  await page.click('[data-action="items-starter"]');
  await page.waitForSelector('tr[data-item-edit]');
  await idle();
  assert.ok((await page.$$('tr[data-item-edit]')).length >= 8);
  await shot('02-items');

  // Customer with two GSTINs.
  await page.click('.tabs [data-view="parties"]');
  await page.click('[data-action="party-new"]');
  await page.fill('#party-form [name="name"]', 'Sample Customer Pvt Ltd');
  await page.fill('#party-form [name="email"]', 'buyer@example.com');
  await page.fill('fieldset.reg[data-reg="0"] [data-r="gstin"]', await gst('07AAACS1234A1Z'));
  await page.fill('fieldset.reg[data-reg="0"] [data-r="label"]', 'Delhi HO');
  await page.fill('fieldset.reg[data-reg="0"] [data-r="address"]', '12 Sample Road');
  await page.fill('fieldset.reg[data-reg="0"] [data-r="city"]', 'New Delhi');
  await page.click('[data-action="reg-add"]');
  await page.fill('fieldset.reg[data-reg="1"] [data-r="gstin"]', await gst('27AAACS1234A1Z'));
  await page.fill('fieldset.reg[data-reg="1"] [data-r="label"]', 'Pune site');
  await page.fill('fieldset.reg[data-reg="1"] [data-r="city"]', 'Pune');
  assert.equal(await page.inputValue('fieldset.reg[data-reg="1"] [data-r="stateCode"]'), '27');
  await shot('03-party-form');
  await page.click('#party-form button.primary');
  await page.waitForSelector('[data-party]');
  await idle();
  assert.equal((await page.$$('[data-party]')).length, 1);
  // Vendor.
  await page.click('[data-action="party-new"]');
  await page.fill('#party-form [name="name"]', 'Sample Charger Maker');
  await page.selectOption('#party-form [name="role"]', 'Vendor');
  await page.fill('fieldset.reg[data-reg="0"] [data-r="gstin"]', await gst('06AABCS9999K1Z'));
  await page.click('#party-form button.primary');
  await page.waitForFunction(() => document.querySelectorAll('[data-party]').length === 2);
  await idle();

  // New tax invoice to the Pune registration: IGST.
  await page.click('.new [data-new="INV"]');
  await page.waitForSelector('[data-party-pick]');
  await idle();
  await page.fill('[data-party-pick]', 'Sample Customer Pvt Ltd');
  await page.dispatchEvent('[data-party-pick]', 'change');
  await page.waitForSelector('[data-reg-pick]');
  const pune = await page.$eval('[data-reg-pick]', (s) => [...s.options].find((o) => o.textContent.includes('Pune')).value);
  await page.selectOption('[data-reg-pick]', pune);
  assert.equal(await page.inputValue('[data-pos]'), '27');
  await page.fill('.line[data-i="0"] [data-k="name"]', 'AC EV charger (7.4 kW)');
  await page.dispatchEvent('.line[data-i="0"] [data-k="name"]', 'change');
  assert.equal(await page.inputValue('.line[data-i="0"] [data-k="hsn"]'), '85044090');
  await page.fill('.line[data-i="0"] [data-k="rate"]', '50000');
  await page.click('[data-action="line-add"]');
  await page.fill('.line[data-i="1"] [data-k="name"]', 'Installation and commissioning of EV charger');
  await page.dispatchEvent('.line[data-i="1"] [data-k="name"]', 'change');
  await page.fill('.line[data-i="1"] [data-k="rate"]', '10000');
  assert.match(await page.textContent('#totals'), /IGST/);
  assert.match(await page.textContent('#totals .grand'), /64,300\.00/);
  assert.match(await page.textContent('#tax-mode'), /Other state: IGST/);
  await page.fill('[data-f="refs.dueDate"]', '2026-11-08');
  await shot('04-invoice-draft');
  await page.click('.doc-head [data-action="doc-save"]');
  await page.waitForFunction(() => /Draft saved/.test(document.getElementById('toast').textContent));
  await idle();
  // Preview.
  await page.click('.doc-head [data-action="doc-preview"]');
  await page.waitForSelector('#pdf-pages canvas', { timeout: 30000 });
  await page.waitForTimeout(500);
  await shot('04b-preview');
  await page.click('.pdf-head [data-close]');
  // Finalise.
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.waitForSelector('#cb-ok');
  assert.match(await page.textContent('#modal-body'), /PEW\/\d\d-\d\d\/0001/);
  await page.click('#cb-ok');
  await page.waitForFunction(() => document.querySelector('.doc-head h1') && /PEW\/\d\d-\d\d\/0001/.test(document.querySelector('.doc-head h1').textContent));
  await page.waitForFunction(() => /Open PDF in Drive/.test(document.querySelector('.doc-head').textContent), null, { timeout: 20000 });
  await idle();
  const mails = await page.evaluate(() => FAKE.mails.length);
  assert.equal(mails, 1);
  const pdfBytes = await page.evaluate(() => { const f = Object.values(FAKE.files).find((x) => /0001/.test(x.getName())); return f.getBytes ? 0 : f.getBlob().getBytes().length; });
  assert.ok(pdfBytes > 20000, 'a real PDF was stored (' + pdfBytes + ' bytes)');
  await shot('05-invoice-final');

  // Make a proforma with an annexure, finalise, then turn it into a tax invoice.
  await page.click('.new [data-new="PI"]');
  await page.waitForSelector('[data-party-pick]');
  await idle();
  await page.fill('[data-party-pick]', 'Sample Customer Pvt Ltd');
  await page.dispatchEvent('[data-party-pick]', 'change');
  await page.waitForSelector('[data-reg-pick]');
  assert.equal(await page.inputValue('[data-pos]'), '07');
  await page.fill('.line[data-i="0"] [data-k="name"]', 'DC fast charger');
  await page.dispatchEvent('.line[data-i="0"] [data-k="name"]', 'change');
  await page.fill('.line[data-i="0"] [data-k="rate"]', '650000');
  await page.fill('.line[data-i="0"] [data-k="discountPct"]', '2');
  await page.check('[data-f="annexure.enabled"]');
  await page.waitForSelector('[data-action="annex-add"]');
  await page.click('[data-action="annex-add"]');
  await page.fill('.annex-row[data-ai="0"] [data-ak="description"]', 'DC charger 60 kW');
  await page.fill('.annex-row[data-ai="0"] [data-ak="spec"]', 'CCS2 dual gun, OCPP 1.6J');
  assert.match(await page.textContent('#totals'), /CGST/);
  await page.fill('[data-f="refs.vehicleNo"]', 'DL1AB1234');
  await shot('06-proforma-annexure');
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.click('#cb-ok');
  await page.waitForFunction(() => /PEW-PI\/\d\d-\d\d\/0001/.test(document.querySelector('.doc-head h1').textContent));
  await page.waitForFunction(() => /Make tax invoice/.test(document.querySelector('.doc-head').textContent), null, { timeout: 20000 });
  await idle();
  await page.click('.doc-head [data-action="doc-to-invoice"]');
  assert.equal(await page.inputValue('[data-f="refs.piNumber"]'), await page.evaluate(() => PBApp.S.docs.find((d) => d.type === 'PI').number));
  assert.equal(await page.inputValue('[data-f="refs.vehicleNo"]'), 'DL1AB1234', 'the vehicle number goes from the proforma to the invoice');
  assert.match(await page.textContent('#toast'), /made from PEW-PI\/\d\d-\d\d\/0001\./, 'the toast names the proforma');
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.click('#cb-ok');
  await page.waitForFunction(() => /PEW\/\d\d-\d\d\/0002/.test(document.querySelector('.doc-head h1').textContent));
  await idle();

  // Purchase order from the Haryana vendor (IGST into Delhi).
  await page.click('.new [data-new="PO"]');
  await page.waitForSelector('[data-party-pick]');
  await idle();
  await page.fill('[data-party-pick]', 'Sample Charger Maker');
  await page.dispatchEvent('[data-party-pick]', 'change');
  await page.waitForFunction(() => /Sample Charger Maker/.test(document.querySelector('.party-box') ? document.querySelector('.party-box').textContent : ''));
  await page.fill('.line[data-i="0"] [data-k="name"]', 'AC EV charger (7.4 kW)');
  await page.dispatchEvent('.line[data-i="0"] [data-k="name"]', 'change');
  await page.fill('.line[data-i="0"] [data-k="qty"]', '10');
  await page.fill('.line[data-i="0"] [data-k="rate"]', '38000');
  assert.match(await page.textContent('#tax-mode'), /IGST/);
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.click('#cb-ok');
  await page.waitForFunction(() => /PEW-PO\/\d\d-\d\d\/0001/.test(document.querySelector('.doc-head h1').textContent));
  await idle();
  await shot('07-po-final');

  // Cancel the first invoice.
  await page.click('.tabs [data-view="docs"]');
  await page.waitForSelector('tr[data-open]');
  await shot('08-documents');
  const firstInv = await page.evaluate(() => PBApp.S.docs.find((d) => /\/0001$/.test(d.number) && d.type === 'INV').id);
  await page.click(`tr[data-open="${firstInv}"]`);
  await page.waitForSelector('.doc-head [data-action="doc-cancel"]');
  await page.click('.doc-head [data-action="doc-cancel"]');
  await page.fill('#cancel-form [name="reason"]', 'Wrong registration chosen');
  await page.click('#cancel-form .btn.danger');
  await page.waitForFunction(() => /Cancelled/.test(document.querySelector('.doc-head').textContent), null, { timeout: 20000 });
  await idle();

  // ---- Numbering in the owner's style (PEW/2627/07), past invoices pasted from Excel, reuse, amend, cancel from the list
  await page.click('.tabs [data-view="settings"]');
  await page.selectOption('[data-s="series.fyStyle"]', '2627');
  await page.selectOption('[data-s="series.pad"]', '2');
  await page.click('.sticky-actions [data-action="settings-save"]');
  await page.waitForFunction(() => /Settings saved/.test(document.getElementById('toast').textContent));
  await idle();
  const fyC = await page.evaluate(() => PB.fy(PB.today()).compact);
  assert.equal(await page.evaluate(() => PBApp.S.series.INV.next), 'PEW/' + fyC + '/03', 'the 26-27 style numbers count in the same series');

  const dmy = await page.evaluate(() => { const t = PB.today().split('-'); return t[2] + '-' + t[1] + '-' + t[0]; });
  const puneGstin = await gst('27AAACS1234A1Z');
  const H = ['Type', 'Doc no.', 'Status', 'Date', 'Customer or vendor', 'GSTIN', 'Address', 'City', 'PIN', 'State', 'Place of supply', 'Item', 'Item details', 'Goods or service', 'HSN/SAC', 'Qty', 'Unit', 'Rate', 'Discount %', 'GST %', 'Rates include GST', 'Round off', 'Reverse charge', 'Reference', 'Notes', 'Cancel reason'];
  const row = (o) => H.map((h) => (o[h] == null ? '' : o[h])).join('\t');
  const base = { Type: 'Invoice', Date: dmy, 'Customer or vendor': 'Sample Customer Pvt Ltd', GSTIN: puneGstin, Item: 'Armoured copper cable', 'Goods or service': 'Goods', 'HSN/SAC': '8544', Qty: 45, Unit: 'Mtr', Rate: 310, 'GST %': 18, 'Round off': 'No' };
  const pasteRows = (rows) => [H.join('\t')].concat(rows.map(row)).join('\n');
  await page.click('.tabs [data-view="import"]');
  await page.waitForSelector('[data-imppaste]');
  // A number already used makes the import refuse everything.
  await page.fill('[data-imppaste]', pasteRows([{ ...base, 'Doc no.': 'PEW/26-27/0002', Status: 'Final' }]));
  await page.click('[data-action="imp-read-paste"]');
  await page.waitForSelector('#imp-preview .alert');
  assert.match(await page.textContent('#imp-preview .alert'), /already used in this app/);
  assert.equal(await page.$eval('[data-action="imp-run"]', (b) => b.disabled), true);
  await page.fill('[data-imppaste]', pasteRows([
    { ...base, 'Doc no.': `PEW/${fyC}/05`, Status: 'Issued' },
    { Type: 'Invoice', 'Doc no.': `PEW/${fyC}/05`, Item: 'Installation and commissioning of EV charger', 'HSN/SAC': '995461', Qty: 1, Unit: 'Job', Rate: 7500, 'GST %': 18 },
    { ...base, 'Doc no.': `PEW/${fyC}/06`, Status: 'Canceled', 'Cancel reason': 'Wrong rate' },
    { ...base, 'Doc no.': `PEW/${fyC}/07`, Status: 'Final' },
    { Type: 'Proforma', 'Doc no.': 'A', Status: 'Draft', Date: dmy, 'Customer or vendor': 'Imported Buyer LLP', Address: '5 Market Road', City: 'Noida', State: 'Uttar Pradesh', Item: 'DC fast charger', Qty: 1, Rate: 650000, 'GST %': 5, 'HSN/SAC': '85044090' },
    { ...base, 'Doc no.': 'X', 'Customer or vendor': 'EXAMPLE Customer Pvt Ltd', Status: 'Final' }
  ]));
  await page.click('[data-action="imp-read-paste"]');
  await page.waitForFunction(() => document.querySelector('#imp-preview') && !document.querySelector('#imp-preview .alert'));
  const prev = await page.textContent('#imp-preview');
  assert.match(prev, /4 documents/);
  assert.match(prev, /1 EXAMPLE row skipped/);
  assert.match(prev, /Imported Buyer LLP/);
  await shot('11-import-preview');
  const mailsBeforeImport = await page.evaluate(() => FAKE.mails.length);
  await page.click('[data-action="imp-run"]');
  await page.waitForSelector('#cb-ok');
  await page.click('#cb-ok');
  await page.waitForFunction(() => /4 documents imported/.test(document.getElementById('toast').textContent), null, { timeout: 20000 });
  await idle();
  assert.equal(await page.evaluate(() => PBApp.S.series.INV.next), 'PEW/' + fyC + '/08');
  assert.deepEqual(await page.evaluate(() => PBApp.S.series.INV.reuse), ['PEW/26-27/0001', 'PEW/' + fyC + '/06']);
  assert.equal(await page.evaluate(() => PBApp.S.parties.some((p) => p.name === 'Imported Buyer LLP')), true);
  assert.equal(await page.evaluate(() => FAKE.mails.length), mailsBeforeImport, 'imported documents are not emailed');

  // A new invoice takes a cancelled number again, chosen from the Number list.
  await page.click('.new [data-new="INV"]');
  await page.waitForSelector('[data-numsel]');
  await idle();
  const numOpts = await page.$$eval('[data-numsel] option', (o) => o.map((x) => x.textContent));
  assert.equal(numOpts[0], 'Next in series: PEW/' + fyC + '/08');
  assert.ok(numOpts.includes('PEW/' + fyC + '/06 (cancelled, give again)'), numOpts.join(' | '));
  assert.equal(numOpts[numOpts.length - 1], 'Type a number…');
  await page.fill('[data-party-pick]', 'Sample Customer Pvt Ltd');
  await page.dispatchEvent('[data-party-pick]', 'change');
  await page.waitForSelector('[data-reg-pick]');
  // Paste two lines copied from Excel.
  await page.click('[data-action="lines-paste"]');
  await page.fill('#paste-form [name="rows"]', 'Item\tHSN/SAC\tQty\tUnit\tRate\tGST %\nArmoured copper cable\t8544\t20\tMtr\t310\t18\nEarthing kit\t8538\t1\tSet\t3500\t18');
  await page.click('#paste-form .btn.primary');
  await page.waitForFunction(() => document.querySelectorAll('#lines .line').length === 2);
  assert.match(await page.textContent('#totals .grand'), /11,446\.00/);
  await page.selectOption('[data-numsel]', 'reuse:PEW/' + fyC + '/06');
  assert.match(await page.textContent('.hint.warn'), /GST rule 46/);
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.waitForSelector('#cb-ok');
  assert.match(await page.textContent('#modal-body'), new RegExp('PEW/' + fyC + '/06'));
  await page.click('#cb-ok');
  await page.waitForFunction((n) => document.querySelector('.doc-head h1') && document.querySelector('.doc-head h1').textContent.includes(n), 'PEW/' + fyC + '/06', { timeout: 20000 });
  await page.waitForFunction(() => /Open PDF in Drive/.test(document.querySelector('.doc-head').textContent), null, { timeout: 20000 });
  await idle();
  assert.deepEqual(await page.evaluate(() => PBApp.S.series.INV.reuse), ['PEW/26-27/0001']);

  // Typing a number that is already used is stopped before finalising.
  await page.click('.new [data-new="INV"]');
  await page.waitForSelector('[data-numsel]');
  await idle();
  await page.fill('[data-party-pick]', 'Sample Customer Pvt Ltd');
  await page.dispatchEvent('[data-party-pick]', 'change');
  await page.waitForSelector('[data-reg-pick]');
  await page.fill('.line[data-i="0"] [data-k="name"]', 'Armoured copper cable');
  await page.dispatchEvent('.line[data-i="0"] [data-k="name"]', 'change');
  await page.selectOption('[data-numsel]', 'manual');
  await page.fill('[data-numtext]', 'PEW/' + fyC + '/05');
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.waitForSelector('.alert');
  assert.match(await page.textContent('.alert'), /already used/);
  await page.click('.tabs [data-view="docs"]');

  // Amend from the list: same number, new contents, marked Amended.
  await page.waitForSelector('tr[data-open]');
  const inv05 = await page.evaluate((n) => PBApp.S.docs.find((d) => d.number === n).id, 'PEW/' + fyC + '/05');
  await page.click(`[data-row-action="amend"][data-id="${inv05}"]`);
  await page.waitForSelector('#cb-ok');
  await page.click('#cb-ok');
  await page.waitForSelector('[data-action="amend-save"]');
  assert.match(await page.textContent('.doc-head h1'), /Amending/);
  await page.fill('.line[data-i="0"] [data-k="qty"]', '50');
  await page.click('.doc-head [data-action="amend-save"]');
  await page.fill('#amend-form [name="reason"]', 'Cable length corrected');
  await page.click('#amend-form .btn.primary');
  await page.waitForFunction(() => /amended/.test(document.getElementById('toast').textContent), null, { timeout: 20000 });
  await idle();
  assert.match(await page.textContent('.doc-head'), /Amended once/);
  await shot('12-amended');
  // Generate the PDF again: same number, the PDF in Drive is replaced (old one in the bin).
  const pdfBefore = await page.evaluate(() => PBApp.S.doc.meta.pdfFileId);
  await page.click('.doc-head [data-action="doc-regenerate"]');
  await page.waitForSelector('#regen-form');
  await page.click('#regen-form .btn.primary');
  await page.waitForFunction(() => /old one replaced/.test(document.getElementById('toast').textContent), null, { timeout: 20000 });
  await idle();
  const regen = await page.evaluate((old) => ({ now: PBApp.S.doc.meta.pdfFileId, oldTrashed: FAKE.files[old].trashed, nowTrashed: FAKE.files[PBApp.S.doc.meta.pdfFileId].trashed }), pdfBefore);
  assert.notEqual(regen.now, pdfBefore);
  assert.equal(regen.oldTrashed, true);
  assert.equal(regen.nowTrashed, false);
  await page.click('.tabs [data-view="docs"]');
  await page.waitForSelector('tr[data-open]');
  assert.match(await page.textContent(`tr[data-open="${inv05}"]`), /Amended/);

  // Cancel from the list.
  const inv07 = await page.evaluate((n) => PBApp.S.docs.find((d) => d.number === n).id, 'PEW/' + fyC + '/07');
  await page.click(`[data-row-action="cancel"][data-id="${inv07}"]`);
  await page.waitForSelector('#cancel-form');
  await page.fill('#cancel-form [name="reason"]', 'Order withdrawn');
  await page.click('#cancel-form .btn.danger');
  await page.waitForFunction((id) => PBApp.S.docs.find((d) => d.id === id).status === 'CANCELLED', inv07, { timeout: 20000 });
  await idle();
  assert.ok((await page.evaluate(() => PBApp.S.series.INV.reuse)).includes('PEW/' + fyC + '/07'));
  await shot('13-documents-after-import');

  // Templates download as .csv and .xlsx; an items .xlsx can be uploaded.
  await page.click('.tabs [data-view="import"]');
  await page.click('[data-impkind="items"]');
  const [dlCsv] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="tpl-csv"]')]);
  assert.equal(dlCsv.suggestedFilename(), 'Proline billing import - items.csv');
  const [dlX] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="tpl-xlsx"]')]);
  assert.equal(dlX.suggestedFilename(), 'Proline billing import - items.xlsx');
  const XLSX = require('xlsx');
  const tplPath = path.join(out, 'items-template.xlsx');
  await dlX.saveAs(tplPath);
  const twb = XLSX.readFile(tplPath);
  assert.deepEqual(twb.SheetNames, ['Fill here', 'How to fill']);
  const filled = XLSX.utils.sheet_to_json(twb.Sheets['Fill here'], { header: 1 });
  filled.push(['Surge protector Type 2', 'For DB box', 'Goods', 8536, 'Nos', 2400, 18, 'Electrical']);
  const upWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(upWb, XLSX.utils.aoa_to_sheet(filled), 'Fill here');
  const upPath = path.join(out, 'items-filled.xlsx');
  XLSX.writeFile(upWb, upPath);
  await page.setInputFiles('[data-impfile]', upPath);
  await page.waitForSelector('#imp-preview');
  assert.match(await page.textContent('#imp-preview'), /1 item: 1 new/);
  assert.match(await page.textContent('#imp-preview'), /2 EXAMPLE rows skipped/);
  await page.click('[data-action="imp-run"]');
  await page.waitForFunction(() => /1 items added/.test(document.getElementById('toast').textContent));
  assert.ok(await page.evaluate(() => PBApp.S.products.some((p) => p.name === 'Surge protector Type 2' && p.hsn === '8536')));

  // Delivery challan (owner, 24 Nov): no GST columns, an approximate value, vehicle number, its own series.
  await page.click('.new [data-new="DC"]');
  await page.waitForSelector('[data-party-pick]');
  await idle();
  await page.fill('[data-party-pick]', 'Sample Customer Pvt Ltd');
  await page.dispatchEvent('[data-party-pick]', 'change');
  await page.waitForFunction(() => /Sample Customer/.test(document.querySelector('.party-box') ? document.querySelector('.party-box').textContent : ''));
  assert.equal(await page.$('.line [data-k="gstRate"]'), null, 'no GST on a challan line');
  assert.equal(await page.$('[data-f="reverseCharge"]'), null, 'no reverse charge on a challan');
  assert.match(await page.textContent('#tax-mode'), /No GST/);
  await page.click('[data-action="lines-paste"]');
  await page.fill('#paste-form [name="rows"]', 'Cable tray with cover;;73089090;15;Mtr;;;\nCable tie 300 mm;;39269099;1;Pkt;;;');
  await page.click('#paste-form .btn.primary');
  await page.waitForFunction(() => document.querySelectorAll('#lines .line').length === 2);
  assert.equal(await page.inputValue('.line[data-i="1"] [data-k="unit"]'), 'Pkt');
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.waitForSelector('.alert');
  assert.match(await page.textContent('.alert'), /approximate value/);
  await page.fill('[data-f="declaredValue"]', '49000');
  await page.fill('[data-f="refs.vehicleNo"]', 'DL1AB1234');
  assert.match(await page.textContent('#totals'), /Approx\. value of goods₹ 49,000\.00/);
  assert.match(await page.textContent('#totals'), /Forty-Nine Thousand/);
  assert.ok(!/e-way bill/.test(await page.textContent('#totals')), 'under ₹50,000');
  await shot('13-challan-draft');
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.waitForSelector('#cb-ok');
  assert.match(await page.textContent('#modal'), /Approx\. value of goods: ₹ 49,000\.00/);
  await page.click('#cb-ok');
  await page.waitForFunction((n) => document.querySelector('.doc-head h1').textContent.indexOf(n) >= 0, 'PEW-DC/' + fyC + '/01');
  await idle();
  assert.equal(await page.evaluate(() => PBApp.S.doc.refs.vehicleNo), 'DL1AB1234');
  assert.equal(await page.inputValue('.line[data-i="0"] [data-k="rate"]'), '', 'a challan line without a rate stays empty, not 0');
  assert.equal(await page.evaluate(() => PBApp.S.series.DC.next), 'PEW-DC/' + fyC + '/02');
  // From a final proforma: a challan draft with its lines and parties, the proforma as the reference.
  const pi = await page.evaluate(() => PBApp.S.docs.find((d) => d.type === 'PI' && d.status === 'FINAL').id);
  await page.click('.tabs [data-view="docs"]');
  await page.waitForSelector(`tr[data-open="${pi}"]`);
  await page.click(`tr[data-open="${pi}"]`);
  await page.waitForSelector('.doc-head [data-action="doc-to-challan"]');
  assert.ok(await page.$('.doc-head [data-action="doc-to-quotation"]'), 'a final proforma can be made into a quotation');
  await page.click('.doc-head [data-action="doc-to-challan"]');
  await page.waitForFunction(() => /New delivery challan/.test(document.querySelector('.doc-head h1').textContent));
  assert.equal(await page.inputValue('[data-f="refs.invoiceRef"]'), await page.evaluate((id) => PBApp.S.docs.find((d) => d.id === id).number, pi));
  assert.ok(await page.evaluate(() => PBApp.S.doc.items.length > 0 && PBApp.S.doc.type === 'DC'));
  await page.click('.doc-head [data-action="doc-save"]');
  await page.waitForFunction(() => /Draft saved/.test(document.getElementById('toast').textContent));
  await idle();

  // Signed black-and-white PDF (owner, 24 Nov): the stamp and signature print only there unless Settings say every PDF.
  await page.click('.tabs [data-view="settings"]');
  await page.waitForSelector('[data-s="sign.use"]');
  assert.equal(await page.inputValue('[data-s="sign.use"]'), 'bw');
  const sigPath = path.join(out, 'test-signature.png');
  require('fs').writeFileSync(sigPath, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAADwAAAAYCAYAAACmwZ5SAAAAh0lEQVR42u3YsQ2AMAwEwA9iDuoMwHBUFFQMxwCpWSRpERIFViCx37/B5a3IMkCWAABx3jIDNh1rGNgaHu8vYBF5nWC6hh3sYAf3mSku+fUvbQ2nEvyEO9MeVINrw7oC/4VrAm6J+xzcG64aWANMDNaMEzesFSfatCxhfZcG28WD4bZF1zBdCvXGLh/4W73PAAAAAElFTkSuQmCC', 'base64'));
  await page.setInputFiles('[data-upload="signature"]', sigPath);
  await page.waitForFunction(() => /Image saved/.test(document.getElementById('toast').textContent));
  await idle();
  assert.ok(await page.$('#img-signature img'), 'the signature preview shows');
  const finalInv = await page.evaluate(() => PBApp.S.docs.find((d) => d.type === 'INV' && d.status === 'FINAL').id);
  await page.click('.tabs [data-view="docs"]');
  await page.waitForSelector(`tr[data-open="${finalInv}"]`);
  await page.click(`tr[data-open="${finalInv}"]`);
  await page.waitForSelector('.doc-head [data-action="doc-download-signed"]');
  await idle();
  const [dlSigned] = await Promise.all([page.waitForEvent('download'), page.click('.doc-head [data-action="doc-download-signed"]')]);
  assert.match(dlSigned.suggestedFilename(), / \(signed\)\.pdf$/);
  const signedBytes = require('fs').readFileSync(await dlSigned.path());
  assert.ok(signedBytes.length > 10000 && signedBytes.slice(0, 5).toString() === '%PDF-', 'a real PDF');

  // Quotation (owner, 4 Dec): own series, no bank details by default, its own phone, signatory off; then a proforma from it.
  await page.click('.new [data-new="QT"]');
  await page.waitForFunction(() => /New quotation/.test(document.querySelector('.doc-head h1').textContent));
  await idle();
  await page.fill('[data-party-pick]', 'Sample Customer Pvt Ltd');
  await page.dispatchEvent('[data-party-pick]', 'change');
  await page.waitForSelector('[data-reg-pick]');
  await page.fill('.line[data-i="0"] [data-k="name"]', 'Site survey');
  await page.dispatchEvent('.line[data-i="0"] [data-k="name"]', 'change');
  await page.fill('.line[data-i="0"] [data-k="qty"]', '17');
  await page.fill('.line[data-i="0"] [data-k="rate"]', '3000');
  assert.ok(await page.$('[data-f="refs.validTill"]'), 'a quotation has a validity date');
  assert.equal(await page.isChecked('[data-f="print.bank"]'), false, 'a quotation starts without bank details');
  assert.equal(await page.isChecked('[data-f="print.sign"]'), true);
  await page.fill('[data-f="print.phone"]', '+91 00000 22222');
  await page.uncheck('[data-f="print.sign"]');
  await shot('15-quotation-draft');
  await page.click('.doc-head [data-action="doc-finalise"]');
  await page.click('#cb-ok');
  await page.waitForFunction(() => /PEW-QT\//.test(document.querySelector('.doc-head h1').textContent), null, { timeout: 20000 });
  await page.waitForFunction(() => /Make proforma/.test(document.querySelector('.doc-head').textContent), null, { timeout: 20000 });
  await idle();
  const qtNo = await page.evaluate(() => PBApp.S.doc.number);
  assert.equal(await page.evaluate(() => PBApp.S.doc.print.sign), false);
  await page.click('.doc-head [data-action="doc-to-proforma"]');
  await page.waitForFunction(() => /New proforma invoice/.test(document.querySelector('.doc-head h1').textContent));
  assert.equal(await page.inputValue('[data-f="refs.quoteRef"]'), qtNo, 'the quotation number goes on the proforma');
  assert.equal(await page.isChecked('[data-f="print.bank"]'), true, 'a proforma asks for payment: bank details on');
  assert.equal(await page.isChecked('[data-f="print.sign"]'), false, 'the signatory choice goes along');
  assert.equal(await page.inputValue('[data-f="print.phone"]'), '+91 00000 22222');
  assert.match(await page.textContent('#toast'), new RegExp('made from ' + qtNo.replace(/\//g, '\\/')));
  await page.click('.doc-head [data-action="doc-save"]');
  await page.waitForFunction(() => /Draft saved/.test(document.getElementById('toast').textContent));
  await idle();
  // A proforma draft made into a quotation: its own terms go along.
  await page.fill('[data-f="terms"]', 'Survey terms for this deal.');
  await page.click('.doc-head [data-action="doc-to-quotation"]');
  await page.waitForFunction(() => /New quotation/.test(document.querySelector('.doc-head h1').textContent));
  assert.equal(await page.inputValue('[data-f="terms"]'), 'Survey terms for this deal.');
  assert.equal(await page.isChecked('[data-f="print.bank"]'), false);
  assert.equal(await page.evaluate(() => PBApp.S.docs.filter((d) => d.type === 'PI' && d.status === 'DRAFT').length >= 1), true, 'the changed proforma draft was saved first');
  await page.click('.doc-head [data-action="doc-save"]');
  await page.waitForFunction(() => /Draft saved/.test(document.getElementById('toast').textContent));
  await idle();
  await page.click('.tabs [data-view="docs"]');
  await page.click('[data-ftype="QT"]');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('table.list tbody tr')].length), 2, 'the Quotations filter lists the two quotations');
  await shot('16-quotations-list');

  // Series check: no gaps.
  await page.click('.tabs [data-view="settings"]');
  await page.click('[data-action="series-check"]');
  await page.waitForSelector('#series-result li');
  const check = await page.textContent('#series-result');
  assert.ok(!/Used twice/.test(check), check);
  assert.match(check, /Given again after cancelling: 6/);
  await shot('09-settings-series');

  // Phone layout.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('.new [data-new="INV"]');
  await page.waitForSelector('[data-party-pick]');
  await idle();
  await page.waitForSelector('.line');
  await page.screenshot({ path: path.join(out, '10-phone-invoice.png'), fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert.equal(overflow, false, 'no sideways scrolling on a phone');
  await page.click('.new [data-new="DC"]');
  await page.waitForFunction(() => /New delivery challan/.test(document.querySelector('.doc-head h1').textContent));
  await page.screenshot({ path: path.join(out, '14-phone-challan.png'), fullPage: true });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), false, 'challan: no sideways scrolling on a phone');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('.new .btn')].every((b) => b.scrollWidth <= b.clientWidth + 1)), true, 'the five new-document buttons fit on a phone');

  assert.deepEqual(errors, []);
  console.log('UI flow passed: settings, items, parties, invoice IGST, proforma + annexure → invoice, PO, cancel, number style 2627, import by paste, reuse a cancelled number, typed number check, paste lines, amend and cancel from the list, generate the PDF again, templates, xlsx upload, delivery challan, challan from a proforma, signed black-and-white PDF, series check, phone layout');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
