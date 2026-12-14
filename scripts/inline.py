"""Arma la vista previa web en un solo HTML: JS, fuentes e imágenes adentro.
Uso: EXPO_OFFLINE=1 npx expo export --platform web --output-dir /tmp/rv-web
     python3 scripts/inline.py /tmp/rv-web /tmp/revende-preview.html
"""
import base64, re, sys, pathlib
root = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
html = (root/'index.html').read_text()
js_path = re.search(r'src="(/_expo/[^"]+\.js)"', html).group(1)
js = (root/js_path.lstrip('/')).read_text()
MIME = {'ttf': 'font/ttf', 'jpg': 'image/jpeg', 'png': 'image/png'}
def embed(m):
    p = root/m.group(1).lstrip('/')
    ext = p.suffix[1:]
    return '"data:' + MIME[ext] + ';base64,' + base64.b64encode(p.read_bytes()).decode() + '"'
js = re.sub(r'"(/assets/[^"]+\.(?:ttf|jpg|png))"', embed, js)
js = js.replace('</script', '<\\/script')
html = re.sub(r'<script src="[^"]+" defer></script>', lambda m: '<script>' + js + '</script>', html)
html = html.replace('<link rel="icon" href="/favicon.ico"/>', '')
html = html.replace('lang="en"', 'lang="es"')
css = '''
      body { background: #18216E; }
      #root { max-width: 430px; margin: 0 auto; background: #F4F5F9; box-shadow: 0 20px 60px rgba(0,0,0,.4); }
'''
html = html.replace('</style>', css + '    </style>', 1)
out.write_text(html)
print(out, len(html)//1024, 'KB')
