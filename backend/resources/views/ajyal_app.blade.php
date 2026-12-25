<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/icon-192.png" />
    <link rel="shortcut icon" href="/icon-192.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="theme-color" content="#059669" />
    <meta name="description" content="منصة أجيال التعليمية - المنصة الأولى لمتابعة تفوق الأبناء وتنمية مهاراتهم بالذكاء الاصطناعي" />
    
    <!-- PWA Manifest -->
    <link rel="manifest" href="/manifest.json" crossorigin="use-credentials" />
    <link rel="apple-touch-icon" sizes="192x192" href="/icon-192.png" />
    <link rel="apple-touch-icon" sizes="512x512" href="/icon-512.png" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="أجيال" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    
    <!-- Modern Balanced Typography: Readex Pro & Alexandria & Cairo -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://images.unsplash.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Readex+Pro:wght@400;500;600;700&family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
    
    <title>منصة أجيال التعليمية | AjYAL LMS</title>
    <script>
      // Early capture of PWA beforeinstallprompt
      window.deferredInstallPrompt = null;
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        window.deferredInstallPrompt = e;
        window.dispatchEvent(new CustomEvent('ajyal-pwa-available', { detail: e }));
      });
    </script>
    <script type="module" crossorigin src="/assets/index-Cn2Lux3u.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/vendor-DYLXRpC5.js">
    <link rel="modulepreload" crossorigin href="/assets/vendor-react-R8b3LX-z.js">
    <link rel="modulepreload" crossorigin href="/assets/vendor-lucide-CnK4Lyie.js">
    <link rel="modulepreload" crossorigin href="/assets/vendor-fontawesome-CKH0-sFL.js">
    <link rel="stylesheet" crossorigin href="/assets/index-BPVx7C6k.css">
  </head>
  <body class="bg-slate-50 text-slate-800 font-readex antialiased selection:bg-emerald-600 selection:text-white">
    <div id="root"></div>
    <script>
      // Register Service Worker
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((registration) => {
            console.log('AjYAL ServiceWorker registered:', registration.scope);
          }).catch((err) => {
            console.log('AjYAL ServiceWorker registration failed:', err);
          });
        });
      }
    </script>
  </body>
</html>
