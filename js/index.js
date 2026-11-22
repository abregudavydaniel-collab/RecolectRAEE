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

  function renderFicha(key) {
    const p = puntos[key];
    if (!p) return;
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

    pins.forEach((pin) => {
      pin.classList.toggle("selected", pin.dataset.punto === key);
    });
  }

  pins.forEach((pin) => {
    pin.addEventListener("click", () => renderFicha(pin.dataset.punto));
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

    if (primerVisible) renderFicha(primerVisible);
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

  // Confirmar asistencia a Reciclatones (HU_41)
  const feedbackEvento = document.getElementById("feedbackEvento");
  document.querySelectorAll(".btn-asistir").forEach((btn) => {
    btn.addEventListener("click", () => {
      const evento = btn.dataset.evento || "Reciclatón";
      btn.textContent = "✓ Registrado";
      btn.disabled = true;
      showFeedback(
        feedbackEvento,
        `¡Cupo reservado para "${evento}"! Recibirás el recordatorio en tu correo (simulación).`
      );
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

  const saldoEl = document.getElementById("saldoEcopuntos");
  const kgEl = document.getElementById("impactoKg");
  const co2El = document.getElementById("impactoCo2");
  const tablaHist = document.getElementById("tablaHistorial");
  const feedbackEntrega = document.getElementById("feedbackEntrega");

  function actualizarKPIs() {
    if (saldoEl) saldoEl.textContent = `${saldo} pts`;
    if (kgEl) kgEl.textContent = `${totalKg.toFixed(1)} kg`;
    if (co2El) co2El.textContent = `${(totalKg * 1.8).toFixed(1)} kg CO₂`;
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
}

/* =========================================================
   4. Portal Gestor de Sede (pages/gestor.html: HU_17 - HU_25)
   ========================================================= */
function initGestorPortal() {
  const btnSimular = document.getElementById("btnSimularLlenado");
  if (!btnSimular) return;

  // Semáforo y alerta >= 80% (HU_17, HU_18)
  btnSimular.addEventListener("click", () => {
    const barra = document.getElementById("barraContenedorA");
    const texto = document.getElementById("textoContenedorA");
    const alerta = document.getElementById("alertaLlenado");
    if (barra) {
      barra.style.width = "88%";
      barra.className = "progress-fill fill-red";
    }
    if (texto) texto.textContent = "88% · Alerta crítica (Solicitar retiro)";
    showFeedback(
      alerta,
      "Alerta HU_18: El contenedor UPC1 superó el 80% de capacidad. Se recomienda consolidar y solicitar retiro.",
      true
    );
  });

  // Reportar incidencia (HU_19)
  const formInc = document.getElementById("formIncidencia");
  formInc?.addEventListener("submit", (e) => {
    e.preventDefault();
    const desc = document.getElementById("incidenciaDesc").value.trim();
    const fb = document.getElementById("feedbackIncidencia");
    if (desc.length < 5) {
      showFeedback(fb, "Describe brevemente la incidencia antes de enviar.", true);
      return;
    }
    showFeedback(fb, "Incidencia registrada con código #INC-204. El equipo técnico fue notificado.");
    formInc.reset();
  });

  // Alta de nuevo Punto Limpio con QR (HU_20)
  const formNuevo = document.getElementById("formNuevoPunto");
  formNuevo?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nuevoPuntoNombre").value.trim();
    const fb = document.getElementById("feedbackNuevoPunto");
    if (!nombre) {
      showFeedback(fb, "Ingresa el nombre o ubicación del nuevo contenedor.", true);
      return;
    }
    const qrId = `QR-${Math.floor(100 + Math.random() * 900)}`;
    showFeedback(fb, `Punto Limpio "${nombre}" creado. Código QR asignado: ${qrId}.`);
    formNuevo.reset();
  });

  // Solicitar retiro al operador MINAM (HU_21, HU_22)
  const formRetiro = document.getElementById("formSolicitarRetiro");
  formRetiro?.addEventListener("submit", (e) => {
    e.preventDefault();
    const peso = document.getElementById("retiroPeso").value;
    const bultos = document.getElementById("retiroBultos").value;
    const fb = document.getElementById("feedbackRetiro");
    if (!peso || peso <= 0) {
      showFeedback(fb, "Ingresa un peso estimado mayor a 0 kg.", true);
      return;
    }
    showFeedback(
      fb,
      `Solicitud RET-022 enviada al Operador MINAM (${peso} kg · ${bultos} bultos). Estado: Pendiente de revisión.`
    );
    formRetiro.reset();
  });

  // Descargar reporte / acta (HU_24, HU_25)
  const btnActa = document.getElementById("btnDescargarActa");
  btnActa?.addEventListener("click", () => {
    showFeedback(
      document.getElementById("feedbackActa"),
      "Acta de Disposición Final #ACTA-2026-09 generada en formato PDF (descarga simulada)."
    );
  });
}

/* =========================================================
   5. Portal Operador MINAM (pages/operador.html: HU_27 - HU_33)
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

  // Inspección fotográfica aprobar/rechazar (HU_28)
  const fbInsp = document.getElementById("feedbackInspeccion");
  document.getElementById("btnAprobarLote")?.addEventListener("click", () => {
    showFeedback(fbInsp, "Lote RET-021 APROBADO tras inspección fotográfica. Listo para asignación de ruta.");
  });
  document.getElementById("btnRechazarLote")?.addEventListener("click", () => {
    showFeedback(fbInsp, "Lote RET-021 OBSERVADO. Se notificó a la sede para subsanar segregación.", true);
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
  const brutoInput = document.getElementById("pesoBruto");
  const taraInput = document.getElementById("pesoTara");
  const netoEl = document.getElementById("pesoNetoResultado");

  function calcularNeto() {
    const b = parseFloat(brutoInput?.value) || 0;
    const t = parseFloat(taraInput?.value) || 0;
    const neto = Math.max(0, b - t);
    if (netoEl) netoEl.textContent = `${neto.toFixed(1)} kg`;
  }
  brutoInput?.addEventListener("input", calcularNeto);
  taraInput?.addEventListener("input", calcularNeto);

  // Emisión de Manifiesto RAEE / SIGERSOL (HU_32, HU_33)
  const formManif = document.getElementById("formManifiesto");
  formManif?.addEventListener("submit", (e) => {
    e.preventDefault();
    const valorizable = document.getElementById("pctValorizable").value;
    const fb = document.getElementById("feedbackManifiesto");
    showFeedback(
      fb,
      `Manifiesto RAEE #MAN-2026-088 emitido (${valorizable}% material valorizable). Exportación lista para SIGERSOL.`
    );
  });
}