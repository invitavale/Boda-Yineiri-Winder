// Variables globales
let isPlaying = false;

// Animación de entrada del título "Primero nos casamos" en la portada
function revealHeroTitle() {
    document.body.classList.remove('hero-revealed');
    void document.body.offsetWidth; // reinicia la animación si se llama de nuevo
    document.body.classList.add('hero-revealed');
}

// Intro: sobre en video. El toque para abrirlo es el "detonante": en ese
// mismo gesto arranca el video y la música de fondo (así lo exigen iPhone,
// Android y todos los navegadores). Al terminar hay un destello dorado y la
// invitación entra con un zoom suave de la portada.
function setupIntroEnvelope() {
    const overlay = document.getElementById('introOverlay');
    const video = document.getElementById('introVideo');
    const skip = document.getElementById('introSkip');
    if (!overlay || !video) { enterInvitation(); return; }

    let started = false;
    let finished = false;
    document.documentElement.style.overflow = 'hidden';

    function finishIntro() {
        if (finished) return;
        finished = true;
        overlay.classList.add('is-ending');
        setTimeout(function() {
            overlay.classList.add('is-hidden');
            document.documentElement.style.overflow = '';
            try { video.pause(); } catch (e) {}
            enterInvitation();
            setTimeout(function() { overlay.remove(); }, 1200);
        }, 700);
    }

    // Respaldo: si el teléfono/navegador no reproduce el video, se muestra
    // la misma animación del sobre como imagen animada (funciona en todos).
    let usingAnim = false;
    function useAnimFallback() {
        if (usingAnim || finished) return;
        usingAnim = true;
        const anim = document.getElementById('introAnim');
        if (!anim) { finishIntro(); return; }
        try { video.pause(); } catch (e) {}
        video.style.display = 'none';
        anim.hidden = false;
        anim.src = anim.getAttribute('data-src');
        setTimeout(finishIntro, 7400);
    }

    function start() {
        if (started) return;
        started = true;
        overlay.classList.add('is-playing');
        startMusic(); // dentro del gesto del usuario
        video.muted = true; // la canción reemplaza el sonido del video
        let p;
        try { p = video.play(); } catch (e) { useAnimFallback(); return; }
        if (p && p.catch) p.catch(useAnimFallback);
        // Si en 1.2 s el video no avanzó, usar la animación
        setTimeout(function() {
            if (!finished && !usingAnim && video.currentTime < 0.1) useAnimFallback();
        }, 1200);
    }

    overlay.addEventListener('click', start);

    // Termina un poco antes del final para encadenar con el destello
    video.addEventListener('timeupdate', function() {
        if (video.duration && video.currentTime >= video.duration - 0.6) finishIntro();
    });
    video.addEventListener('ended', finishIntro);
    video.addEventListener('error', function() { if (started) useAnimFallback(); });

    if (skip) {
        skip.addEventListener('click', function(e) {
            e.stopPropagation();
            startMusic(); // por si saltan antes de que arranque
            finishIntro();
        });
    }
}

function enterInvitation() {
    document.body.classList.add('invite-enter');
    revealHeroTitle();
    const mp = document.getElementById('musicPlayer');
    if (mp) mp.style.display = 'block';
}

// Música de fondo (archivo propio)
function startMusic() {
    const music = document.getElementById('bgMusic');
    if (!music) return;
    music.volume = 0.85;
    const p = music.play();
    if (p && p.then) {
        p.then(function() { isPlaying = true; updateMusicIcon(); })
         .catch(function() { isPlaying = false; updateMusicIcon(); });
    }
}

function setupMusic() {
    const music = document.getElementById('bgMusic');
    const toggle = document.getElementById('musicToggle');
    if (!music) return;
    music.addEventListener('play', function() { isPlaying = true; updateMusicIcon(); });
    music.addEventListener('pause', function() { isPlaying = false; updateMusicIcon(); });
    if (toggle) toggle.addEventListener('click', toggleMusic);
    // Pausar al salir de la pestaña y retomar al volver
    let wasPlaying = false;
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) { wasPlaying = !music.paused; music.pause(); }
        else if (wasPlaying) { music.play().catch(function() {}); }
    });
}

// Efecto elegante al hacer scroll: el contenido de cada sección aparece
// subiendo suavemente y enfocándose.
function setupScrollReveal() {
    if (!('IntersectionObserver' in window)) return;
    const items = document.querySelectorAll('.content section > *:not(.section-divider), .content .countdown-section > *, .content .bienvenida-section > *, .content .pase, .content .footer-verso, .content .footer-content');
    const io = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function(el) {
        const idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(idx, 4) * 0.12 + 's';
        el.classList.add('reveal');
        io.observe(el);
    });
}

