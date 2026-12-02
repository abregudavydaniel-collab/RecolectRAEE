/* =========================================================
   RecolectRAEE - Lógica interactiva global (30 HU Core)
   Compartida entre index.html y pages/*.html
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initTabs();
  initPublicArea();
  initCiudadanoPortal();
  initGestorPortal();
  initOperadorPortal();
});

/* =========================================================
   1. Menú móvil y pestañas reutilizables
   ========================================================= */
function initMobileNav() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function initTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  if (!tabButtons.length) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      const group = btn.closest("section") || document;

      group.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      group.querySelectorAll(".tab-panel").forEach((p) => {
        p.classList.remove("active");
      });

      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const panel = document.getElementById(targetId);
      if (panel) panel.classList.add("active");
    });
  });
}

function showFeedback(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.remove("feedback-success", "feedback-error");
  element.classList.add("show", isError ? "feedback-error" : "feedback-success");
}

/* =========================================================
   2. Área Pública (index.html: HU_01-03, 05, 41, 43, 45)
   ========================================================= */
function initPublicArea() {
  // Datos simulados de Puntos Limpios (HU_01 - HU_03)
  const puntos = {
    upc: {
      nombre: "UPC Campus San Miguel",
      direccion: "Av. La Marina 2810, San Miguel",
      codigo: "UPC1",
      horario: "Lun–Sáb 08:00 – 20:00",
      acepta: "Celulares, cables, cargadores y periféricos",
      categorias: ["celulares", "cables", "computo"],
      estado: "disponible",
      badgeText: "Disponible · 42% lleno",
      badgeClass: "badge-green"
    },
    pucp: {
      nombre: "Punto Limpio Av. Universitaria",
      direccion: "Av. Universitaria 1801, San Miguel",
      codigo: "UNIV2",
      horario: "Lun–Vie 09:00 – 19:00",
      acepta: "Celulares, tablets y cables USB",
      categorias: ["celulares", "cables"],
      estado: "disponible",
      badgeText: "Disponible · 58% lleno",
      badgeClass: "badge-green"
    },
    pueblolibre: {
      nombre: "Centro Cívico Pueblo Libre",
      direccion: "Av. General Vivanco 859, Pueblo Libre",
      codigo: "PLIB3",
      horario: "Lun–Dom 08:30 – 18:00",
      acepta: "Cables, cargadores y equipos de cómputo",
      categorias: ["cables", "computo"],
      estado: "alerta",
      badgeText: "Casi lleno · 86% (Retiro programado)",
      badgeClass: "badge-amber"
    }
  };

  const pins = document.querySelectorAll(".map-pin");
  const buscarInput = document.getElementById("buscarPunto");
  const filtroCat = document.getElementById("filtroCategoria");
  const filtroEst = document.getElementById("filtroEstado");
  const btnLimpiar = document.getElementById("btnLimpiarFiltros");
  const fichaPunto = document.getElementById("fichaPunto");
  const btnCerrarFicha = document.getElementById("btnCerrarFicha");

const btnRegistrar = document
    .getElementById("puntoNombre")
    ?.closest("div, aside, article")
    ?.querySelector("a.btn, button.btn");

  function renderFicha(key) {
    const p = puntos[key];
    if (!p) return;
    if (fichaPunto) fichaPunto.style.display = "";

    const badge = document.getElementById("puntoEstadoBadge");
    if (badge) {
      badge.textContent = p.badgeText;
      badge.className = `badge ${p.badgeClass}`;
    }
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText("puntoNombre", p.nombre);
    setText("puntoDireccion", p.direccion);
    setText("puntoCodigo", p.codigo);
    setText("puntoHorario", p.horario);
    setText("puntoAcepta", p.acepta);

    if (btnRegistrar) btnRegistrar.style.display = "";

    pins.forEach((pin) => {
      pin.classList.toggle("selected", pin.dataset.punto === key);
    });
  }

function renderSinResultados() {
    if (fichaPunto) fichaPunto.style.display = "";

    const badge = document.getElementById("puntoEstadoBadge");
    if (badge) {
      badge.textContent = "Sin coincidencias";
      badge.className = "badge badge-amber";
    }
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setText("puntoNombre", "No se encontraron Puntos Limpios");
    setText(
      "puntoDireccion",
      "No hay puntos que coincidan con tu búsqueda. Prueba otro distrito o pulsa «Restablecer»."
    );
    setText("puntoCodigo", "—");
    setText("puntoHorario", "—");
    setText("puntoAcepta", "—");

    if (btnRegistrar) btnRegistrar.style.display = "none";

    pins.forEach((pin) => pin.classList.remove("selected"));
  }

  pins.forEach((pin) => {
    pin.addEventListener("click", () => renderFicha(pin.dataset.punto));
  });

  // Cerrar ficha técnica con el botón "X" (HU_03 - Escenario 2)
  btnCerrarFicha?.addEventListener("click", () => {
    if (fichaPunto) fichaPunto.style.display = "none";
    pins.forEach((pin) => pin.classList.remove("selected"));
  });

  function aplicarFiltrosMapa() {
    if (!pins.length) return;
    const texto = (buscarInput?.value || "").trim().toLowerCase();
    const cat = filtroCat?.value || "todos";
    const est = filtroEst?.value || "todos";

    let primerVisible = null;
    pins.forEach((pin) => {
      const key = pin.dataset.punto;
      const p = puntos[key];
      const matchTexto =
        !texto ||
        p.nombre.toLowerCase().includes(texto) ||
        p.direccion.toLowerCase().includes(texto);
      const matchCat = cat === "todos" || p.categorias.includes(cat);
      const matchEst = est === "todos" || p.estado === est;

      const visible = matchTexto && matchCat && matchEst;
      pin.style.display = visible ? "inline-flex" : "none";
      if (visible && !primerVisible) primerVisible = key;
    });

    if (primerVisible) {
      renderFicha(primerVisible);
    } else {
      renderSinResultados();
    }
  }

  buscarInput?.addEventListener("input", aplicarFiltrosMapa);
  filtroCat?.addEventListener("change", aplicarFiltrosMapa);
  filtroEst?.addEventListener("change", aplicarFiltrosMapa);
  btnLimpiar?.addEventListener("click", () => {
    if (buscarInput) buscarInput.value = "";
    if (filtroCat) filtroCat.value = "todos";
    if (filtroEst) filtroEst.value = "todos";
    aplicarFiltrosMapa();
  });

// Filtro de Reciclatones por mes y recordatorio (HU_41)
  const filtroMes = document.getElementById("filtroMesReciclaton");
  const filasReciclaton = document.querySelectorAll("#tablaReciclatones tbody tr");
  const sinReciclatones = document.getElementById("sinReciclatones");

  filtroMes?.addEventListener("change", () => {
    const mes = filtroMes.value;
    let visibles = 0;
    filasReciclaton.forEach((tr) => {
      const match = mes === "todos" || tr.dataset.mes === mes;
      tr.style.display = match ? "" : "none";
      if (match) visibles++;
    });
    if (sinReciclatones) {
      sinReciclatones.classList.toggle("show", visibles === 0);
    }
  });

  const feedbackEvento = document.getElementById("feedbackEvento");
  document.querySelectorAll(".btn-asistir").forEach((btn) => {
    btn.addEventListener("click", () => {
      const evento = btn.dataset.evento || "Reciclatón";
      btn.textContent = "✓ Recordatorio activo";
      btn.disabled = true;
      showFeedback(
        feedbackEvento,
        `Recordatorio agendado para "${evento}". Recibirás una alerta el día previo al evento.`
      );
    });
  });

  // Filtro de Marcas Aliadas por categoría (HU_42 - CA03)
  const filtrosMarca = document.querySelectorAll(".filtro-marca");
  const tarjetasMarca = document.querySelectorAll("[data-marca-cat]");

  filtrosMarca.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.cat;
      filtrosMarca.forEach((b) => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-outline");
      });
      btn.classList.remove("btn-outline");
      btn.classList.add("btn-primary");

      tarjetasMarca.forEach((card) => {
        card.style.display = cat === "todos" || card.dataset.marcaCat === cat ? "" : "none";
      });
    });
  });

  // Formulario Postular Sede Aliada (HU_45)
  const formPostular = document.getElementById("formPostularSede");
  const feedbackPostular = document.getElementById("feedbackPostular");
  formPostular?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("sedeNombre").value.trim();
    const ruc = document.getElementById("sedeRuc").value.trim();
    const resp = document.getElementById("sedeResponsable").value.trim();
    const correo = document.getElementById("sedeCorreo").value.trim();
    const dir = document.getElementById("sedeDireccion").value.trim();
    const check = document.getElementById("sedeConsentimiento").checked;

    if (!nombre || !resp || !correo || !dir || !/^\d{11}$/.test(ruc) || !check) {
      showFeedback(
        feedbackPostular,
        "Revisa los campos obligatorios: el RUC debe tener 11 dígitos y debes aceptar el consentimiento.",
        true
      );
      return;
    }

    const codigo = `POST-${Math.floor(100 + Math.random() * 900)}`;
    showFeedback(
      feedbackPostular,
      `Postulación recibida con éxito. Código de seguimiento: ${codigo} para ${nombre}.`
    );
    formPostular.reset();
  });

  // Formulario Contacto y Soporte (HU_43)
  const formContacto = document.getElementById("formContacto");
  const feedbackContacto = document.getElementById("feedbackContacto");
  formContacto?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("contactoNombre").value.trim();
    const correo = document.getElementById("contactoCorreo").value.trim();
    const mensaje = document.getElementById("contactoMensaje").value.trim();

    if (!nombre || !correo.includes("@") || mensaje.length < 6) {
      showFeedback(
        feedbackContacto,
        "Completa tu nombre, un correo válido y un mensaje de al menos 6 caracteres.",
        true
      );
      return;
    }

    showFeedback(
      feedbackContacto,
      `Gracias, ${nombre}. Tu consulta fue registrada en mesa de ayuda (Ticket #SOP-2026).`
    );
    formContacto.reset();
  });
}

