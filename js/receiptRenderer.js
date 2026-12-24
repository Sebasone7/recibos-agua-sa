(function () {
  'use strict';

  /**
   * Mapeo de columnas del Excel (índice 0-based).
   *
   * Columnas que SE USAN del Excel:
   *   - nombre, fechaInicio, fechaFinal, registroInicio, registroFin, multa
   *
   * Columnas del Excel que SE IGNORAN (se recalculan en la app):
   *   - valorM3      (índice 5) -> reemplazada por la tarifa fija
   *   - cantidadM3   (índice 6) -> se calcula como registroFin - registroInicio
   *   - valorPagar   (índice 7) -> se calcula con las reglas de tarifa
   */
  const COL = {
    nombre: 0,
    fechaInicio: 1,
    fechaFinal: 2,
    registroInicio: 3,
    registroFin: 4,
    // valorM3: 5,     // ignorada
    // cantidadM3: 6,  // ignorada
    // valorPagar: 7,  // ignorada
    multa: 8,
  };

  /**
   * Renderiza todos los recibos en el contenedor indicado.
   * Devuelve la cantidad de recibos generados.
   */
  function renderAll(rows, container) {
    container.innerHTML = '';
    let count = 0;

    rows.forEach((row) => {
      const nombre = row[COL.nombre];
      if (Utils.isEmpty(nombre)) return;

      const html = renderOne(row, count + 1);
      container.insertAdjacentHTML('beforeend', html);
      count++;
    });

    return count;
  }

  /**
   * Construye el HTML de un recibo individual.
   */
  function renderOne(row, numero) {
    const {
      formatMoney,
      formatDate,
      pad,
      toNumber,
      calcularConsumo,
      calcularValorPagar,
      describirTarifa,
    } = Utils;

    const nombre = row[COL.nombre];
    const fechaInicio = formatDate(row[COL.fechaInicio]);
    const fechaFinal = formatDate(row[COL.fechaFinal]);
    const registroInicio = toNumber(row[COL.registroInicio]);
    const registroFin = toNumber(row[COL.registroFin]);
    const multa = toNumber(row[COL.multa]);

    // Cálculos derivados
    const registroTotal = calcularConsumo(registroInicio, registroFin);
    const valorPagar = calcularValorPagar(registroTotal);
    const tarifaTexto = describirTarifa(registroTotal);
    const total = valorPagar + multa;

    return `
      <article class="receipt">
        <header class="r-head">
          <div class="r-title">RECIBO DE PAGO — AGUA</div>
          <div class="r-num">No. ${pad(numero, 3)}</div>
        </header>
        <div class="r-name">
          <span>Usuario</span>${nombre}
        </div>
        <div class="r-grid">
          <div class="r-item"><span class="k">Fecha inicio</span><span class="v">${fechaInicio}</span></div>
          <div class="r-item"><span class="k">Fecha final</span><span class="v">${fechaFinal}</span></div>
          <div class="r-item"><span class="k">Lectura inicial</span><span class="v">${registroInicio} m³</span></div>
          <div class="r-item"><span class="k">Lectura final</span><span class="v">${registroFin} m³</span></div>
          <div class="r-item"><span class="k">Consumo del periodo</span><span class="v">${registroTotal} m³</span></div>
          <div class="r-item"><span class="k">Tarifa aplicada</span><span class="v">${tarifaTexto}</span></div>
          <div class="r-item"><span class="k">Valor a pagar</span><span class="v">${formatMoney(valorPagar)}</span></div>
          <div class="r-item"><span class="k">Multa por mora</span><span class="v">${formatMoney(multa)}</span></div>
          <div class="r-total">
            <span>Total a pagar</span>
            <span>${formatMoney(total)}</span>
          </div>
        </div>
      </article>
    `;
  }

  window.ReceiptRenderer = { renderAll, renderOne, COL };
})();