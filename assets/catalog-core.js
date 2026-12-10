'use strict';

const CatalogCore = (() => {
    const MAX_QUANTITY = 999;

    function normalize(value) {
        return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-CO').trim();
    }

    function filterProducts(products, categoryNames, filters) {
        const terms = normalize(filters.search).split(/\s+/).filter(Boolean);
        const result = products.filter(product => {
            const haystack = normalize([product.name, categoryNames[product.category], product.description, product.feature, product.code, ...product.uses].join(' '));
            return (filters.category === 'all' || product.category === filters.category) && terms.every(term => haystack.includes(term));
        });
        if (filters.sort === 'az') result.sort((a, b) => a.name.localeCompare(b.name, 'es-CO'));
        if (filters.sort === 'za') result.sort((a, b) => b.name.localeCompare(a.name, 'es-CO'));
        return result;
    }

    function readFilters(search, categoryNames) {
        const params = new URLSearchParams(search);
        const category = params.get('familia');
        const sort = params.get('orden');
        return {
            search: (params.get('q') || '').slice(0, 120),
            category: Object.prototype.hasOwnProperty.call(categoryNames, category) ? category : 'all',
            sort: ['az', 'za'].includes(sort) ? sort : 'featured'
        };
    }

    function parseQuote(raw, productById) {
        const result = new Map();
        try {
            const value = JSON.parse(raw || '{}');
            if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
            for (const [id, quantity] of Object.entries(value)) {
                if (productById.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY) {
                    result.set(id, quantity);
                }
            }
        } catch { /* Corrupt storage is ignored. */ }
        return result;
    }

    function clampQuantity(quantity) {
        return Math.min(MAX_QUANTITY, Math.max(1, Number.isFinite(quantity) ? Math.round(quantity) : 1));
    }

    function csvCell(value) {
        // Prevent spreadsheet formulas even if products later originate from editable data.
        let text = String(value);
        if (/^[=+@\-\t\r\n]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
    }

    function csvQuote(quote, productById, categoryNames) {
        const rows = [['Código', 'Producto', 'Familia', 'Cantidad']];
        for (const [id, quantity] of quote) {
            const product = productById.get(id);
            rows.push([product.code, product.name, categoryNames[product.category], quantity]);
        }
        return '\uFEFF' + rows.map(row => row.map(csvCell).join(';')).join('\r\n') + '\r\n';
    }

    function quoteText(quote, productById) {
        return 'Mi lista de cotización · Materia\n' + Array.from(quote, ([id, quantity]) => {
            const product = productById.get(id);
            return product.code + ' — ' + product.name + ': ' + quantity + (quantity === 1 ? ' unidad' : ' unidades');
        }).join('\n');
    }

    return Object.freeze({ MAX_QUANTITY, normalize, filterProducts, readFilters, parseQuote, clampQuantity, csvQuote, quoteText });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CatalogCore;
