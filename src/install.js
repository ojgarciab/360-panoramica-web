// Instalación como aplicación (PWA).
// Chrome, Edge y Samsung Internet avisan con `beforeinstallprompt` y permiten lanzar el diálogo
// de instalación desde un botón. Safari y Firefox no: en ellos se muestran las instrucciones.

const $ = (id) => document.getElementById(id);

export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function setupInstall(toast) {
  const btn = $('btn-install'), dlg = $('dlg-install');
  let deferred = null;
  const refresh = () => { btn.hidden = isStandalone(); };

  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // se guarda para lanzarlo desde nuestro botón
    deferred = e;
    refresh();
  });
  addEventListener('appinstalled', () => {
    deferred = null;
    btn.hidden = true;
    toast('Aplicación instalada');
  });
  matchMedia('(display-mode: standalone)').addEventListener?.('change', refresh);

  btn.onclick = async () => {
    if (deferred) {
      const ev = deferred;
      deferred = null; // el aviso sólo puede usarse una vez
      ev.prompt();
      const choice = await ev.userChoice.catch(() => null);
      if (choice?.outcome === 'accepted') btn.hidden = true;
      return;
    }
    $('install-steps').textContent = isIOS()
      ? 'En Safari, pulsa el botón Compartir y elige «Añadir a pantalla de inicio».'
      : 'Abre el menú del navegador y elige «Instalar aplicación» o «Añadir a pantalla de inicio». '
        + 'Si no aparece, es posible que ya esté instalada o que este navegador no admita la instalación.';
    dlg.showModal();
  };
  refresh();
}