/* =========================================================
   3. Portal Ciudadano (pages/ciudadano.html: HU_06 - HU_12)
   ========================================================= */
function initCiudadanoPortal() {
  const formEntrega = document.getElementById("formEntregaRaee");
  if (!formEntrega) return;

  let saldo = 380;
  let totalKg = 2.4;
  let rangoActual = "historico";
  const factoresRango = { mes: 0.35, anio: 0.75, historico: 1 };

  const saldoEl = document.getElementById("saldoEcopuntos");
  const kgEl = document.getElementById("impactoKg");
  const co2El = document.getElementById("impactoCo2");
  const tablaHist = document.getElementById("tablaHistorial");
  const feedbackEntrega = document.getElementById("feedbackEntrega");

  function actualizarKPIs() {
    if (saldoEl) saldoEl.textContent = `${saldo} pts`;
    if (kgEl) kgEl.textContent = `${totalKg.toFixed(1)} kg`;
    if (co2El) co2El.textContent = `${(totalKg * 1.8).toFixed(1)} kg CO₂`;

    // Actualiza las 3 métricas del panel Mi Impacto Verde (HU_12 - CA01 y CA03)
    const f = factoresRango[rangoActual] || 1;
    const kgMostrado = totalKg * f;
    const panelRaee = document.getElementById("panelRaeeKg");
    const panelCo2 = document.getElementById("panelCo2Kg");
    const panelMetales = document.getElementById("panelMetalesGr");

    if (panelRaee) panelRaee.textContent = `${kgMostrado.toFixed(1)} kg`;
    if (panelCo2) panelCo2.textContent = `${(kgMostrado * 1.8).toFixed(1)} kg CO₂`;
    if (panelMetales) panelMetales.textContent = `${Math.round(kgMostrado * 80)} g`;
  }

  function agregarHistorial(fecha, concepto, delta) {
    if (!tablaHist) return;
    const tr = document.createElement("tr");
    const badgeClass = delta.startsWith("+") ? "badge-green" : "badge-amber";
    tr.innerHTML = `
      <td>${fecha}</td>
      <td>${concepto}</td>
      <td><span class="badge ${badgeClass}">${delta}</span></td>
    `;
    tablaHist.prepend(tr);
  }

  // Registro de entrega y validación de código QR (HU_06, HU_07)
  formEntrega.addEventListener("submit", (e) => {
    e.preventDefault();
    const codigo = document.getElementById("codigoContenedor").value.trim().toUpperCase();
    const tipo = document.getElementById("tipoRaee").value;
    const cantidad = parseInt(document.getElementById("cantidadRaee").value, 10) || 1;

    const codigosValidos = ["UPC1", "UNIV2", "PLIB3"];
    if (!codigosValidos.includes(codigo)) {
      showFeedback(
        feedbackEntrega,
        "Código de contenedor no reconocido. Prueba con UPC1, UNIV2 o PLIB3.",
        true
      );
      return;
    }

    const tablaPuntos = { celular: 120, cable: 45, laptop: 250 };
    const tablaPeso = { celular: 0.25, cable: 0.15, laptop: 1.8 };
    const ganados = (tablaPuntos[tipo] || 50) * cantidad;
    const pesoAgregado = (tablaPeso[tipo] || 0.2) * cantidad;

    saldo += ganados;
    totalKg += pesoAgregado;
    actualizarKPIs();
    agregarHistorial("Hoy", `Entrega ${cantidad}x ${tipo} (${codigo})`, `+${ganados} pts`);
    showFeedback(
      feedbackEntrega,
      `¡Entrega validada en ${codigo}! Sumaste +${ganados} Ecopuntos y evitaste ${(pesoAgregado * 1.8).toFixed(2)} kg de CO₂.`
    );
    formEntrega.reset();
  });

  // Canje de recompensas (HU_08, HU_09)
  const feedbackCanje = document.getElementById("feedbackCanje");
  document.querySelectorAll(".btn-canjear").forEach((btn) => {
    btn.addEventListener("click", () => {
      const costo = parseInt(btn.dataset.costo, 10);
      const premio = btn.dataset.premio;

      if (saldo < costo) {
        showFeedback(
          feedbackCanje,
          `Saldo insuficiente. Necesitas ${costo} pts y tienes ${saldo} pts.`,
          true
        );
        return;
      }

      saldo -= costo;
      actualizarKPIs();
      const cupon = `RAEE-${Math.floor(1000 + Math.random() * 9000)}`;
      agregarHistorial("Hoy", `Canje: ${premio}`, `-${costo} pts`);
      showFeedback(
        feedbackCanje,
        `¡Canje exitoso! Tu código para "${premio}" es: ${cupon}.`
      );
    });
  });

  // Calculadora rápida de impacto (HU_12)
  const btnCalc = document.getElementById("btnCalcularImpacto");
  const resCalc = document.getElementById("resultadoImpacto");
  btnCalc?.addEventListener("click", () => {
    const tipo = document.getElementById("calcTipo").value;
    const cant = parseInt(document.getElementById("calcCantidad").value, 10) || 1;
    const co2PorUnidad = { celular: 0.45, cable: 0.27, laptop: 3.2 };
    const total = (co2PorUnidad[tipo] || 0.5) * cant;
    showFeedback(
      resCalc,
      `Al reciclar ${cant} unidad(es) de ${tipo}, evitas aproximadamente ${total.toFixed(2)} kg de CO₂ y recuperas metales valiosos.`
    );
  });

  // Alternar rango temporal de impacto (HU_12 - CA02)
  const filtrosRango = document.querySelectorAll(".filtro-rango");
  filtrosRango.forEach((btn) => {
    btn.addEventListener("click", () => {
      rangoActual = btn.dataset.rango;
      filtrosRango.forEach((b) => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-outline");
      });
      btn.classList.remove("btn-outline");
      btn.classList.add("btn-primary");
      actualizarKPIs();
    });
  });

  // Filtro por categoría de recompensas (HU_08 - CA03 y Escenario 2)
  const filtrosPremio = document.querySelectorAll(".filtro-premio");
  const tarjetasPremio = document.querySelectorAll("[data-categoria]");

  filtrosPremio.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.cat;

      filtrosPremio.forEach((b) => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-outline");
      });
      btn.classList.remove("btn-outline");
      btn.classList.add("btn-primary");

      tarjetasPremio.forEach((card) => {
        card.style.display = cat === "todos" || card.dataset.categoria === cat ? "" : "none";
      });
    });
  });

  // Aplicar filtro automático si viene desde Marcas Aliadas (HU_42 - Escenario 2)
  const catParam = new URLSearchParams(window.location.search).get("cat");
  if (catParam) {
    document.querySelector(`.filtro-premio[data-cat="${catParam}"]`)?.click();
  }
}

