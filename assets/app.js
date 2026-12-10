'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const productById = new Map(PRODUCTS.map(product => [product.id, product]));
const storageKey = 'materia.quote.v2';
const maxQuantity = CatalogCore.MAX_QUANTITY;
const state = { ...CatalogCore.readFilters(window.location.search, CATEGORY_NAMES), quote: loadQuote() };
const grid = $('#product-grid');
const quoteDialog = $('#quote-dialog');
const productDialog = $('#product-dialog');
let toastTimeout = 0;
let lastDialogTrigger = null;

function loadQuote() {
    try {
        return CatalogCore.parseQuote(window.localStorage.getItem(storageKey), productById);
    } catch { return new Map(); }
}

function persistQuote() {
    try {
        window.localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(state.quote)));
    } catch { /* Keep the current selection in memory. */ }
}

function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
}

function button(cls, text, action, label) {
    const node = element('button', cls, text);
    node.type = 'button';
    if (label) node.setAttribute('aria-label', label);
    node.addEventListener('click', action);
    return node;
}

function image(product, alt = '') {
    const node = document.createElement('img');
    node.src = 'assets/images/' + product.image;
    node.alt = alt;
    node.width = 480;
    node.height = 360;
    node.loading = 'lazy';
    node.decoding = 'async';
    return node;
}

function updateFilterUrl() {
    try {
        const url = new URL(window.location.href);
        for (const [key, value] of [['q', state.search], ['familia', state.category === 'all' ? '' : state.category], ['orden', state.sort === 'featured' ? '' : state.sort]]) {
            if (value) url.searchParams.set(key, value);
            else url.searchParams.delete(key);
        }
        window.history.replaceState(null, '', url.href);
    } catch { /* Filtering also works for locally opened files. */ }
}

function renderProducts() {
    const products = CatalogCore.filterProducts(PRODUCTS, CATEGORY_NAMES, state);
    updateFilterUrl();
    const fragment = document.createDocumentFragment();
    for (const product of products) {
        const card = element('article', 'product-card');
        const media = button('card-media', undefined, () => showProduct(product, media), 'Ver ficha de ' + product.name);
        media.append(image(product), element('span', 'media-code', product.code));
        const body = element('div', 'card-body');
        body.append(element('p', 'card-category', CATEGORY_NAMES[product.category]), element('h3', '', product.name), element('p', 'card-description', product.feature + ' · ' + product.uses.slice(0, 2).join(' y ')));
        const footer = element('div', 'card-footer');
        const info = button('text-button', 'Ver ficha ↗', () => showProduct(product, info), 'Ver ficha de ' + product.name);
        const add = button('add-button', 'Añadir', () => addProduct(product.id), 'Añadir ' + product.name + ' a mi lista');
        const plus = element('span', '', '+');
        plus.setAttribute('aria-hidden', 'true');
        add.append(plus);
        footer.append(info, add);
        body.append(footer);
        card.append(media, body);
        fragment.append(card);
    }
    grid.replaceChildren(fragment);
    $('#empty-state').hidden = products.length !== 0;
    $('#results-count').textContent = products.length + (products.length === 1 ? ' ingrediente' : ' ingredientes');
    for (const filter of document.querySelectorAll('.filter')) {
        const active = filter.dataset.category === state.category;
        filter.classList.toggle('active', active);
        filter.setAttribute('aria-pressed', String(active));
    }
}

function openDialog(dialog, trigger) {
    lastDialogTrigger = trigger || document.activeElement;
    dialog.showModal();
}

function showProduct(product, trigger) {
    const wrapper = element('div', 'detail-layout');
    const visual = image(product, 'Ilustración de ' + product.name);
    visual.loading = 'eager';
    const copy = element('div', 'detail-copy');
    const title = element('h2', '', product.name);
    title.id = 'detail-title';
    const tags = element('div', 'use-tags');
    for (const use of product.uses) tags.append(element('span', '', use));
    const action = button('primary-button', 'Añadir a mi lista +', () => {
        addProduct(product.id);
        productDialog.close();
    });
    copy.append(element('div', 'eyebrow', product.code + ' · ' + CATEGORY_NAMES[product.category]), title, element('p', '', product.description), element('p', '', 'Aplicaciones de ejemplo'), tags, action);
    wrapper.append(visual, copy);
    $('#detail-content').replaceChildren(wrapper);
    openDialog(productDialog, trigger);
}

function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

function summarizeQuote() {
    const total = Array.from(state.quote.values()).reduce((sum, quantity) => sum + quantity, 0);
    $('#quote-count').textContent = String(total);
    $('#quote-summary').textContent = state.quote.size + (state.quote.size === 1 ? ' referencia' : ' referencias') + ' · ' + total + (total === 1 ? ' unidad' : ' unidades');
    $('#open-quote').setAttribute('aria-label', 'Mi lista de cotización, ' + total + (total === 1 ? ' unidad' : ' unidades'));
    for (const id of ['clear-quote', 'download-quote', 'copy-quote']) {
        document.getElementById(id).disabled = state.quote.size === 0;
    }
}

function addProduct(id) {
    if (!productById.has(id)) return;
    const current = state.quote.get(id) || 0;
    if (current >= maxQuantity) {
        showToast('La cantidad máxima por referencia es ' + maxQuantity + '.');
        return;
    }
    state.quote.set(id, current + 1);
    persistQuote();
    summarizeQuote();
    showToast(productById.get(id).name + ' se añadió a tu lista.');
}

