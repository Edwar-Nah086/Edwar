'use strict';

// Datos de ejemplo, sin marcas comerciales ni afirmaciones de certificación.
const PRODUCTS = Object.freeze([
    { id: 'aceite-coco', name: 'Aceite de coco virgen', category: 'coco', image: 'aceite.svg', tone: 'sage', code: 'MAT-001', description: 'Aceite de origen vegetal a base de coco, con aroma característico. Una alternativa versátil para explorar en formulaciones.', uses: ['Panadería', 'Repostería', 'Formulaciones'], feature: 'Aceite vegetal' },
    { id: 'harina-coco', name: 'Harina de coco', category: 'coco', image: 'harina.svg', tone: 'sand', code: 'MAT-002', description: 'Harina elaborada a partir de coco, de textura fina. Su comportamiento depende de la proporción utilizada y de la receta.', uses: ['Galletas', 'Panadería', 'Mezclas'], feature: 'Textura fina' },
    { id: 'hojuelas-coco', name: 'Coco en hojuelas naturales', category: 'coco', image: 'hojuelas.svg', tone: 'peach', code: 'MAT-003', description: 'Láminas de coco que aportan textura y carácter visual a una amplia variedad de preparaciones.', uses: ['Granola', 'Decoración', 'Snacks'], feature: 'Formato en hojuelas' },
    { id: 'fruta-cristalizada', name: 'Fruta cristalizada', category: 'insumos', image: 'fruta.svg', tone: 'rose', code: 'MAT-004', description: 'Trozos de fruta procesada con azúcar, ideales como referencia para recetas y aplicaciones de repostería.', uses: ['Ponqués', 'Pan dulce', 'Decoración'], feature: 'Trozos de fruta' },
    { id: 'polvo-hornear', name: 'Polvo para hornear', category: 'insumos', image: 'polvo.svg', tone: 'lavender', code: 'MAT-005', description: 'Ingrediente leudante empleado en preparaciones horneadas. La dosificación debe ajustarse a cada formulación.', uses: ['Bizcochos', 'Muffins', 'Panadería'], feature: 'Agente leudante' },
    { id: 'crema-coco', name: 'Crema de coco', category: 'coco', image: 'crema.svg', tone: 'sage', code: 'MAT-006', description: 'Preparación a base de coco de consistencia cremosa, útil como punto de partida para explorar bebidas, postres y salsas.', uses: ['Bebidas', 'Postres', 'Salsas'], feature: 'Consistencia cremosa' },
    { id: 'coco-rallado', name: 'Coco rallado deshidratado', category: 'coco', image: 'rallado.svg', tone: 'sand', code: 'MAT-007', description: 'Coco en hebras deshidratadas, una opción para añadir textura y sabor en mezclas dulces y otras preparaciones.', uses: ['Confitería', 'Galletería', 'Coberturas'], feature: 'Formato rallado' },
    { id: 'azucar-pulverizada', name: 'Azúcar pulverizada', category: 'insumos', image: 'azucar.svg', tone: 'peach', code: 'MAT-008', description: 'Azúcar molida de textura fina para preparaciones que requieren una incorporación uniforme o acabado delicado.', uses: ['Glaseados', 'Repostería', 'Decoración'], feature: 'Polvo fino' }
]);
const CATEGORY_NAMES = Object.freeze({ coco: 'Derivados del coco', insumos: 'Insumos para alimentos' });
if (typeof module !== 'undefined' && module.exports) module.exports = { PRODUCTS, CATEGORY_NAMES };
