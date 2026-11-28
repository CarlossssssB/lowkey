// LowKey · Dashboard de la encuesta (datos simulados para práctica)
(async function () {
  const OPC = {
    p1: ['Discreción / bajo perfil', 'Seguridad / cerraduras', 'Una marca de ropa', 'Música o entretenimiento', 'Tecnología / apps', 'Nada en particular'],
    p2: ['Servicios de cerrajería', 'Seguridad para el hogar', 'Ropa o accesorios', 'Tecnología', 'No sabría decir'],
    p3: ['Seguridad', 'Confianza', 'Profesionalismo', 'Discreción', 'Modernidad', 'Frialdad / distancia'],
    p5: ['Discreción y confianza', 'Protección / tener todo cerrado', 'Estilo relajado, sin presumir', 'No lo entendí'],
  };
  const estado = { segmento: 'todos', edad: 'todas' };
  const $ = (id) => document.getElementById(id);
  const pct = (n, t) => (t ? Math.round((n / t) * 100) : 0);
  const prom = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const fmt1 = (x) => x.toFixed(1).replace('.', ',');

  let datos = [];
  try {
    const r = await fetch('data/respuestas.json');
    datos = (await r.json()).respuestas;
  } catch (e) {
    document.querySelector('main').insertAdjacentHTML('afterbegin', '<p class="aviso">No se pudieron cargar las respuestas. Abre el dashboard desde un servidor (por ejemplo GitHub Pages).</p>');
    return;
  }

  // ---------- Menú lateral en pantallas chicas ----------
  const menuBtn = $('menuBtn'), lateral = $('lateral');
  menuBtn.addEventListener('click', () => {
    const abierto = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!abierto));
    lateral.classList.toggle('abierto', !abierto);
  });
  lateral.addEventListener('click', (e) => {
    if (e.target.tagName !== 'A') return;
    menuBtn.setAttribute('aria-expanded', 'false');
    lateral.classList.remove('abierto');
  });

  // ---------- Filtros ----------
  document.querySelectorAll('.segmentado').forEach((grupo) => {
    grupo.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      grupo.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      estado[grupo.dataset.filtro] = b.dataset.valor;
      pintar();
    });
  });

  function filtrados() {
    return datos.filter((d) =>
      (estado.segmento === 'todos' || d.necesito_cerrajero === estado.segmento) &&
      (estado.edad === 'todas' || d.edad === estado.edad));
  }

  function contar(filas, campo, opciones) {
    const total = filas.length;
    return opciones.map((op) => {
      const n = filas.filter((f) => (Array.isArray(f[campo]) ? f[campo].includes(op) : f[campo] === op)).length;
      return { op, n, p: pct(n, total) };
    });
  }

  // ---------- Tooltip ----------
  const tip = $('tooltip');
  function mostrarTip(el, x, y) {
    tip.replaceChildren();
    const b = document.createElement('b'); b.textContent = el.dataset.tipT;
    const s = document.createElement('span'); s.textContent = el.dataset.tipD;
    tip.append(b, s);
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - r.width - 8, x + 14) + 'px';
    tip.style.top = Math.max(8, y - r.height - 12) + 'px';
  }
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest('[data-tip-t]');
    if (el) mostrarTip(el, e.clientX, e.clientY); else tip.hidden = true;
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest('[data-tip-t]');
    if (!el) { tip.hidden = true; return; }
    const r = el.getBoundingClientRect();
    mostrarTip(el, r.left + r.width / 2, r.top);
  });
  document.addEventListener('focusout', () => { tip.hidden = true; });

  // ---------- Gráficas ----------
  function vacio(el) { el.innerHTML = '<p class="nota">Sin respuestas para este filtro.</p>'; }

  function barras(el, items, total, { destacar = null, ordenar = true } = {}) {
    if (!total) return vacio(el);
    const lista = ordenar ? [...items].sort((a, b) => b.n - a.n) : items;
    const max = Math.max(...lista.map((i) => i.p), 1);
    el.replaceChildren(...lista.map((i) => {
      const fila = document.createElement('div');
      fila.className = 'fila'; fila.tabIndex = 0;
      fila.dataset.tipT = i.op;
      fila.dataset.tipD = `${i.n} de ${total} personas (${i.p} %)`;
      const clase = destacar ? (i.op === destacar ? 'destacada' : 'neutra') : '';
      fila.innerHTML = `<span class="et"></span><div class="pista"><div class="barra ${clase}" style="width:${(i.p / max) * 100}%"></div></div><span class="val">${i.p} %</span>`;
      fila.querySelector('.et').textContent = i.op;
      return fila;
    }));
  }

  function escala(el, grupos, total) {
    // grupos: [{nombre, clase, valores:[...]}] -> columnas 1..5 con % dentro de cada grupo
    if (!total) { el.nextElementSibling?.classList?.contains('ejes') && el.nextElementSibling.remove(); return vacio(el); }
    const series = grupos.filter((g) => g.valores.length).map((g) => ({
      ...g, pcts: [1, 2, 3, 4, 5].map((k) => pct(g.valores.filter((v) => v === k).length, g.valores.length)),
      cuentas: [1, 2, 3, 4, 5].map((k) => g.valores.filter((v) => v === k).length),
    }));
    const max = Math.max(...series.flatMap((s) => s.pcts), 1);
    el.replaceChildren(...[0, 1, 2, 3, 4].map((k) => {
      const col = document.createElement('div'); col.className = 'col';
      series.forEach((s) => {
        const c = document.createElement('div');
        c.className = 'c ' + s.clase; c.tabIndex = 0;
        c.style.height = (s.pcts[k] / max) * 88 + '%';
        c.dataset.tipT = `${s.nombre} · calificación ${k + 1}`;
        c.dataset.tipD = `${s.cuentas[k]} de ${s.valores.length} personas (${s.pcts[k]} %)`;
        if (series.length === 1 || s.pcts[k] === Math.max(...series.map((x) => x.pcts[k]))) {
          const v = document.createElement('span'); v.className = 'v'; v.textContent = s.pcts[k] + ' %';
          if (series.length === 1 || s === series[0] || s.pcts[k] > series[0].pcts[k]) c.append(v);
        }
        col.append(c);
      });
      return col;
    }));
    let ejes = el.nextElementSibling;
    if (!ejes || !ejes.classList.contains('ejes')) {
      ejes = document.createElement('div'); ejes.className = 'ejes';
      ejes.innerHTML = '<span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>';
      el.after(ejes);
    }
    return series;
  }

  function medidor(el, valor, detalle) {
    if (valor === null) return vacio(el);
    el.innerHTML = `<svg viewBox="0 0 200 118" role="img" aria-label="${valor} % ve cerrajería en el logo">
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#e6e9ed" stroke-width="26"/>
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#eb6834" stroke-width="26" pathLength="100" stroke-dasharray="${valor} 100" data-tip-t="Ven cerrajería en el logo" data-tip-d="${detalle} (${valor} %)" tabindex="0"/>
      <text x="100" y="96" text-anchor="middle" class="val">${valor} %</text>
      <text x="20" y="116" text-anchor="middle" class="min">0 %</text>
      <text x="180" y="116" text-anchor="middle" class="min">100 %</text>
    </svg>`;
  }

  const COLORES_DONA = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100'];
  function dona(el, items, total) {
    if (!total) return vacio(el);
    let acumulado = 0;
    const arcos = items.map((i, k) => {
      const largo = Math.max(0, i.p - (i.p > 0 && i.p < 100 ? 1.2 : 0));
      const arco = i.p ? `<circle cx="21" cy="21" r="15.915" fill="none" stroke="${COLORES_DONA[k]}" stroke-width="7" stroke-dasharray="${largo} ${100 - largo}" stroke-dashoffset="${25 - acumulado}" data-tip-t="${i.op}" data-tip-d="${i.n} de ${total} personas (${i.p} %)" tabindex="0"/>` : '';
      acumulado += i.p;
      return arco;
    }).join('');
    const lista = items.map((i, k) => `<li><i style="background:${COLORES_DONA[k]}"></i><span></span><b>${i.p} %</b></li>`).join('');
    el.innerHTML = `<svg viewBox="0 0 42 42" role="img" aria-label="Distribución del significado del eslogan">${arcos}</svg><ul>${lista}</ul>`;
    el.querySelectorAll('li span').forEach((s, k) => { s.textContent = items[k].op; });
  }

  // ---------- Pintar todo ----------
  function pintar() {
    const f = filtrados();
    const n = f.length;

    // KPIs, medidor y dona
    $('k-n').textContent = n;
    const logo = f.filter((d) => d.p2_logo_vende === 'Servicios de cerrajería').length;
    const esl = f.map((d) => d.p4_eslogan_facil);
    $('k-esl').textContent = n ? fmt1(prom(esl)) : '—';
    const int = f.map((d) => d.p6_interes_seguimiento);
    $('k-int').textContent = n ? fmt1(prom(int)) : '—';
    medidor($('g-medidor'), n ? pct(logo, n) : null, `${logo} de ${n} personas`);
    dona($('g-dona'), contar(f, 'p5_eslogan_significa', OPC.p5), n);

    // Gráficas de opción
    barras($('g-logo'), contar(f, 'p2_logo_vende', OPC.p2), n, { destacar: 'Servicios de cerrajería' });
    barras($('g-transmite'), contar(f, 'p3_logo_transmite', OPC.p3), n);
    barras($('g-nombre'), contar(f, 'p1_nombre', OPC.p1), n);

    // Escalas 1 a 5
    escala($('g-eslogan'), [{ nombre: 'Todas las respuestas', clase: '', valores: esl }], n);
    escala($('g-interes'), [
      { nombre: 'Han necesitado cerrajero', clase: 'naranja', valores: f.filter((d) => d.necesito_cerrajero === 'Sí').map((d) => d.p6_interes_seguimiento) },
      { nombre: 'No han necesitado', clase: '', valores: f.filter((d) => d.necesito_cerrajero === 'No').map((d) => d.p6_interes_seguimiento) },
    ], n);

    // Hallazgos calculados con los datos filtrados
    const h = $('hallazgos');
    if (!n) { h.innerHTML = '<li>Sin respuestas para este filtro.</li>'; }
    else {
      const nombre = contar(f, 'p1_nombre', OPC.p1).sort((a, b) => b.n - a.n);
      const ropa = contar(f, 'p1_nombre', OPC.p1).find((x) => x.op === 'Una marca de ropa');
      const si = f.filter((d) => d.necesito_cerrajero === 'Sí').map((d) => d.p6_interes_seguimiento);
      const no = f.filter((d) => d.necesito_cerrajero === 'No').map((d) => d.p6_interes_seguimiento);
      const noEnt = contar(f, 'p5_eslogan_significa', OPC.p5).find((x) => x.op === 'No lo entendí');
      const items = [
        `El logo comunica el giro: <b>${pct(logo, n)} %</b> cree que vendemos servicios de cerrajería.`,
        nombre[0].op === 'Una marca de ropa'
          ? `Alerta: la asociación más común del nombre es <b>una marca de ropa</b> (${ropa.p} %); le sigue <b>${nombre[1].op.toLowerCase()}</b> (${nombre[1].p} %).`
          : `El nombre se asocia sobre todo con <b>${nombre[0].op.toLowerCase()}</b> (${nombre[0].p} %), pero <b>${ropa.p} %</b> lo confunde con una marca de ropa.`,
        `El eslogan se recuerda bien (<b>${fmt1(prom(esl))} / 5</b>), aunque <b>${noEnt.p} %</b> no entendió su significado.`,
      ];
      if (si.length && no.length) items.push(`Quien ya necesitó un cerrajero valora más ver el estado del servicio: <b>${fmt1(prom(si))}</b> contra <b>${fmt1(prom(no))}</b> de quien no.`);
      h.innerHTML = items.map((t) => `<li>${t}</li>`).join('');
    }

    // Comentarios
    const com = f.filter((d) => d.comentario);
    $('comentarios').innerHTML = com.length
      ? com.slice(0, 6).map((d) => `<li></li>`).join('')
      : '<li>Sin comentarios para este filtro.</li>';
    $('comentarios').querySelectorAll('li').forEach((li, i) => {
      if (!com[i]) return;
      li.textContent = '“' + com[i].comentario + '”';
      const s = document.createElement('small');
      s.textContent = `Respuesta #${com[i].id} · ${com[i].edad} años`;
      li.append(s);
    });

    // Tabla
    $('n-tabla').textContent = `(${n})`;
    const tb = $('tabla');
    tb.replaceChildren(...f.map((d) => {
      const tr = document.createElement('tr');
      [d.id, d.fecha, d.edad, d.necesito_cerrajero, d.p1_nombre, d.p2_logo_vende, d.p3_logo_transmite.join(', '), d.p4_eslogan_facil, d.p5_eslogan_significa, d.p6_interes_seguimiento]
        .forEach((v) => { const td = document.createElement('td'); td.textContent = v; tr.append(td); });
      return tr;
    }));
  }

  pintar();
})();
