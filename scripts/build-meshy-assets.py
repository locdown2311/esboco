# -*- coding: utf-8 -*-
"""Gera assets/meshy-dados.js a partir dos GLB originais (assets/meshy/*.glb),
ja otimizados com texturas 512x512.

A normalizacao (+Z cano, +Y topo, origem na linha do receptor) e aplicada nos
vertices aqui; o jogo le geometria pos/normal/uv/indice em base64 sem GLTFLoader,
funcionando de forma sincrona tanto em http:// quanto em file://.
"""
import json, struct, math, os, base64
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets', 'meshy')
POS_SCALE = 20000.0  # Int16 +-32767 => +-1.638 unidades; precisao 0.00005

# ry verificado em render (cano para +Z), alvo em unidades do jogo,
# origem da pegada no bbox-centrado, ys = deslocamento ate a linha do receptor.
CFG = {
  'pistola':         dict(ry= math.pi/2, alvo=0.52, origem=[0, -0.10, -0.15], dim='z', ys=0.16),
  'revolver':        dict(ry= math.pi/2, alvo=0.58, origem=[0, -0.085, -0.20], dim='z', ys=0.15),
  'escopeta':        dict(ry= math.pi/2, alvo=1.12, origem=[0, -0.06, -0.28], dim='z', ys=0.11),
  'submetralhadora': dict(ry= math.pi/2, alvo=0.80, origem=[0, -0.06, -0.04], dim='z', ys=0.14),
  'besta':           dict(ry= math.pi/2, alvo=1.05, origem=[0, -0.09, -0.16], dim='z', ys=0.13),
  'franco':          dict(ry= math.pi/2, alvo=1.40, origem=[0, -0.10, -0.35], dim='z', ys=0.15),
  'minigun':         dict(ry= math.pi/2, alvo=1.08, origem=[0, -0.12, -0.44], dim='z', ys=0.13),
  'marreta':         dict(ry= math.pi/2, alvo=1.32, origem=[0, 0, -0.42], dim='z', ys=0.0),
  'katana':          dict(ry= math.pi/2, alvo=1.28, origem=[0, 0, -0.37], dim='z', ys=0.0),
  'taco':            dict(ry= math.pi/2, alvo=1.48, origem=[0, 0, -0.56], dim='z', ys=0.0),
  'grampos':         dict(ry= math.pi/2, alvo=0.92, origem=[0, -0.14, -0.23], dim='z', ys=0.30),
  'tinta':           dict(ry= math.pi/2, alvo=0.88, origem=[0, -0.11, -0.20], dim='z', ys=0.16),
  'chamas':          dict(ry= math.pi/2, alvo=0.92, origem=[0, -0.11, -0.32], dim='z', ys=0.17),
  'garrafa':         dict(ry= 0, alvo=0.44, origem=[0, -0.05, 0], dim='y', ys=0.0),
  'granada':         dict(ry= 0, alvo=0.36, origem=[0, -0.04, 0], dim='y', ys=0.0),
  'tinteiro':        dict(ry= 0, alvo=0.42, origem=[0, -0.06, 0], dim='y', ys=0.0),
}


def read_glb(path):
    raw = open(path, 'rb').read()
    jl = struct.unpack('<I', raw[12:16])[0]
    g = json.loads(raw[20:20 + jl])
    boff = 20 + jl
    blen = struct.unpack('<I', raw[boff:boff + 4])[0]
    return g, bytearray(raw[boff + 8:boff + 8 + blen])


