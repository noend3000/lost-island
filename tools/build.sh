#!/usr/bin/env bash
# Rebuilds index.html from the source parts in src/. Order matters.
set -e
cd "$(dirname "$0")/.."
cat src/p1.html src/p2.js src/p2b.js src/p3.js src/p2c.js src/p3b.js src/p3c.js src/p4.js src/p4b.js src/p4c.js src/p4d.js src/p3x.js src/p4e.js src/p4f.js src/p4g.js src/p4h.js src/p4i.js src/p4j.js src/p4k.js src/p4l.js src/p4m.js src/p5.js src/p6.js src/p7.js src/p8.js src/p9.js src/p9b.js src/pz.html > index.html
echo "Built index.html"
if command -v node >/dev/null; then
  node -e "const h=require('fs').readFileSync('index.html','utf8');const js=h.slice(h.lastIndexOf('<script>')+8,h.lastIndexOf('</script>'));new Function(js);console.log('JavaScript syntax OK')"
fi
