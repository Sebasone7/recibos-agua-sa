(function () {
  'use strict';

  const HEADERS = [
    'nombre', 'fecha_inicio', 'fecha_final',
    'registro_inicio', 'registro_fin',
    'valor_m3', 'cantidad_m3', 'valor_pagar', 'multa',
  ];

  /**
   * Convierte un valor de fecha (Date, "YYYY-MM-DD", "DD/MM/YYYY", ISO)
   * a un objeto Date para que Excel lo trate como fecha real.
   */
  function dateToExcel(value) {
    if (value instanceof Date && !isNaN(value)) return value;
    if (typeof value !== 'string') return value;

    let m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);

    m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);

    m = value.match(/^(\d{4})-(\d{2})-(\d{2})T/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);

    return value;
  }

  /**
   * Exporta un array de filas (formato interno de 9 columnas) a un .xlsx
   * y dispara la descarga.
   */
  function exportEntries(entries, filename) {
    if (!entries || !entries.length) return;

    const rows = entries.map((row) => {
      const copy = [...row];
      copy[1] = dateToExcel(copy[1]);
      copy[2] = dateToExcel(copy[2]);
      return copy;
    });

    const data = [HEADERS, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Recibos');
    XLSX.writeFile(wb, filename || 'recibos-agua.xlsx');
  }

  window.ExcelExporter = { exportEntries };
})();