/* =========================================================
   4. Portal Gestor de Sede (pages/gestor.html: HU_17 - HU_25)
   ========================================================= */
function initGestorPortal() {
  const btnSimular = document.getElementById("btnSimularLlenado");
  if (!btnSimular) return;

// Semáforo, filtro por estado (HU_17) y alerta >= 80% con vaciado (HU_18)
  const barraA = document.getElementById("barraContenedorA");
  const textoA = document.getElementById("textoContenedorA");
  const alerta = document.getElementById("alertaLlenado");
  const tacho1 = document.getElementById("tachoUPC1");
  const btnRestablecer = document.getElementById("btnRestablecerVaciado");
  const filtrosTacho = document.querySelectorAll(".filtro-tacho");
  const tachos = document.querySelectorAll(".tacho-item");
  const sinTachos = document.getElementById("sinTachosFiltro");

  function aplicarFiltroTachos(estado) {
    let visibles = 0;
    tachos.forEach((item) => {
      const match = estado === "todos" || item.dataset.estadoTacho === estado;
      item.style.display = match ? "" : "none";
      if (match) visibles++;
    });
    if (sinTachos) sinTachos.classList.toggle("show", visibles === 0);
  }

  filtrosTacho.forEach((btn) => {
    btn.addEventListener("click", () => {
      filtrosTacho.forEach((b) => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-outline");
      });
      btn.classList.remove("btn-outline");
      btn.classList.add("btn-primary");
      aplicarFiltroTachos(btn.dataset.estado);
    });
  });

  // Simular alerta > 80% con sede y hora (HU_18 - CA01, CA02)
  btnSimular.addEventListener("click", () => {
    const hora = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
    if (barraA) {
      barraA.style.width = "88%";
      barraA.className = "progress-fill fill-red";
    }
    if (textoA) textoA.textContent = "88% · Crítico (Solicitar retiro)";
    if (tacho1) tacho1.dataset.estadoTacho = "critico";
    if (btnRestablecer) btnRestablecer.style.display = "inline-flex";

    showFeedback(
      alerta,
      `Atención Requerida (${hora}): Contenedor UPC1 (UPC Campus San Miguel - Pabellón A) al 88%.`,
      true
    );
  });

  // Registrar vaciado y restablecer a 0% (HU_18 - CA03 y Escenario 2)
  btnRestablecer?.addEventListener("click", () => {
    if (barraA) {
      barraA.style.width = "0%";
      barraA.className = "progress-fill fill-green";
    }
    if (textoA) textoA.textContent = "0% · Vacío (Operativo)";
    if (tacho1) tacho1.dataset.estadoTacho = "normal";
    if (alerta) alerta.classList.remove("show");
    btnRestablecer.style.display = "none";
  });

 // Reportar incidencia (HU_19 - CA01, CA02, CA03 y Escenarios 1-2)
  const formInc = document.getElementById("formIncidencia");
  formInc?.addEventListener("submit", (e) => {
    e.preventDefault();
    const tipo = document.getElementById("incidenciaTipo")?.value || "contaminacion";
    const desc = document.getElementById("incidenciaDesc").value.trim();
    const fb = document.getElementById("feedbackIncidencia");
    if (desc.length < 5) {
      showFeedback(fb, "Describe brevemente la incidencia antes de enviar.", true);
      return;
    }
    if (tipo === "averiado") {
      showFeedback(
        fb,
        "Incidencia #INC-204 registrada. El contenedor pasó a estado «En Mantenimiento / Inactivo temporalmente» en el mapa público."
      );
    } else {
      showFeedback(
        fb,
        "Incidencia #INC-204 registrada en la bitácora de la sede. Se emitió una orden de limpieza preventiva."
      );
    }
    formInc.reset();
  });

  // Alta de nuevo Punto Limpio con QR y validación de duplicados (HU_20)
  const codigosSede = ["UPC1", "UPC2"];
  const formNuevo = document.getElementById("formNuevoPunto");
  formNuevo?.addEventListener("submit", (e) => {
    e.preventDefault();
    const codigo = (document.getElementById("nuevoPuntoCodigo")?.value || "").trim().toUpperCase();
    const ubicacion = document.getElementById("nuevoPuntoNombre").value.trim();
    const cap = document.getElementById("nuevoPuntoCapacidad")?.value;
    const fb = document.getElementById("feedbackNuevoPunto");

    if (!codigo || !ubicacion || !cap || cap <= 0) {
      showFeedback(fb, "Completa el código, ubicación interna y capacidad máxima en kg.", true);
      return;
    }
    if (codigosSede.includes(codigo)) {
      showFeedback(fb, "El identificador ingresado ya se encuentra en uso en esta sede.", true);
      return;
    }

    codigosSede.push(codigo);
    showFeedback(
      fb,
      `Punto Limpio "${codigo}" (${ubicacion} · ${cap} kg) registrado en el inventario. Identificador QR listo para descarga en PDF (simulado).`
    );
    formNuevo.reset();
  });