def acc_read(g, binc, idx):
    a = g['accessors'][idx]
    bv = g['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride')
    comps = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    dt = np.dtype({5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']])
    if stride and stride != comps * dt.itemsize:
        return np.array([np.frombuffer(binc, dtype=dt, count=comps, offset=off + i * stride)
                         for i in range(a['count'])])
    return np.frombuffer(binc, dtype=dt, count=a['count'] * comps, offset=off).reshape(a['count'], comps)


def pack_part(pos, nrm, uv, indices):
    pos16 = np.clip(np.round(pos * POS_SCALE), -32767, 32767).astype('<i2')
    n = np.asarray(nrm, dtype=np.float64)
    n = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
    nrm8 = np.zeros((len(pos), 4), dtype=np.int8)
    nrm8[:, :3] = np.clip(np.round(n * 127), -127, 127).astype(np.int8)
    uv16 = np.clip(np.round((uv % 1.0) * 65535.0), 0, 65535).astype('<u2')
    idx16 = np.asarray(indices, dtype='<u2').flatten()
    b = pos16.tobytes() + nrm8.tobytes() + uv16.tobytes() + idx16.tobytes()
    return base64.b64encode(b).decode('ascii'), {
        'nv': int(len(pos)), 'ni': int(len(idx16)),
    }


def main():
    meta = {'posScale': POS_SCALE, 'modelos': {}, 'texturas': {}}
    for nome, c in CFG.items():
        g, binc = read_glb(os.path.join(SRC, nome + '.glb'))
        prim = g['meshes'][0]['primitives'][0]
        P = acc_read(g, binc, prim['attributes']['POSITION']).astype(np.float64)
        N = acc_read(g, binc, prim['attributes']['NORMAL']).astype(np.float64)
        UV = acc_read(g, binc, prim['attributes']['TEXCOORD_0']).astype(np.float64)
        I = acc_read(g, binc, prim['indices']).astype(np.int64).reshape(-1, 3)

        ry = c['ry']
        x = P[:, 0] * math.cos(ry) + P[:, 2] * math.sin(ry)
        z = -P[:, 0] * math.sin(ry) + P[:, 2] * math.cos(ry)
        y = P[:, 1]
        nx = N[:, 0] * math.cos(ry) + N[:, 2] * math.sin(ry)
        nz = -N[:, 0] * math.sin(ry) + N[:, 2] * math.cos(ry)
        N = np.stack([nx, N[:, 1], nz], axis=1)

        coords = [x, y, z]
        dimIdx = 1 if c['dim'] == 'y' else 2
        esc = c['alvo'] / (coords[dimIdx].max() - coords[dimIdx].min())
        cx, cy, cz = (x.max() + x.min()) / 2 * esc, (y.max() + y.min()) / 2 * esc, (z.max() + z.min()) / 2 * esc
        ox, oy, oz = c['origem']
        Pg = np.stack([x * esc - (cx + ox), y * esc - (cy + oy) - c['ys'], z * esc - (cz + oz)], axis=1)
        UVc = UV

        img = g['images'][0]
        bv_im = g['bufferViews'][img['bufferView']]
        im_bytes = bytes(binc[bv_im.get('byteOffset', 0):bv_im.get('byteOffset', 0) + bv_im['byteLength']])
        meta['texturas'][nome] = base64.b64encode(im_bytes).decode('ascii')

        ent = {'partes': []}
        if nome == 'minigun':
            ex, ey, ez = 0.0961, 0.1622, 0.43
            r_c = np.hypot(Pg[:, 0] - ex, Pg[:, 1] - (ey - c['ys']))
            vc_mask = (Pg[:, 2] > ez - 0.16) & (r_c < 0.075) & (Pg[:, 2] < 0.95)
            t_mask = vc_mask[I[:, 0]] & vc_mask[I[:, 1]] & vc_mask[I[:, 2]]
            old_c = np.unique(I[t_mask])
            remap_c = {int(o): i for i, o in enumerate(old_c)}
            Ic = np.vectorize(lambda k: remap_c[int(k)])(I[t_mask])
            zpiv = float(Pg[old_c][:, 2].min())
            piv = [round(ex, 4), round(ey - c['ys'], 4), round(zpiv, 4)]
            Pc_rel = (Pg[old_c] - np.array(piv))
            b64c, mc = pack_part(Pc_rel, N[old_c], UVc[old_c], Ic)
            ent['partes'].append({'nome': 'canos', 'b64': b64c, **mc, 'pos': piv})

            rest_mask = ~t_mask
            old_r = np.unique(I[rest_mask])
            remap_r = {int(o): i for i, o in enumerate(old_r)}
            Ir = np.vectorize(lambda k: remap_r[int(k)])(I[rest_mask])
            b64r, mr = pack_part(Pg[old_r], N[old_r], UVc[old_r], Ir)
            ent['partes'].append({'nome': 'corpo', 'b64': b64r, **mr})
        else:
            b64p, mp = pack_part(Pg, N, UVc, I)
            ent['partes'].append({'nome': 'corpo', 'b64': b64p, **mp})
        meta['modelos'][nome] = ent

    js_lines = [
        '/* ESBOCO — modelos 3D low-poly gerados no Meshy (paleta preto, branco e azul).',
        '   Geometria pre-normalizada (+Z cano, origem na linha do receptor, Y topo) e',
        '   texturas base de cor 512x512 embutidas. Funciona em http:// e file://.',
        '   Gerado por scripts/build-meshy-assets.py — nao editar a mao. */',
        'window.MESHY_DATA = ' + json.dumps(meta, separators=(',', ':')) + ';',
    ]
    out = os.path.join(ROOT, 'assets', 'meshy-dados.js')
    open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(js_lines) + '\n')
    print('Arquivo:', out, f'({os.path.getsize(out) / 1048576:.2f} MB)')


if __name__ == '__main__':
    main()
