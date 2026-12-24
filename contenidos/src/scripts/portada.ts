// Boton de la portada: cambia la azotea entre atardecer y noche. Siempre abre en atardecer.
const portada = document.querySelector<HTMLElement>('.azotea');
const boton = portada?.querySelector<HTMLButtonElement>('.cielo');
const noche = portada?.querySelector<HTMLElement>('.noche');
const foto = noche?.querySelector('img');

if (portada && boton && noche && foto) {
  boton.hidden = false;
  boton.addEventListener('click', async () => {
    const prender = boton.getAttribute('aria-pressed') !== 'true';
    boton.setAttribute('aria-pressed', String(prender));
    if (!prender) {
      portada.classList.remove('es-noche');
      return;
    }
    // La imagen de noche se baja hasta que alguien la pide.
    noche.hidden = false;
    foto.loading = 'eager';
    try {
      await foto.decode();
    } catch {
      if (!foto.naturalWidth) {
        boton.setAttribute('aria-pressed', 'false');
        return;
      }
    }
    // Pudo cambiar de idea mientras bajaba.
    if (boton.getAttribute('aria-pressed') === 'true') portada.classList.add('es-noche');
  });
}