// Solicitar retiro al Operador de RAEE con mínimo 200 kg (HU_21, HU_22)
  const formRetiro = document.getElementById("formSolicitarRetiro");
  const inputPesoRetiro = document.getElementById("retiroPeso");
  const btnRetiro = document.getElementById("btnSolicitarRetiro");
  const avisoMinimo = document.getElementById("avisoPesoMinimo");

  function validarUmbralRetiro() {
    const peso = parseFloat(inputPesoRetiro?.value) || 0;
    const insuficiente = peso < 200;
    if (btnRetiro) btnRetiro.disabled = insuficiente;
    if (avisoMinimo) avisoMinimo.classList.toggle("show", insuficiente);
    return !insuficiente;
  }

  inputPesoRetiro?.addEventListener("input", validarUmbralRetiro);
  validarUmbralRetiro();

  formRetiro?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validarUmbralRetiro()) return;

    const peso = inputPesoRetiro.value;
    const bultos = document.getElementById("retiroBultos").value;
    const fecha = document.getElementById("retiroFecha")?.value || "Próximo día hábil";
    const horario = document.getElementById("retiroHorario")?.value || "08:00 – 12:00";
    const fb = document.getElementById("feedbackRetiro");

    showFeedback(
      fb,
      `Solicitud RET-022 enviada (${peso} kg · ${bultos} bultos · ${fecha}, ${horario}). Estado: Pendiente de Asignación. Red de operadores formales notificada.`
    );
  });

