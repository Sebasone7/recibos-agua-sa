(function () {
  'use strict';

  /**
   * Punto de entrada de la aplicación.
   * Conecta la interfaz (input de archivo, botón de imprimir)
   * con los módulos de lectura, renderizado e impresión.
   */
  function init() {
    const fileInput = document.getElementById('fileInput');
    const printBtn = document.getElementById('printBtn');
    const statusEl = document.getElementById('status');
    const receiptsContainer = document.getElementById('receiptsContainer');

    if (!fileInput || !printBtn || !statusEl || !receiptsContainer) {
      console.error('No se encontraron los elementos de la interfaz.');
      return;
    }

    fileInput.addEventListener('change', async (event) => {
      const file = event.target.files[0];
      if (!file) return;

      statusEl.textContent = 'Leyendo archivo…';
      printBtn.disabled = true;

      try {
        const rows = await ExcelReader.readFile(file);
        const count = ReceiptRenderer.renderAll(rows, receiptsContainer);

        if (count === 0) {
          statusEl.textContent = 'No se encontraron usuarios en el archivo.';
        } else {
          statusEl.textContent = `Recibos generados: ${count}`;
          printBtn.disabled = false;
        }
      } catch (err) {
        console.error(err);
        statusEl.textContent = 'Error al leer el archivo: ' + err.message;
      }
    });

    printBtn.addEventListener('click', () => {
      Printer.printAll();
    });

    console.log('App iniciada.');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();