import {readdir, readFile,writeFile,copyFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const files=(await readdir('dist/assets')).map(f=>'assets/'+f)
const version=createHash('sha256').update(await readFile('dist/index.html')).digest('hex').slice(0,12)
await copyFile('LICENSE','dist/LICENSE.txt')
await writeFile('dist/.nojekyll','')
await writeFile('dist/sw.js', 'const key="rough-road-'+version+'",files='+JSON.stringify(files)+';\n'+await readFile('scripts/pages-worker.js','utf8'))
