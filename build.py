#!/usr/bin/env python3
"""Puts Pedal into one file: dist/index.html (also dist/Pedal.html).  python3 build.py [version]"""
import pathlib, sys, json
root = pathlib.Path(__file__).parent
v = sys.argv[1] if len(sys.argv) > 1 else json.loads((root / 'package.json').read_text())['version']
html = (root / 'src/index.html').read_text(encoding='utf-8')
parts = {
    '/*LEAFLET_CSS*/': (root / 'vendor/leaflet.css').read_text(encoding='utf-8'),
    '/*LEAFLET_JS*/': (root / 'vendor/leaflet.js').read_text(encoding='utf-8'),
    '/*APP_JS*/': f'window.MYNK_VERSION={json.dumps(v)};\n' + (root / 'src/app.js').read_text(encoding='utf-8'),
}
for k, s in parts.items():
    assert k in html, k
    html = html.replace(k, s.replace('</script>', '<\\/script>'))
out = root / 'dist'; out.mkdir(exist_ok=True)
(out / 'index.html').write_text(html, encoding='utf-8')
(out / 'Pedal.html').write_text(html, encoding='utf-8')
print('dist/index.html', len(html) // 1024, 'KB, version', v)
