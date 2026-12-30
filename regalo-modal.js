/* Ventana de regalos: datos bancarios y sobres */
(function () {
    const REGALO = {
        titulares: [{
            nombre: 'Winder Reyes',
            datos: [['Banco', 'TD Bank'], ['Tipo de cuenta', 'Corriente'], ['No. de cuenta', '4376898355', 1]]
        }, {
            nombre: 'Yineiri Ortega',
            datos: [['Banco', 'Banco Popular'], ['Tipo de cuenta', 'Corriente'], ['No. de cuenta', '851639351', 1], ['Cédula', '402-3007855-8', 1]]
        }]
    };

    function holder(h) {
        return '<div class="rg-holder"><div class="rg-holder-name">' + h.nombre + '</div>' +
            h.datos.map(function (d) { return row(d[0], d[1], d[2]); }).join('') + '</div>';
    }

    const ICON_COPY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    const ICON_CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

    function row(label, value, copia) {
        return '<div class="rg-row"><div class="rg-row-text"><span class="rg-label">' + label +
            '</span><span class="rg-value">' + value + '</span></div>' +
            (!copia ? '' : '<button type="button" class="rg-copy" data-copy="' + value + '" aria-label="Copiar ' + label + '">' + ICON_COPY + '</button>') + '</div>';
    }

    function build() {
        if (document.getElementById('rgOverlay')) return;
        const html =
            '<div id="rgOverlay" class="rg-overlay" role="dialog" aria-modal="true" aria-label="Regalos">' +
              '<div class="rg-sheet">' +
                '<button type="button" class="rg-close" data-rg="close" aria-label="Cerrar">&times;</button>' +
                '<div class="rg-bank">' +
                  '<div class="rg-title">Regalos</div>' +
                  '<p class="rg-note">Datos para transferencia</p>' +
                  REGALO.titulares.map(holder).join('') +
                  '<div class="rg-sobres"><strong>Lluvia de sobres</strong>Si prefieres hacerlo en efectivo, en la recepción encontrarás sobres dispuestos con mucho cariño para ti.</div>' +
                  '<p class="rg-note">¡Gracias por tu cariño!</p>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div id="rgToast" class="rg-toast">Copiado ✓</div>';
        document.body.insertAdjacentHTML('beforeend', html);

        const overlay = document.getElementById('rgOverlay');
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) return closeGiftModal();
            const btn = e.target.closest('[data-rg],[data-copy]');
            if (!btn) return;
            if (btn.dataset.copy !== undefined) return copyValue(btn);
            const a = btn.dataset.rg;
            if (a === 'close') closeGiftModal();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeGiftModal();
        });
    }

    function copyValue(btn) {
        const text = btn.dataset.copy;
        const done = function () {
            btn.classList.add('copied');
            btn.innerHTML = ICON_CHECK;
            const t = document.getElementById('rgToast');
            t.classList.add('show');
            setTimeout(function () {
                btn.classList.remove('copied');
                btn.innerHTML = ICON_COPY;
                t.classList.remove('show');
            }, 1600);
        };
        const fallback = function () {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            ta.setSelectionRange(0, text.length);
            try { document.execCommand('copy'); } catch (_) {}
            document.body.removeChild(ta);
            done();
        };
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done, fallback);
        } else {
            fallback();
        }
    }

    function openGiftModal() {
        build();
        document.getElementById('rgOverlay').classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeGiftModal() {
        const o = document.getElementById('rgOverlay');
        if (!o) return;
        o.classList.remove('open');
        document.body.style.overflow = '';
    }

    window.openGiftModal = openGiftModal;
    window.closeGiftModal = closeGiftModal;
    window.showGifts = openGiftModal; // compatibilidad con onclick="showGifts()"

    /* ----- Código de vestimenta ----- */
    function openDressCodeModal() {
        let o = document.getElementById('rgDressOverlay');
        if (!o) {
            document.body.insertAdjacentHTML('beforeend',
                '<div id="rgDressOverlay" class="rg-overlay" role="dialog" aria-modal="true" aria-label="Código de vestimenta"><div class="rg-sheet rg-vest">' +
                '<button type="button" class="rg-close" aria-label="Cerrar">&times;</button>' +
                '<div class="rg-title">Código de Vestimenta</div><p class="vest-formal">Formal</p>' +
                '<p class="rv-grupo">Mujeres</p><img src="vestimenta-mujeres.webp" alt="Cinco mujeres con vestidos formales en azul, rosa, verde, morado y verde floreado">' +
                '<p class="rv-grupo">Hombres</p><img src="vestimenta-hombres.webp" alt="Cinco hombres con trajes en azul, beige, verde, marrón y gris">' +
                '<div class="rv-no"><p>Te pedimos no asistir de blanco ni de rojo.</p><div class="no-colores"><span><i class="bl"></i>Blanco</span><span><i class="ro"></i>Rojo</span></div></div>' +
                '</div></div>');
            o = document.getElementById('rgDressOverlay');
            o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('.rg-close')) closeDressCodeModal(); });
            document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDressCodeModal(); });
            void o.offsetWidth;
        }
        o.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
    function closeDressCodeModal() {
        document.getElementById('rgDressOverlay').classList.remove('open');
        document.body.style.overflow = '';
    }
    window.showDressCode = openDressCodeModal;
})();
