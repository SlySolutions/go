#!/usr/bin/env python3
"""Runs JavaScript files in Chrome without a window and prints what the last one hands to out().

    python3 tools/chrome_run.py src/engine.js tests/match.js [--arg '{"games": 100}'] [--timeout 3600]

The files are put in one page in the given order. The test calls out(value) once; the value comes back as JSON
on standard output. ARG is available in the page as the constant ARG. No network: the page is a file on disk.
Needs Chrome or Chromium (set CHROME to its path if it is not found)."""
import json, os, re, shutil, subprocess, sys, tempfile

PAGE = """<!DOCTYPE html><html><body><pre id="o">busy</pre><script>
const ARG = %s;
const MARK = '@@' + 'OUT' + '@@';
function out(v) { document.getElementById('o').textContent = MARK + JSON.stringify(v) + MARK; }
window.onerror = function (m, f, l) { out({error: String(m) + ' line ' + l}); };
</script>
%s
</body></html>"""


def run(files, arg=None, timeout=3600):
    exe = os.environ.get('CHROME') or next((p for p in map(shutil.which, ('google-chrome', 'chromium', 'chromium-browser', 'chrome')) if p), None)
    if not exe:
        sys.exit('Chrome not found: set CHROME to the path of Chrome or Chromium')
    scripts = ''.join('<script>\n%s\n</script>\n' % open(f, encoding='utf-8').read().replace('</script', '<\\/script') for f in files)
    with tempfile.TemporaryDirectory() as tmp:
        page = os.path.join(tmp, 'run.html')
        open(page, 'w', encoding='utf-8').write(PAGE % (json.dumps(arg), scripts))
        args = [exe, '--headless=new', '--disable-gpu', '--user-data-dir=' + os.path.join(tmp, 'profile'), '--virtual-time-budget=100000000', '--dump-dom', 'file://' + page]
        if os.environ.get('CHROME_NO_SANDBOX'):
            args.insert(1, '--no-sandbox')
        dom = subprocess.run(args, capture_output=True, text=True, timeout=timeout).stdout
    m = re.search(r'@@OUT@@(.*?)@@OUT@@', dom, flags=re.S)
    if not m:
        sys.exit('no result came back: ' + dom[:400])
    return json.loads(m.group(1).replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&'))


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--pretty']
    arg, timeout = None, 3600
    if '--arg' in a:
        i = a.index('--arg'); arg = json.loads(a[i + 1]); del a[i:i + 2]
    if '--timeout' in a:
        i = a.index('--timeout'); timeout = int(a[i + 1]); del a[i:i + 2]
    r = run(a, arg, timeout)
    print(json.dumps(r, indent=1) if '--pretty' in sys.argv else json.dumps(r))
