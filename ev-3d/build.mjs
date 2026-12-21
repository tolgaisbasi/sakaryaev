import esbuild from 'esbuild'; import fs from 'node:fs';
const r = await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', globalName: 'EV', target: 'es2022', loader: { '.bin': 'binary' }, write: false, legalComments: 'none' });
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script'), html = fs.readFileSync('src/index.html', 'utf8').replace('/*APP*/', () => `const HATA=e=>{console.error(e);document.querySelector('#lt').textContent='Bu tarayıcı 3D görünümü açamadı. Güncel Chrome, Safari ya da Edge ile dene.'};setTimeout(()=>{try{${js};EV.start().catch(HATA)}catch(e){HATA(e)}},40)`), out = process.argv[2] ?? '../Evi Gez.html';
fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(2), 'MB');