// Reporte de impacto institucional (HU_24 - CA01, CA02, CA03 y Escenarios 1-2)
  const filtroPeriodo = document.getElementById("filtroPeriodoReporte");
  const avisoVacio = document.getElementById("avisoPeriodoVacio");
  const fbReporte = document.getElementById("feedbackReporte");
  const btnPdf = document.getElementById("btnExportarPdf");
  const btnCsv = document.getElementById("btnExportarCsv");

  const datosPeriodo = {
    "2026": { kg: "680 kg", co2: "1,224 kg CO₂", part: "64% de la comunidad activa", vacio: false },
    "2026-2": { kg: "320 kg", co2: "576 kg CO₂", part: "52% de la comunidad activa", vacio: false },
    "vacio": { kg: "0 kg", co2: "0 kg CO₂", part: "0% sin actividad", vacio: true }
  };

  filtroPeriodo?.addEventListener("change", () => {
    const d = datosPeriodo[filtroPeriodo.value] || datosPeriodo["2026"];
    const setT = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setT("repTotalKg", d.kg);
    setT("repCo2", d.co2);
    setT("repParticipacion", d.part);
    if (avisoVacio) avisoVacio.classList.toggle("show", d.vacio);
    if (btnPdf) btnPdf.disabled = d.vacio;
    if (btnCsv) btnCsv.disabled = d.vacio;
  });

  btnPdf?.addEventListener("click", () => {
    const periodoTxt = filtroPeriodo?.options[filtroPeriodo.selectedIndex]?.text || "Año 2026";
    showFeedback(
      fbReporte,
      `Informe Ejecutivo (${periodoTxt}) generado en PDF con gráficos de barras, totales y sellos institucionales (descarga simulada).`
    );
  });

  btnCsv?.addEventListener("click", () => {
    const periodoTxt = filtroPeriodo?.options[filtroPeriodo.selectedIndex]?.text || "Año 2026";
    showFeedback(
      fbReporte,
      `Hoja de cálculo Excel (CSV) del periodo ${periodoTxt} exportada correctamente (simulación).`
    );
  });

  // Repositorio de Actas y Certificados (HU_25 - Escenarios 1-2)
  const buscarCert = document.getElementById("buscarCertificado");
  const filasCert = document.querySelectorAll("#tablaCertificados tbody tr");
  const fbActa = document.getElementById("feedbackActa");

  buscarCert?.addEventListener("input", () => {
    const q = buscarCert.value.trim().toUpperCase();
    filasCert.forEach((tr) => {
      const cod = (tr.dataset.codigo || "").toUpperCase();
      tr.style.display = !q || cod.includes(q) ? "" : "none";
    });
  });

  document.querySelectorAll(".btn-descargar-cert").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lote = btn.dataset.lote;
      showFeedback(
        fbActa,
        `Certificado oficial del lote ${lote} descargado con firma digital y sello regulatorio del Operador de RAEE (PDF simulado).`
      );
    });
  });
}

