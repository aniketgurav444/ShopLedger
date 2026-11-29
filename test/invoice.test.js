var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(id, name, price, qty, hsn, gstRate) {
  return { id: id, name: name, price: price, qty: qty, hsn: hsn, gstRate: gstRate };
}

function figuresFor(id, items, coupon) {
  var order = { id: id, items: items, coupon: coupon };
  return {
    invoice: invoice.computeInvoiceFigures(order),
    pricing: pricing.computeTotals(items, coupon)
  };
}

test('CURRENT BEHAVIOUR: order #1001 mixed 5% and 12% lines without a coupon', function () {
  var result = figuresFor(1001, [
    item(2, 'Unpolished Toor Dal 1kg', 165, 2, '0713', 5),
    item(6, 'A2 Gir Cow Ghee 500ml', 450, 2, '0405', 12)
  ], '');

  assert.deepEqual(result.invoice, {
    subtotal: 1230,
    discount: 0,
    tax: 124.5,
    cgst: 62.25,
    sgst: 62.25,
    total: 1354.5,
    rows: [
      { name: 'Unpolished Toor Dal 1kg', sku: '-', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 },
      { name: 'A2 Gir Cow Ghee 500ml', sku: '-', hsn: '0405', qty: 2, price: 450, gstPercent: 12, line: 900, lineTax: 108 }
    ]
  });
  assert.deepEqual(result.pricing, {
    subtotal: 1230, discount: 0, taxable: 1230, tax: 124.5, cgst: 62.25, sgst: 62.25, total: 1354.5,
    lines: [
      { id: 2, name: 'Unpolished Toor Dal 1kg', hsn: '0713', gstPercent: 5, gross: 330, discount: 0, taxable: 330, tax: 16.5, net: 346.5 },
      { id: 6, name: 'A2 Gir Cow Ghee 500ml', hsn: '0405', gstPercent: 12, gross: 900, discount: 0, taxable: 900, tax: 108, net: 1008 }
    ]
  });
});

test('CURRENT BEHAVIOUR: order #1002 SAVE10 matches checkout coupon and GST figures', function () {
  var result = figuresFor(1002, [
    item(1, 'Indrayani Basmati Rice 5kg', 640, 1, '1006', 5),
    item(4, 'Cold-Pressed Sunflower Oil 1L', 190, 2, '1512', 5)
  ], 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
    rows: [
      { name: 'Indrayani Basmati Rice 5kg', sku: '-', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'Cold-Pressed Sunflower Oil 1L', sku: '-', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  });
  assert.deepEqual(result.pricing, {
    subtotal: 1020, discount: 102, taxable: 918, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
    lines: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', hsn: '1006', gstPercent: 5, gross: 640, discount: 64, taxable: 576, tax: 28.8, net: 604.8 },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', hsn: '1512', gstPercent: 5, gross: 380, discount: 38, taxable: 342, tax: 17.1, net: 359.1 }
    ]
  });
});

test('CURRENT BEHAVIOUR: order #1004 SAVE10 honors the 150-rupee coupon cap', function () {
  var result = figuresFor(1004, [
    item(5, 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', 5)
  ], 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
    rows: [
      { name: 'Cold-Pressed Groundnut Oil 5L', sku: '-', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.deepEqual(result.pricing, {
    subtotal: 2240, discount: 150, taxable: 2090, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
    lines: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', gstPercent: 5, gross: 2240, discount: 150, taxable: 2090, tax: 104.5, net: 2194.5 }
    ]
  });
});

test('invoice matches checkout HSN GST and capped SAVE10 discount for route-shaped order lines', function () {
  var items = [
    { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', price: 1120, qty: 2, hsn: '1508' }
  ];
  var result = figuresFor(1004, items, 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: result.pricing.subtotal,
    discount: result.pricing.discount,
    tax: result.pricing.tax,
    cgst: result.pricing.cgst,
    sgst: result.pricing.sgst,
    total: result.pricing.total,
    rows: [
      { name: 'Cold-Pressed Groundnut Oil 5L', sku: '-', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
});

test('CURRENT BEHAVIOUR: order #1008 all-18% lines without a coupon agree', function () {
  var result = figuresFor(1008, [
    item(8, 'Assam CTC Masala Chai 250g', 140, 1, '0902', 18),
    item(12, 'Kokum Sherbet Concentrate 750ml', 180, 2, '2106', 18)
  ], '');

  assert.deepEqual(result.invoice, {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
    rows: [
      { name: 'Assam CTC Masala Chai 250g', sku: '-', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Kokum Sherbet Concentrate 750ml', sku: '-', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
  assert.deepEqual(result.pricing, {
    subtotal: 500, discount: 0, taxable: 500, tax: 90, cgst: 45, sgst: 45, total: 590,
    lines: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', hsn: '0902', gstPercent: 18, gross: 140, discount: 0, taxable: 140, tax: 25.2, net: 165.2 },
      { id: 12, name: 'Kokum Sherbet Concentrate 750ml', hsn: '2106', gstPercent: 18, gross: 360, discount: 0, taxable: 360, tax: 64.8, net: 424.8 }
    ]
  });
});
