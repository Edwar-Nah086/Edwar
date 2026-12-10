from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import os

BASE_URL = os.environ.get('MATERIA_TEST_URL', 'http://127.0.0.1:8000')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={'width': 1440, 'height': 1000}, accept_downloads=True, permissions=['clipboard-read','clipboard-write'])
    page = ctx.new_page()
    errors=[]
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('response', lambda resp: errors.append(f'HTTP {resp.status} {resp.url}') if resp.status>=400 else None)
    page.goto(BASE_URL, wait_until='networkidle')
    expect(page.locator('.product-card')).to_have_count(8)
    assert page.locator('.hero-art img').evaluate('(img) => img.complete && img.naturalWidth > 0')
    page.get_by_role('button',name='Derivados del coco').click()
    expect(page.locator('.product-card')).to_have_count(5)
    page.get_by_role('button',name='Insumos para alimentos').click()
    expect(page.locator('.product-card')).to_have_count(3)
    page.locator('#search').fill('azucar')
    expect(page.locator('.product-card')).to_have_count(2)
    page.locator('#search').fill('no existe')
    expect(page.locator('#empty-state')).to_be_visible()
    page.get_by_role('button',name='Restablecer búsqueda').click()
    expect(page.locator('.product-card')).to_have_count(8)
    page.locator('#sort').select_option('az')
    names=page.locator('.product-card h3').all_text_contents()
    assert names[0]=='Aceite de coco virgen', names
    page.get_by_role('button',name='Ver ficha de Aceite de coco virgen').first.click()
    expect(page.locator('#product-dialog')).to_be_visible()
    expect(page.locator('#detail-title')).to_have_text('Aceite de coco virgen')
    page.get_by_role('button',name='Añadir a mi lista +').click()
    expect(page.locator('#product-dialog')).not_to_be_visible()
    page.get_by_role('button',name='Añadir Harina de coco a mi lista').click()
    expect(page.locator('#quote-count')).to_have_text('2')
    page.locator('#open-quote').click()
    expect(page.locator('#quote-dialog')).to_be_visible()
    page.get_by_role('button',name='Aumentar cantidad de Aceite de coco virgen').click()
    expect(page.get_by_role('spinbutton',name='Cantidad de Aceite de coco virgen')).to_have_value('2')
    page.get_by_role('spinbutton',name='Cantidad de Harina de coco').fill('3')
    page.get_by_role('spinbutton',name='Cantidad de Harina de coco').press('Tab')
    expect(page.locator('#quote-count')).to_have_text('5')
    expect(page.locator('#quote-summary')).to_have_text('2 referencias · 5 unidades')
    with page.expect_download() as dl:
        page.get_by_role('button',name='Descargar CSV').click()
    csv=Path(dl.value.path()).read_text(encoding='utf-8-sig')
    assert '"MAT-001";"Aceite de coco virgen";"Derivados del coco";"2"' in csv,csv
    assert '"MAT-002";"Harina de coco";"Derivados del coco";"3"' in csv,csv
    page.get_by_role('button',name='Copiar resumen').click()
    expect(page.locator('#quote-feedback')).to_have_text('Resumen copiado al portapapeles.')
    clip=page.evaluate('navigator.clipboard.readText()')
    assert 'Harina de coco: 3 unidades' in clip,clip
    page.keyboard.press('Escape')
    expect(page.locator('#quote-dialog')).not_to_be_visible()
    page.reload(wait_until='networkidle')
    expect(page.locator('#quote-count')).to_have_text('5')
    page.locator('#open-quote').click()
    page.get_by_role('button',name='Quitar Harina de coco').click()
    expect(page.locator('#quote-count')).to_have_text('2')
    page.once('dialog',lambda d:d.accept())
    page.get_by_role('button',name='Vaciar lista').click()
    expect(page.locator('#quote-count')).to_have_text('0')
    expect(page.get_by_role('button',name='Descargar CSV')).to_be_disabled()
    assert not errors, errors
    for width in [320,390,768,1440]:
        mobile = browser.new_page(viewport={'width':width,'height':844})
        mobile.goto(BASE_URL + '/',wait_until='networkidle')
        expect(mobile.locator('.product-card')).to_have_count(8)
        assert mobile.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),width
        if width==390:
            assert mobile.locator('.hero-art img').evaluate('(img) => img.complete && img.naturalWidth > 0')
            mobile.get_by_role('button', name='Añadir Aceite de coco virgen a mi lista').click()
            mobile.locator('#open-quote').click()
            expect(mobile.locator('#quote-dialog')).to_be_visible()
            assert mobile.locator('#quote-dialog').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')
        mobile.close()
    browser.close()
print('PASS: catálogo de 8 productos, categoría, búsqueda sin acento, vacío, restablecer, ordenar, ficha, agregar, cantidades, CSV, copiar, persistencia, quitar, vaciar, resoluciones 320/390/768/1440, consola y HTTP.')