/* =========================================================
   5. Portal Operador de RAEE (pages/operador.html: HU_27 - HU_33)
   ========================================================= */
function initOperadorPortal() {
  const filtroOp = document.getElementById("filtroEstadoOp");
  if (!filtroOp) return;

  // Filtro de bandeja de solicitudes (HU_27)
  filtroOp.addEventListener("change", () => {
    const val = filtroOp.value;
    document.querySelectorAll("#tablaSolicitudesOp tbody tr").forEach((row) => {
      row.style.display = val === "todos" || row.dataset.estado === val ? "" : "none";
    });
  });

  // Inspección fotográfica aprobar/rechazar con observación obligatoria (HU_28)
  const fbInsp = document.getElementById("feedbackInspeccion");
  const inputMotivo = document.getElementById("motivoRechazoLote");

  document.getElementById("btnAprobarLote")?.addEventListener("click", () => {
    if (inputMotivo) inputMotivo.value = "";
    showFeedback(
      fbInsp,
      "Lote RET-021 VALIDADO y APROBADO tras inspección fotográfica. Pasa a la cola de programación de vehículos de transporte."
    );
  });

  document.getElementById("btnRechazarLote")?.addEventListener("click", () => {
    const motivo = (inputMotivo?.value || "").trim();
    if (motivo.length < 5) {
      showFeedback(
        fbInsp,
        "Debes ingresar un motivo de observación o rechazo (mínimo 5 caracteres) para notificar a la sede.",
        true
      );
      inputMotivo?.focus();
      return;
    }

    showFeedback(
      fbInsp,
      `Lote RET-021 marcado como "Observado" y devuelto al gestor de sede para depuración. Motivo notificado: "${motivo}".`,
      true
    );
    inputMotivo.value = "";
  });

  // Asignación de vehículo y consolidación de ruta (HU_29, HU_30)
  const formRuta = document.getElementById("formAsignarRuta");
  formRuta?.addEventListener("submit", (e) => {
    e.preventDefault();
    const unidad = document.getElementById("rutaUnidad").value;
    const chofer = document.getElementById("rutaChofer").value.trim();
    const fb = document.getElementById("feedbackRuta");
    if (!chofer) {
      showFeedback(fb, "Ingresa el nombre del conductor asignado.", true);
      return;
    }
    showFeedback(fb, `Ruta consolidada y despachada: ${unidad} a cargo de ${chofer}.`);
  });

  // Báscula industrial: Peso Neto = Bruto - Tara (HU_31)
// Báscula industrial: Peso Neto = Bruto - Tara y alerta >15% (HU_31)
  const ordenSelect = document.getElementById("ordenPesaje");
  const brutoInput = document.getElementById("pesoBruto");
  const taraInput = document.getElementById("pesoTara");
  const netoEl = document.getElementById("pesoNetoResultado");
  const bloqueJust = document.getElementById("bloqueJustificacion");
  const inputJust = document.getElementById("justificacionPesaje");
  const btnPesaje = document.getElementById("btnRegistrarPesaje");
  const fbPesaje = document.getElementById("feedbackPesaje");

  function calcularNeto() {
    const b = parseFloat(brutoInput?.value) || 0;
    const t = parseFloat(taraInput?.value) || 0;
    const neto = Math.max(0, b - t);
    const estimado = parseFloat(ordenSelect?.value) || 240;
    const desviacion = estimado > 0 ? (Math.abs(neto - estimado) / estimado) * 100 : 0;

    if (netoEl) netoEl.textContent = `${neto.toFixed(1)} kg`;

    if (bloqueJust) {
      bloqueJust.style.display = desviacion > 15 ? "block" : "none";
    }
    return { neto, estimado, desviacion };
  }

  brutoInput?.addEventListener("input", calcularNeto);
  taraInput?.addEventListener("input", calcularNeto);
  ordenSelect?.addEventListener("change", calcularNeto);

  btnPesaje?.addEventListener("click", () => {
    const { neto, estimado, desviacion } = calcularNeto();
    if (neto <= 0) {
      showFeedback(fbPesaje, "El peso neto debe ser mayor a 0 kg.", true);
      return;
    }
    if (desviacion > 15 && (inputJust?.value.trim().length || 0) < 5) {
      showFeedback(
        fbPesaje,
        `Desviación de ${desviacion.toFixed(1)}% respecto al estimado (${estimado} kg). Ingresa una justificación obligatoria.`,
        true
      );
      return;
    }
    showFeedback(
      fbPesaje,
      `Pesaje registrado: ${neto.toFixed(1)} kg neto (desviación ${desviacion.toFixed(1)}%). Lote actualizado a "Ingresado en Planta".`
    );
  });

  // Clasificación por fracciones (HU_32) y Emisión de Manifiesto (HU_33)
  const formManif = document.getElementById("formManifiesto");
  const fracInputs = document.querySelectorAll(".frac-input");
  const estadoConcil = document.getElementById("estadoConciliacion");
  const btnManif = document.getElementById("btnEmitirManifiesto");
  const fbManif = document.getElementById("feedbackManifiesto");

  function validarConciliacion() {
    const b = parseFloat(brutoInput?.value) || 0;
    const t = parseFloat(taraInput?.value) || 0;
    const neto = Math.max(0, b - t);

    let suma = 0;
    fracInputs.forEach((inp) => {
      suma += Math.max(0, parseFloat(inp.value) || 0);
    });

    const pct = neto > 0 ? (suma / neto) * 100 : 0;
    const cuadra = neto > 0 && Math.abs(suma - neto) < 0.01;

    if (cuadra) {
      showFeedback(
        estadoConcil,
        `Conciliación: ${suma.toFixed(1)} / ${neto.toFixed(1)} kg (100%) · Balance exacto.`,
        false
      );
      if (btnManif) btnManif.disabled = false;
    } else {
      showFeedback(
        estadoConcil,
        `Descuadre: ${suma.toFixed(1)} / ${neto.toFixed(1)} kg (${pct.toFixed(1)}%). La sumatoria de fracciones difiere del peso neto registrado en báscula.`,
        true
      );
      if (btnManif) btnManif.disabled = true;
    }
    return { cuadra, neto };
  }

  fracInputs.forEach((inp) => inp.addEventListener("input", validarConciliacion));
  brutoInput?.addEventListener("input", validarConciliacion);
  taraInput?.addEventListener("input", validarConciliacion);
  validarConciliacion();

  formManif?.addEventListener("submit", (e) => {
    e.preventDefault();
    const { cuadra, neto } = validarConciliacion();
    if (!cuadra) return;
    showFeedback(
      fbManif,
      `Manifiesto RAEE #MAN-2026-088 emitido (${neto.toFixed(1)} kg clasificados al 100%). Exportación lista para SIGERSOL.`
    );
  });
}