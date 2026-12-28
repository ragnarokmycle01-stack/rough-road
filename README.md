# Rough Road

[Play Rough Road](https://ragnarokmycle01-stack.github.io/rough-road/)

Explore a fictional coastal route inspired by Albay in the Philippines. Start with the red MG5-inspired sedan or choose a different vehicle and landscape in settings.

This edition adapts [slow.voyage](https://github.com/KyzenDotSpace/slow.voyage) by Pulkit under the [MIT license](LICENSE). The original documentation is archived in [docs](docs/upstream-readme.md). The bundled fonts retain their SIL Open Font Licenses.

## GitHub Pages

Use Bun 1.4.2. Run `bun install --ignore-scripts --frozen-lockfile`, then `bun run build:pages`. Serve the contents of dist at the site root on the gh-pages branch. Source is on main. This release is single-player. Under Journey, choose changing or fixed weather. Under Road condition, Rough & muddy adds uneven clay patches that become slippery in rain.


## Philippine scenery and Android

The Albay drive includes jeepneys, motorcycle tricycles with sidecars, raised homes and sari-sari stores. The red sedan uses dimensions from the [MG Philippines brochure](https://mgmotor.com.ph/app/uploads/2025/06/MG-5-low.pdf). It is an independent, stylized game model.

[Download Rough Road for Android](https://ragnarokmycle01-stack.github.io/rough-road/Rough-Road.apk)

On Windows, set JAVA_HOME to JDK 17 and ANDROID_HOME to an SDK with Android 35 and build tools 35.0.0. Run `bun run --bun vite build --config pages.config.ts --outDir .review/site`, copy LICENSE to .review/site/LICENSE.txt, then run `./android/build.ps1` in PowerShell 7. The app uses an up-to-date Android WebView with WebGL 2. The local signing key is stored outside the repository in the user's local application data under RoughRoad/Signing. Retain the key and protected password for future updates.
