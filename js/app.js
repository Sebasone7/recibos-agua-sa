(function () {
  'use strict';

  const STORAGE_KEY = 'recibos-agua-entries';

  /** Lista única de entradas (filas en formato interno). */
  let entries = [];

  // ---------- Persistencia ----------

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('No se pudo leer localStorage', e);
      return [];
    }
  }

  /** Convierte fechas Date a "YYYY-MM-DD" local antes de serializar. */
  function dateToLocalString(value) {
    if (value instanceof Date && !isNaN(value)) {
      const yyyy = value.getFullYear();
      const mm = String(value.getMonth() + 1).padStart(2, '0');
      const dd = String(value.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }
    return value;
  }

  function saveToStorage() {
    try {
      const serialized = entries.map((row) => {
        const copy = [...row];
        copy[1] = dateToLocalString(copy[1]);
        copy[2] = dateToLocalString(copy[2]);
        return copy;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch (e) {
      console.error('No se pudo guardar en localStorage', e);
    }
  }

  // ---------- Render ----------

  function renderAndUpdate() {
    const statusEl = document.getElementById('status');
    const printBtn = document.getElementById('printBtn');
    const exportBtn = document.getElementById('exportBtn');
    const clearBtn = document.getElementById('clearBtn');
    const receiptsContainer = document.getElementById('receiptsContainer');

    const count = ReceiptRenderer.renderAll(entries, receiptsContainer);

    if (count === 0) {
      statusEl.textContent =
        'No hay datos. Use el formulario o seleccione un Excel.';
    } else {
      statusEl.textContent = `Recibos: ${count}`;
    }

    printBtn.disabled = count === 0;
    exportBtn.disabled = count === 0;
    clearBtn.disabled = count === 0;
  }

  // ---------- Init ----------

  function init() {
    const fileInput = document.getElementById('fileInput');
    const printBtn = document.getElementById('printBtn');
    const exportBtn = document.getElementById('exportBtn');
    const clearBtn = document.getElementById('clearBtn');
    const manualForm = document.getElementById('manualForm');
    const statusEl = document.getElementById('status');

    // 1) Cargar datos persistidos y renderizar
    entries = loadFromStorage();
    renderAndUpdate();

    // 2) Formulario manual
    manualForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const row = manualEntry.readForm();
      if (!row) {
        statusEl.textContent =
          'Complete los campos obligatorios (nombre, fechas, registros).';
        return;
      }
      entries.push(row);
      saveToStorage();
      renderAndUpdate();
      manualEntry.resetForm();
    });

    // 3) Carga de Excel
    fileInput.addEventListener('change', async (event) => {
      const file = event.target.files[0];
      if (!file) return;

      if (entries.length > 0) {
        const ok = confirm(
          'Ya hay datos cargados. ¿Reemplazarlos con el contenido del Excel?'
        );
        if (!ok) {
          fileInput.value = '';
          return;
        }
      }

      statusEl.textContent = 'Leyendo archivo…';
      try {
        const rows = await ExcelReader.readFile(file);
        entries = rows.filter((r) => !Utils.isEmpty(r[0]));
        saveToStorage();
        renderAndUpdate();
      } catch (err) {
        console.error(err);
        statusEl.textContent = 'Error al leer el archivo: ' + err.message;
      }
      fileInput.value = '';
    });

    // 4) Imprimir
    printBtn.addEventListener('click', () => Printer.printAll());

    // 5) Exportar a Excel
    exportBtn.addEventListener('click', () => {
      if (!entries.length) return;
      ExcelExporter.exportEntries(entries, 'recibos-agua.xlsx');
    });

    // 6) Vaciar lista
    clearBtn.addEventListener('click', () => {
      if (!entries.length) return;
      if (!confirm('¿Vaciar la lista actual? No se puede deshacer.')) return;
      entries = [];
      saveToStorage();
      renderAndUpdate();
    });

    console.log('App iniciada.');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();