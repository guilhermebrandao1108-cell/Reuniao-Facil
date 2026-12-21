// Exporta uma cópia independente usando os fontes do repositório.
import {copyFile, mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join,dirname,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
const root=fileURLToPath(new URL('../',import.meta.url))
const target=resolve('pauta-local')
const paths=[
  "package.json",
  "tsconfig.json",
  "app/layout.tsx",
  "app/page.tsx",
  "app/style.css",
  "app/api/[command]/route.ts",
  "app/engine.mjs",
  "app/room.mjs",
  "public/pauta-worklet.js",
  "compose.yaml",
  "schema.sql",
  "init.mjs",
  "tests/agenda.test.mjs",
  "tests/plataforma.test.mjs",
  "README.md",
  ".gitignore",
  "next.config.mjs",
  "tests/fluxos.test.mjs",
  "tests/voz.test.mjs",
  "scripts/configurar.mjs",
  "docs/aplicacao.md",
  "piloto/Pauta-Voz.html",
  "piloto/iniciar.mjs",
  "piloto/README.md",
  "tests/piloto.mjs"
]
await mkdir(target)
for(const path of paths){
 const dest=join(target,path)
 await mkdir(dirname(dest),{recursive:true})
 await copyFile(join(root,path),dest)
}
execFileSync(process.execPath,[join(target,'scripts/configurar.mjs')],{stdio:'inherit'})
console.log('Projeto criado em',target)

