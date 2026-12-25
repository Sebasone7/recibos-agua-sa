(function () {
  'use strict';

  // ---------- Formateo ----------

  function formatMoney(value) {
    if (value === undefined || value === null || value === '') return '';
    const num = Number(value);
    if (!isFinite(num)) return String(value);
    return '$ ' + num.toLocaleString('es-CO', { maximumFractionDigits: 0 });
  }

  function formatDate(value) {
  if (value instanceof Date && !isNaN(value)) {
    return value.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  if (typeof value === 'string') {
    // Formato ISO: YYYY-MM-DD (con o sin hora)
    let m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    // Ya viene en DD/MM/YYYY
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return value;
  }
  return value == null ? '' : String(value);
}

  function pad(number, width) {
    return String(number).padStart(width, '0');
  }

  function toNumber(value) {
    const num = Number(value);
    return isFinite(num) ? num : 0;
  }

  function isEmpty(value) {
    return value === undefined || value === null || String(value).trim() === '';
  }

  // ---------- Tarifa de agua ----------

  /**
   * Reglas de tarifa:
   *   - Consumo de 1 a 10 m³  -> tarifa única de $13.000
   *   - Consumo mayor a 10 m³ -> $13.000 base + $1.000 por cada m³ adicional
   *
   * Si prefieres la interpretación LITERAL (todos los m³ a $1.000 cuando
   * se supera el límite), reemplaza en calcularValorPagar la línea:
   *   return TARIFA_BASE + (consumo - LIMITE_TARIFA_BASE) * TARIFA_EXCEDENTE;
   * por:
   *   return consumo * TARIFA_EXCEDENTE;
   */
  const TARIFA_BASE = 13000;
  const LIMITE_TARIFA_BASE = 10;
  const TARIFA_EXCEDENTE = 1000;

  /**
   * Calcula el consumo (registroTotal) = registroFin - registroInicio.
   * Devuelve 0 si los datos son inválidos o el resultado es negativo.
   */
  function calcularConsumo(registroInicio, registroFin) {
    const inicio = Number(registroInicio);
    const fin = Number(registroFin);
    if (!isFinite(inicio) || !isFinite(fin)) return 0;
    const consumo = fin - inicio;
    return consumo > 0 ? consumo : 0;
  }

  /**
   * Calcula el valor a pagar según las reglas de tarifa.
   */
  function calcularValorPagar(consumo) {
    if (consumo <= 0) return 0;
    if (consumo <= LIMITE_TARIFA_BASE) return TARIFA_BASE;
    return TARIFA_BASE + (consumo - LIMITE_TARIFA_BASE) * TARIFA_EXCEDENTE;
  }

  /**
   * Devuelve una descripción legible de la tarifa aplicada,
   * para mostrarla en el recibo.
   */
  function describirTarifa(consumo) {
    if (consumo <= 0) return 'Sin consumo';
    if (consumo <= LIMITE_TARIFA_BASE) {
      return `Tarifa única (1 a ${LIMITE_TARIFA_BASE} m³): ${formatMoney(TARIFA_BASE)}`;
    }
    const adicionales = consumo - LIMITE_TARIFA_BASE;
    return `${formatMoney(TARIFA_BASE)} base + ${adicionales} m³ × ${formatMoney(TARIFA_EXCEDENTE)}`;
  }

  // ---------- API pública ----------

  window.Utils = {
    formatMoney,
    formatDate,
    pad,
    toNumber,
    isEmpty,
    calcularConsumo,
    calcularValorPagar,
    describirTarifa,
    TARIFA_BASE,
    LIMITE_TARIFA_BASE,
    TARIFA_EXCEDENTE,
  };
})();