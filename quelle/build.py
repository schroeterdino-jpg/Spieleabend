# Baut aus game.js, world.js und page.html die fertige Seite web/vulkan.html (npm install, dann python3 build.py)
import subprocess,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
js=subprocess.check_output(['npx','esbuild','game.js','--bundle','--format=iife','--minify','--target=chrome100']).decode().replace('</script','<\\/script')
open('../web/vulkan.html','w').write(open('page.html').read().replace('/*JS*/',js))

g=subprocess.check_output(['npx','esbuild','gipfel/gipfel.js','--bundle','--format=iife','--minify','--target=chrome100']).decode().replace('</script','<\\/script')
open('../web/gipfel.html','w').write(open('gipfel/page.html').read().replace('/*JS*/',g))

b=subprocess.check_output(['npx','esbuild','blitz/blitz.js','--bundle','--format=iife','--minify','--target=chrome100']).decode().replace('</script','<\\/script')
open('../web/blitz.html','w').write(open('blitz/page.html').read().replace('/*JS*/',b))
