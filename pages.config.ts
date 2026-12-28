import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'
import {lightTextures} from './scripts/light-textures'
import {leanUltra} from './scripts/lean-ultra'
export default defineConfig({base:'./',plugins:[lightTextures(),leanUltra(),react()],build:{assetsInlineLimit:0,outDir:'dist'}})
