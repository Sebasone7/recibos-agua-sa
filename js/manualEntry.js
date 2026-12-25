(function () {
  'use strict';

  /**
   * Lee el formulario y devuelve una fila en el formato interno
   * (array de 9 columnas). Devuelve null si faltan datos obligatorios.
   */
  function readForm() {
    const nombre = document.getElementById('mNombre').value.trim();
    const fechaInicio = document.getElementById('mFechaInicio').value;
    const fechaFinal = document.getElementById('mFechaFinal').value;
    const regInicioRaw = document.getElementById('mRegInicio').value;
    const regFinRaw = document.getElementById('mRegFin').value;
    const multaRaw = document.getElementById('mMulta').value;

    if (!nombre) return null;
    if (!fechaInicio || !fechaFinal) return null;

    const regInicio = Number(regInicioRaw);
    const regFin = Number(regFinRaw);
    if (!isFinite(regInicio) || !isFinite(regFin)) return null;

    const multa = Number(multaRaw) || 0;
    const cantidad = Utils.calcularConsumo(regInicio, regFin);
    const valorPagar = Utils.calcularValorPagar(cantidad);

    return [
      nombre,
      fechaInicio,       // "YYYY-MM-DD" del input date
      fechaFinal,
      regInicio,
      regFin,
      '',                // valor_m3 (lo usa el renderer solo como placeholder)
      cantidad,          // cantidad_m3 calculada
      valorPagar,        // valor_pagar calculado
      multa,
    ];
  }

  function resetForm() {
    const form = document.getElementById('manualForm');
    if (form) form.reset();
    document.getElementById('mMulta').value = '0';
  }

  window.manualEntry = { readForm, resetForm };
})();