function setQuantity(id, quantity) {
    if (!state.quote.has(id)) return;
    state.quote.set(id, CatalogCore.clampQuantity(quantity));
    persistQuote();
    summarizeQuote();
}

function feedback(message) {
    const node = $('#quote-feedback');
    node.hidden = !message;
    node.textContent = message;
}

function renderQuote() {
    const fragment = document.createDocumentFragment();
    for (const [id, quantity] of state.quote) {
        const product = productById.get(id);
        const row = element('div', 'quote-item');
        const details = element('div');
        const remove = button('text-button remove', 'Quitar', () => {
            state.quote.delete(id);
            persistQuote();
            renderQuote();
            feedback(product.name + ' se quitó de tu lista.');
            $('#quote-title').setAttribute('tabindex','-1');
            $('#quote-title').focus();
        }, 'Quitar ' + product.name);
        details.append(element('strong', '', product.name), element('small', '', product.code), document.createElement('br'), remove);

        const controls = element('div', 'qty');
        const input = document.createElement('input');
        input.type = 'number'; input.min = '1'; input.max = String(maxQuantity); input.step = '1'; input.value = String(quantity);
        input.setAttribute('aria-label', 'Cantidad de ' + product.name);
        const change = (value) => {
            setQuantity(id, value);
            input.value = String(state.quote.get(id));
            minus.disabled = state.quote.get(id) === 1;
            plus.disabled = state.quote.get(id) === maxQuantity;
        };
        const minus = button('', '−', () => change(state.quote.get(id) - 1), 'Reducir cantidad de ' + product.name);
        const plus = button('', '+', () => change(state.quote.get(id) + 1), 'Aumentar cantidad de ' + product.name);
        minus.disabled = quantity === 1;
        plus.disabled = quantity === maxQuantity;
        input.addEventListener('change', () => change(input.valueAsNumber));
        controls.append(minus, input, plus);
        row.append(image(product), details, controls);
        fragment.append(row);
    }
    if (state.quote.size === 0) fragment.append(element('p', 'quote-empty', 'Tu lista está vacía. Explora el catálogo y añade tus ingredientes favoritos.'));
    $('#quote-items').replaceChildren(fragment);
    summarizeQuote();
}


function downloadQuote() {
    if (!state.quote.size) return;
    const url = URL.createObjectURL(new Blob([CatalogCore.csvQuote(state.quote, productById, CATEGORY_NAMES)], { type: 'text/csv;charset=utf-8' }));
    const link = element('a');
    link.href = url;
    link.download = 'materia-lista-cotizacion.csv';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    feedback('Se solicitó la descarga de tu lista en formato CSV.');
}

async function copyQuote() {
    if (!state.quote.size) return;
    const text = CatalogCore.quoteText(state.quote, productById);
    try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(text);
        feedback('Resumen copiado al portapapeles.');
    } catch {
        const area = element('textarea');
        area.value = text;
        area.readOnly = true;
        area.style.cssText = 'width:100%; min-height:100px; margin-top:10px; font:inherit;';
        area.setAttribute('aria-label', 'Resumen de cotización para copiar manualmente');
        const node = $('#quote-feedback');
        node.hidden = false;
        node.textContent = 'El navegador no permite copiar automáticamente. Selecciona y copia el texto:';
        node.append(area);
        area.focus();
        area.select();
    }
}

// Establish the initial state and wire all user interactions.
$('#search').value = state.search;
$('#sort').value = state.sort;
$('#product-count').textContent = String(PRODUCTS.length);
$('#count-all').textContent = String(PRODUCTS.length);
for (const category of Object.keys(CATEGORY_NAMES)) {
    document.getElementById('count-' + category).textContent = String(PRODUCTS.filter(product => product.category === category).length);
}
$('#search').addEventListener('input', event => {
    state.search = event.target.value;
    renderProducts();
});
$('#sort').addEventListener('change', event => {
    state.sort = event.target.value;
    renderProducts();
});
for (const filter of document.querySelectorAll('.filter')) {
    filter.addEventListener('click', () => {
        state.category = filter.dataset.category;
        renderProducts();
    });
}
$('#reset-filters').addEventListener('click', () => {
    state.category = 'all'; state.search = ''; state.sort = 'featured';
    $('#search').value = ''; $('#sort').value = 'featured';
    renderProducts();
    $('#search').focus();
});
$('#open-quote').addEventListener('click', event => {
    renderQuote();
    feedback('');
    openDialog(quoteDialog, event.currentTarget);
});
$('#clear-quote').addEventListener('click', () => {
    if (!state.quote.size || !window.confirm('¿Quieres vaciar toda tu lista de cotización?')) return;
    state.quote.clear();
    persistQuote();
    renderQuote();
    feedback('Tu lista está vacía.');
});
$('#download-quote').addEventListener('click', downloadQuote);
$('#copy-quote').addEventListener('click', copyQuote);
for (const dialog of [quoteDialog, productDialog]) {
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
        if (lastDialogTrigger?.isConnected) lastDialogTrigger.focus();
        lastDialogTrigger = null;
    });
}
renderProducts();
summarizeQuote();
