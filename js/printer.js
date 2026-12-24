(function () {
  'use strict';

  /**
   * Lanza el diálogo de impresión del navegador.
   * El usuario puede elegir impresora física o "Guardar como PDF".
   */
  function printAll() {
    window.print();
  }

  window.Printer = { printAll };
})();