// Inicializar cuando el DOM esté listo
// Calendario del mes de la boda con el día marcado (semana de lunes a domingo).
// Para otra boda, basta con cambiar WEDDING_DATE.
const WEDDING_DATE = { anio: 2027, mes: 7, dia: 14 }; // mes: 0 = enero
function renderCalendar() {
    const grid = document.getElementById('calGrid');
    const titulo = document.getElementById('calMes');
    if (!grid) return;
    const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const { anio, mes, dia } = WEDDING_DATE;
    if (titulo) titulo.textContent = MESES[mes] + ' ' + anio;
    let html = ['L','M','M','J','V','S','D'].map(d => '<span class="cal-h">' + d + '</span>').join('');
    const offset = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const total = new Date(anio, mes + 1, 0).getDate();
    for (let i = 0; i < offset; i++) html += '<span></span>';
    for (let d = 1; d <= total; d++) {
        html += d === dia
            ? '<span class="cal-d on" aria-current="date"><i>' + d + '</i></span>'
            : '<span class="cal-d">' + d + '</span>';
    }
    grid.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function() {
    renderCalendar();
    initializeCountdown();
    setupIntroEnvelope();

    setupMusic();
    setupScrollReveal();
});



function toggleMusic() {
    const music = document.getElementById('bgMusic');
    if (!music) return;
    if (music.paused) { music.play().catch(function() {}); }
    else { music.pause(); }
}

function updateMusicIcon() {
    const volumeIcon = document.getElementById('volumeIcon');

    if (volumeIcon) {
        if (isPlaying) {
            volumeIcon.innerHTML = `
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#5E1121" stroke="#fff" stroke-width="1"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.08" stroke="#5E1121" stroke-width="2"></path>
                <circle cx="6.5" cy="12" r="1" fill="#C09966"/>
            `;
        } else {
            volumeIcon.innerHTML = `
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="#5E1121" stroke="#fff" stroke-width="1"></polygon>
                <line x1="19" y1="9" x2="17" y2="11" stroke="#E5D5C0" stroke-width="2"></line>
                <line x1="17" y1="9" x2="19" y2="11" stroke="#E5D5C0" stroke-width="2"></line>
                <circle cx="6.5" cy="12" r="1" fill="#E5D5C0"/>
            `;
        }
    }
}

// Countdown
function initializeCountdown() {
    const targetDate = new Date(document.body.dataset.ivFecha) /* la fecha va en <body data-iv-fecha> */.getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate - now;
        
        if (difference > 0) {
            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((difference % (1000 * 60)) / 1000);
            
            document.getElementById('days').textContent = days.toString().padStart(2, '0');
            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
        } else {
            document.getElementById('days').textContent = '00';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
        }
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// Regalos: el modal (datos bancarios / mesa de regalos) vive en regalo-modal.js
function showGifts() {
    if (window.openGiftModal) window.openGiftModal();
}

// Sistema de Toast
function showToast(title, message) {
    const toast = document.getElementById('toast');
    const toastContent = document.getElementById('toastContent');
    
    toastContent.innerHTML = `
        <h4 style="font-weight: 700; color: #fff; margin-bottom: 0.35rem; letter-spacing: 0.2px;">${title}</h4>
        <p style="color: #ddd;">${message}</p>
    `;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Nota: el efecto de portada ahora se logra 100% con CSS (hero fijo detrás
// del contenido, ver .hero-section y .content en CCSB.css), igual que en
// boda100L. Ya no hace falta mover nada por JS en el scroll.

// Forzar limpieza de caches en clientes antiguos
(function() {
  function clearCaches() {
    if ('caches' in window) {
      caches.keys().then(keys => keys.forEach(k => caches.delete(k))).catch(() => {});
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(reg => reg.unregister());
      }).catch(() => {});
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', clearCaches);
  } else {
    clearCaches();
  }
})();

// Sección del invitado: número de lugares, y letra más pequeña en los nombres muy largos
document.addEventListener('invitavale:listo', e => {
    const pase = document.querySelector('.pase');
    if (!pase || !e.detail) return;
    // Con la sección del nombre, los dos colores se siguen intercalando:
    // nombre en crema, confirmación en verde y pie en crema
    const caja = document.querySelector('.invitado-section');
    const sec = document.createElement('section');
    sec.className = caja.className;
    sec.append(...caja.childNodes);
    caja.replaceWith(sec);
    document.querySelector('.content').classList.add('con-invitado');
    const divisor = (sel, de, a) => { const d = document.querySelector(sel).previousElementSibling; d.classList.remove(de); d.classList.add(a); };
    divisor('.rsvp-section', 'a-claro', 'a-oscuro');
    divisor('.footer', 'a-pie', 'a-claro');
    pase.classList.toggle('nombre-largo', e.detail.nombre.length > 24);
    document.getElementById('paseNum').textContent = e.detail.lugares;
    document.getElementById('paseValida').textContent = 'Invitación válida para ' + (e.detail.lugares === 1 ? 'una persona' : e.detail.lugares + ' personas') + '.';
});
