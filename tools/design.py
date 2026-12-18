#!/usr/bin/env python3
"""SlyGo design picture: the page at 375 pixels wide in light, dark and nerd, side by side, with a game halfway.
Light shows the liberties and a hint, dark the estimate of the area, nerd the liberties and the engine log.
Writes docs/design.png. Uses the Chrome driver of the kit's check (src/kit/check.py)."""
import base64, functools, http.server, io, os, sys, tempfile, threading, shutil
H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(H, '..', 'src')
sys.path.insert(0, os.path.join(SRC, 'kit'))
import check, slykit, og
from PIL import Image, ImageDraw

MAKE = """(async () => {
  const X = SlyGoEngine(); X.set({ n: 9, komi: 7.5 }); const ms = [];
  for (let k = 0; k < 26; k++) { const r = X.think({ playouts: 1500, seed: 11 + k, temp: 0.3 }); ms.push(r.move); X.play(r.move); }
  const enc = i => i < 0 ? 'tt' : String.fromCharCode(97 + i % 9, 97 + Math.floor(i / 9));
  localStorage.clear();
  location.hash = '#s=9&km=7.5&o=c4b&m=' + ms.map(enc).join('');
  return ms.length; })()"""


def main():
    c = slykit.config(SRC)
    tmp = tempfile.mkdtemp()
    shutil.copytree(c['site_dir'], os.path.join(tmp, c['slug']))
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(check.Quiet, directory=tmp))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = 'http://127.0.0.1:%d/%s/' % (server.server_address[1], c['slug'])
    ch = check.Chrome()
    shots = []
    try:
        target = ch.call('Target.createTarget', {'url': 'about:blank'})['targetId']
        s = ch.call('Target.attachToTarget', {'targetId': target, 'flatten': True})['sessionId']
        ch.call('Page.enable', session=s); ch.call('Runtime.enable', session=s)
        ch.call('Emulation.setDeviceMetricsOverride', {'width': 375, 'height': 812, 'deviceScaleFactor': 2, 'mobile': True}, session=s)
        js = lambda e, t=60: ch.call('Runtime.evaluate', {'expression': e, 'awaitPromise': True, 'returnByValue': True}, session=s, timeout=t)['result'].get('value')
        ch.call('Page.navigate', {'url': url}, session=s); ch.wait('Page.loadEventFired'); ch.pump(0.8)
        js(MAKE); ch.pump(1.5)
        for th, setup in (('light', "D.S.learn || $('#bLearn').click(); D.S.area && $('#bArea').click(); $('#rngHint').value = 2; $('#rngHint').dispatchEvent(new Event('input')); $('#bHint2').click();"),
                          ('dark', "D.S.learn && $('#bLearn').click(); D.hints.clear(); D.S.area || $('#bArea').click();"),
                          ('nerd', "D.S.area && $('#bArea').click(); D.S.learn || $('#bLearn').click();")):
            js("(() => { const D = SlyGoDebug, $ = q => document.querySelector(q); document.querySelector('[data-theme-set=\"%s\"]').click(); %s })()" % (th, setup))
            ch.pump(6 if th == 'light' else 2.5)
            js('scrollTo(0, 0)')
            p = {'format': 'png', 'captureBeyondViewport': True, 'clip': {'x': 0, 'y': 0, 'width': 375, 'height': 1060, 'scale': 1}}
            shots.append((th, Image.open(io.BytesIO(base64.b64decode(ch.call('Page.captureScreenshot', p, session=s)['data'])))))
    finally:
        ch.close(); server.shutdown()
    W, Hh, gap, top = shots[0][1].width, shots[0][1].height, 40, 80
    im = Image.new('RGB', (len(shots) * W + (len(shots) + 1) * gap, Hh + top + gap), '#2B3138')
    d = ImageDraw.Draw(im)
    names = {'light': 'Licht: vrijheden en hint', 'dark': 'Donker: gebied geschat', 'nerd': 'Nerd: vrijheden en engine.log'}
    for k, (th, shot) in enumerate(shots):
        x = gap + k * (W + gap)
        d.text((x, 24), names[th], font=og.font('spacemono700.woff2', 30), fill='#E7E9EC')
        im.paste(shot, (x, top))
    out = os.path.join(H, '..', 'docs', 'design.png')
    im.save(out, optimize=True)
    print('written docs/design.png', im.size)


if __name__ == '__main__':
    main()
