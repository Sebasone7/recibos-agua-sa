(function () {
  'use strict';

  /**
   * Palabras que indican que la primera fila es un encabezado.
   */
  const HEADER_HINTS = /nombre|usuario|fecha|registro|contador|lectura/i;

  /**
   * Lee un archivo Excel/CSV y devuelve un array de filas (sin encabezado).
   * Cada fila es un array con los valores en el orden de las columnas.
   *
   * @param {File} file - Archivo seleccionado por el usuario.
   * @returns {Promise<Array<Array>>}
   */
  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const data = new Uint8Array(event.target.result);
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];

          const allRows = XLSX.utils.sheet_to_json(sheet, {
            header: 1,
            raw: true,
            defval: '',
          });

          resolve(stripHeader(allRows));
        } catch (err) {
          reject(err);
        }
      };

      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Si la primera fila parece un encabezado, la elimina.
   */
  function stripHeader(rows) {
    if (!rows.length) return rows;
    const firstCell = String(rows[0][0] || '');
    if (HEADER_HINTS.test(firstCell)) {
      return rows.slice(1);
    }
    return rows;
  }

  window.ExcelReader = { readFile };
})();