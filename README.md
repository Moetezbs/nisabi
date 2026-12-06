# Nisabi – version web (PWA)

`site/` est le site prêt à mettre en ligne : l'application (copie de `zakat/index.html`), le manifeste, le service worker (hors ligne), les icônes et la politique de confidentialité (`confidentialite.html`, FR/AR/EN).

Icônes pour les stores : `site/icons/store-icon-1024.png` (App Store) et `site/icons/play-icon-512.png` (Google Play).

## Reconstruire après une mise à jour de l'application

    python3 -I build/build.py zakat/index.html /tmp/nisabi-web
    node build/render-icons.mjs /tmp/nisabi-web

`build.py` ne touche pas au script de l'application (l'empreinte CSP reste valable). Il ajoute seulement à la CSP : `img-src 'self'`, `manifest-src 'self'`, `worker-src 'self'` et une politique Trusted Types `nisabi-sw` pour enregistrer le service worker.

Pour publier une mise à jour, changer aussi `CACHE = 'nisabi-v1'` dans `sw.js` (v2, v3…) pour que les téléphones récupèrent la nouvelle version.

## Applications Android et iOS (Capacitor)

- `capacitor.config.json` : identifiant `app.nisabi.zakat` (définitif une fois publié sur les stores), le site vient de `site/`.
- `android/` et `ios/` : projets natifs générés par Capacitor 9, avec les icônes et l'écran de démarrage Nisabi (`build/render-native-icons.mjs`).
- Après chaque mise à jour du site : `npx cap sync` (Node 24 requis).

## Compilation en ligne (GitHub Actions)

- `pages.yml` : publie `site/` sur GitHub Pages à chaque envoi sur `main`.
- `android.yml` : produit un APK de test et le fichier `.aab` pour Google Play. Il sera signé quand les secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` seront ajoutés.
- `ios.yml` : vérifie que l'app iOS compile (sans signature). La version App Store viendra avec le compte Apple Developer.
