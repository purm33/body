npx esbuild src/entry.js --bundle --minify --format=iife --outfile=out.js --log-level=warning
python3 - <<'P'
j=open('out.js',encoding='utf-8').read().replace('</script','<\\/script'); h=open('src/page.html',encoding='utf-8').read()
open('index.html','w',encoding='utf-8').write(h.replace('/*JS*/',j)); print(len(h)+len(j))
P
