#!/usr/bin/env python3
"""Rakentaa pelin: src/*.js + src/head.html  ->  index.html (repon juuressa).

Aja repon juuressa:  python build.py
Ennen ajoa: nosta versionumero src/head.html:ssä ("Versio N") ja sw.js:n välimuistin nimessä (shakki-vN).
Rakentaa myös shakki_test.html (testikoukku window.__t; ei viedä GitHubiin, .gitignore)."""
import re
S = 'src/'
rd = lambda f: open(S + f, encoding='utf-8').read()
head = rd('head.html')
logic = '<script id="logic">\n' + rd('logic.js').strip() + '\n</script>'
ai = '<script id="ai">\n' + rd('ai.js').strip() + '\n</script>'
UI = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 5]          # ladontajärjestys
parts = ''.join(rd(f'ui{i}.js') for i in UI)
out = head.rstrip('\n') + '\n\n' + logic + '\n\n' + ai + '\n\n<script id="ui">\n' + parts + '\n</script>\n'

# testiversio
i = out.rindex('})();')
hook = open('test/hook.js', encoding='utf-8').read() if __import__('os').path.exists('test/hook.js') else ''
open('shakki_test.html', 'w', encoding='utf-8').write(out[:i] + hook + out[i:])

# julkaistava sivu: kääre (otsikko + palvelutyöntekijän rekisteröinti) otetaan nykyisestä index.html:stä
o = open('index.html', encoding='utf-8').read()
hdr = o[:o.index('<title>Shakki</title>') + 21]
tail = o[o.rindex("<script>\nif('serviceWorker'"):]
body = out[out.index('<meta name="claude:viewport-fit-sides"'):].replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '', 1)
open('index.html', 'w', encoding='utf-8').write(hdr + '\n' + body.rstrip('\n') + '\n' + tail)
print('index.html valmis, versio:', re.search(r'Versio (\d+)', out).group(1))
