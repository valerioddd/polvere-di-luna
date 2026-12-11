"""Unisce three.core.js e three.module.js (moduli ES) in un unico script classico
che definisce window.THREE, come il vecchio three.min.js. Serve perché il gioco
si apre anche con doppio clic (file://), dove i moduli ES non si caricano.
Uso: python3 -I esm2global.py <cartella build> <file di uscita> <versione>"""
import re, sys

src, out, ver = sys.argv[1], sys.argv[2], sys.argv[3]
EXP = re.compile(r'^export \{([^}]*)\}( from \'\./three\.core\.js\')?;\s*$', re.M)
IMP = re.compile(r'^import \{([^}]*)\} from \'\./three\.core\.js\';\s*$', re.M)

def names(lst):  # "a, b as c" -> [("a","a"),("b","c")]
    r = []
    for p in lst.split(','):
        p = p.strip()
        if not p: continue
        a = [x.strip() for x in p.split(' as ')]
        r.append((a[0], a[-1]))
    return r

def obj(pairs):  # {esportato: locale}
    return '{' + ','.join(f'{e}:{l}' if e != l else e for l, e in pairs) + '}'

core = open(f'{src}/three.core.js', encoding='utf-8').read()
mod = open(f'{src}/three.module.js', encoding='utf-8').read()
assert 'import ' not in re.sub(r'//.*|/\*[\s\S]*?\*/', '', core).split('\n')[0]

ce = EXP.findall(core)
assert len(ce) == 1 and not ce[0][1], 'core: atteso un solo export'
core_exp = names(ce[0][0])
core_body = EXP.sub('', core)
assert not IMP.search(core_body) and 'import.meta' not in core_body

mi = IMP.findall(mod)
assert len(mi) == 1, 'module: atteso un solo import da three.core.js'
imp = names(mi[0])
reexp, local_exp = [], []
for lst, frm in EXP.findall(mod):
    (reexp if frm else local_exp).extend(names(lst))
mod_body = EXP.sub('', IMP.sub('', mod))
assert 'import ' not in [l for l in mod_body.split('\n') if l.startswith('import ')] and 'import.meta' not in mod_body
assert not re.search(r'^(import|export)\b', mod_body, re.M), 'resta un import/export'
assert not re.search(r'^(import|export)\b', core_body, re.M), 'resta un import/export nel core'

# nel modulo i nomi importati vanno tolti dal "core" per nome esportato
destr = '{' + ','.join(f'{a}:{b}' if a != b else a for a, b in imp) + '}'
re_obj = '{' + ','.join(f'{b}:__core.{a}' for a, b in reexp) + '}'

js = f"""/**
 * three.js r{ver} (MIT, Copyright 2010-2026 Three.js Authors)
 * Script classico generato da three.core.js + three.module.js: definisce window.THREE.
 * Il gioco si apre anche da file://, dove i moduli ES non funzionano.
 */
(function(global){{
var __core=(function(){{'use strict';
{core_body}
return {obj(core_exp)};
}})();
var __mod=(function(__core){{'use strict';
const {destr}=__core;
{mod_body}
return {obj(local_exp)};
}})(__core);
global.THREE=Object.assign({{}},{re_obj},__mod);
}})(typeof globalThis!=='undefined'?globalThis:this);
"""
open(out, 'w', encoding='utf-8').write(js)
print('ok', len(js), 'byte; core', len(core_exp), 'nomi, ri-esportati', len(reexp), ', locali', len(local_exp))
