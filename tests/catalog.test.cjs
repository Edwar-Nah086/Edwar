const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../assets/catalog-core.js');
const { PRODUCTS, CATEGORY_NAMES } = require('../assets/products.js');
const productById = new Map(PRODUCTS.map(product => [product.id, product]));
const filter = updates => core.filterProducts(PRODUCTS, CATEGORY_NAMES, { search: '', category: 'all', sort: 'featured', ...updates });

test('conserva los cinco productos originales y ocho identificadores únicos', () => {
    assert.equal(PRODUCTS.length, 8);
    assert.equal(productById.size, 8);
    for (const id of ['aceite-coco','harina-coco','hojuelas-coco','fruta-cristalizada','polvo-hornear']) assert.ok(productById.has(id));
});

test('filtra familias y conserva todos los productos al restablecer', () => {
    assert.equal(filter({ category: 'coco' }).length, 5);
    assert.equal(filter({ category: 'insumos' }).length, 3);
    assert.equal(filter({}).length, 8);
});

test('búsqueda tolerante a acentos, mayúsculas y palabras múltiples', () => {
    assert.deepEqual(filter({ search: '  AZUCAR pulverizada ' }).map(x => x.id), ['azucar-pulverizada']);
    assert.deepEqual(filter({ search: 'coco harina' }).map(x => x.id), ['harina-coco']);
    assert.ok(filter({ search: 'panaderia' }).some(x => x.id === 'polvo-hornear'));
    assert.equal(filter({ category: 'insumos', search: 'hojuelas' }).length, 0);
    assert.equal(filter({ search: '<script>' }).length, 0);
});

test('ordena sin alterar el orden original', () => {
    const ascending = filter({ sort: 'az' }).map(x => x.name);
    assert.deepEqual(filter({ sort: 'za' }).map(x => x.name), ascending.slice().reverse());
    assert.equal(filter({})[0].id, 'aceite-coco');
});

test('recupera filtros desde enlaces y rechaza valores inválidos', () => {
    assert.deepEqual(core.readFilters('?q=harina&familia=coco&orden=az', CATEGORY_NAMES), { search:'harina', category:'coco', sort:'az' });
    assert.deepEqual(core.readFilters('?familia=__proto__&orden=invalido', CATEGORY_NAMES), { search:'', category:'all', sort:'featured' });
    assert.equal(core.readFilters('?q=' + 'a'.repeat(250), CATEGORY_NAMES).search.length, 120);
});

test('recupera solo referencias y cantidades válidas', () => {
    const raw = '{"aceite-coco":2,"harina-coco":-2,"crema-coco":1000,"azucar-pulverizada":"2","x":10,"fruta-cristalizada":1}';
    assert.deepEqual([...core.parseQuote(raw, productById)], [['aceite-coco',2],['fruta-cristalizada',1]]);
    for (const invalid of ['null', 'false', '[]', '{']) assert.equal(core.parseQuote(invalid, productById).size, 0);
});

test('valida cantidades mínimas, máximas y valores no numéricos', () => {
    assert.equal(core.clampQuantity(-9), 1);
    assert.equal(core.clampQuantity(NaN), 1);
    assert.equal(core.clampQuantity(1.6), 2);
    assert.equal(core.clampQuantity(1000), 999);
});

test('genera un CSV UTF-8 apto para Excel con cantidades y caracteres especiales', () => {
    const quote = new Map([['aceite-coco',2],['harina-coco',3]]);
    const csv = core.csvQuote(quote, productById, CATEGORY_NAMES);
    assert.equal(csv[0], '\uFEFF');
    assert.ok(csv.includes('"MAT-001";"Aceite de coco virgen";"Derivados del coco";"2"'));
    assert.ok(csv.includes('"MAT-002";"Harina de coco";"Derivados del coco";"3"'));
    assert.equal(csv.split('\r\n').length, 4);
    const futureProducts = new Map([['sample', { code:'=SUM(1)', name:'Producto "A"', category:'coco' }]]);
    assert.ok(core.csvQuote(new Map([['sample',1]]), futureProducts, CATEGORY_NAMES).includes('"\'=SUM(1)";"Producto ""A"""'));
});

test('construye resumen de cotización con singular y plural', () => {
    assert.equal(core.quoteText(new Map([['aceite-coco',1],['harina-coco',3]]),productById), 'Mi lista de cotización · Materia\nMAT-001 — Aceite de coco virgen: 1 unidad\nMAT-002 — Harina de coco: 3 unidades');
});
