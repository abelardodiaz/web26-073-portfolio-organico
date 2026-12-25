// Abre la demo encima de la página. Sin JavaScript, el botón lleva directo a ella.
// No se baja nada de la demo hasta que alguien la abre, y al salir se quita del todo.
for (const liga of document.querySelectorAll<HTMLAnchorElement>('a[data-juego]')) {
  liga.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || typeof HTMLDialogElement === 'undefined') return;
    e.preventDefault();

    const { juego = '', titulo = '' } = liga.dataset;
    const caja = document.createElement('dialog');
    caja.className = 'cabina';
    caja.setAttribute('aria-label', titulo);
    const barra = document.createElement('div');
    const nombre = document.createElement('b');
    nombre.textContent = titulo;
    const salir = document.createElement('button');
    salir.type = 'button';
    salir.textContent = 'Salir';
    barra.append(nombre, salir);
    const marco = document.createElement('iframe');
    marco.src = juego;
    marco.title = titulo;
    marco.allow = 'autoplay; fullscreen';
    caja.append(barra, marco);
    document.body.append(caja);

    // El botón de regresar del celular cierra la demo en vez de sacarte de la página.
    let enHistorial = false;
    const alRegresar = () => {
      enHistorial = false;
      caja.close();
    };
    salir.addEventListener('click', () => caja.close());
    caja.addEventListener('close', () => {
      removeEventListener('popstate', alRegresar);
      caja.remove();
      document.documentElement.classList.remove('jugando');
      if (enHistorial) history.back();
      liga.focus({ preventScroll: true });
    });

    caja.showModal();
    document.documentElement.classList.add('jugando');
    try {
      history.pushState({ demo: true }, '');
      enHistorial = true;
      addEventListener('popstate', alRegresar);
    } catch {
      // Sin historial, se cierra con Salir.
    }
    marco.focus();
  });
}
