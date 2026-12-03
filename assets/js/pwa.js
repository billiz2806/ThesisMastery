let installPrompt;
const status = document.querySelector('#pwa-status');
const banner = document.querySelector('#pwa-update');
const install = document.querySelector('#pwa-install');
let installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let ready = false;
function showStatus() {
  status.textContent = navigator.onLine
    ? (ready ? 'Estudio sin conexión disponible' : 'En línea')
    : (ready ? 'Sin conexión · contenido disponible' : 'Sin conexión');
}
addEventListener('online', showStatus);
addEventListener('offline', showStatus);
showStatus();

addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  install.hidden = false;
});
install.addEventListener('click', async () => {
  const prompt = installPrompt;
  installPrompt = null;
  install.hidden = true;
  if (prompt) await prompt.prompt();
});
addEventListener('appinstalled', () => {
  installed = true;
  install.hidden = true;
});

if ('serviceWorker' in navigator) {
  let hadController = Boolean(navigator.serviceWorker.controller);
  function checkReady() {
    const worker = navigator.serviceWorker.controller;
    if (!worker) return;
    const channel = new MessageChannel();
    channel.port1.onmessage = event => {
      if (event.data?.version) {
        ready = true;
        showStatus();
      }
      channel.port1.close();
    };
    worker.postMessage('GET_STATUS', [channel.port2]);
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) location.reload();
    else {
      hadController = true;
      checkReady();
    }
  });
  checkReady();
  navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(registration => {
    function offerUpdate() {
      banner.hidden = !(registration.waiting && navigator.serviceWorker.controller);
    }
    offerUpdate();
    registration.addEventListener('updatefound', () => {
      const candidate = registration.installing;
      candidate?.addEventListener('statechange', offerUpdate);
    });
    banner.querySelector('button').addEventListener('click', () => {
      if (confirm('La aplicación se recargará. Guarda tus notas y termina las actividades abiertas antes de actualizar. ¿Continuar?')) {
        registration.waiting?.postMessage('ACTIVATE_UPDATE');
      }
    });
  }).catch(() => {
    status.textContent = 'No se pudo preparar el modo sin conexión. Vuelve a abrir la aplicación con conexión.';
  });
}

export function pwaSettings() {
  return '<h2>Aplicación instalable · v1.0.0</h2><p>' +
    (installed ? 'Estás en la aplicación instalada. ' : '') +
    'En Chrome o Edge, busca la opción de instalación en el menú del navegador. En iPhone o iPad, abre la página en Safari y usa Compartir → Añadir a pantalla de inicio. Espera a que aparezca «Estudio sin conexión disponible» tras la primera visita.</p>';
}
