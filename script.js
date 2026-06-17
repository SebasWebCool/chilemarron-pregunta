/*
  Sube estos archivos a Vercel o Netlify arrastrando la carpeta que los contiene.
  Lógica SPA Cinnamoroll — botón No teletransporte, celebración y confeti.
 */

(function () {
  'use strict';

  /* ─── Referencias DOM ─── */
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const btnNoPlaceholder = document.getElementById('btn-no-placeholder');
  const mainCard = document.getElementById('main-card');
  const celebration = document.getElementById('celebration');
  const particlesContainer = document.getElementById('particles');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const celebrationAudio = document.getElementById('celebration-audio');
  const youtubePlayer = document.getElementById('youtube-player');
  const bgGif = document.getElementById('bg-gif');

  /* ID del video oficial "Animals" — Maroon 5 en YouTube */
  const YOUTUBE_ANIMALS_ID = 'qpg__9I7TQg';

  /* GIF de celebración (Cinnamoroll feliz — distinto al fondo inicial) */
  const CELEBRATION_BG_GIF = 'https://media.giphy.com/media/0ewXlZDMxpUtr6AOTg/giphy.gif';

  /* Duración de la lluvia de confeti en milisegundos */
  const CONFETTI_DURATION_MS = 10000;

  /* ─── Partículas flotantes (corazones ❤️ y brillos ✨) ─── */
  const PARTICLE_SYMBOLS = ['❤️', '✨', '💕', '⭐', '💖'];
  const PARTICLE_COUNT = 18;

  /**
   * Genera partículas CSS puras que suben lentamente por la pantalla.
   */
  function initParticles() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const particle = document.createElement('span');
      particle.className = 'particle';
      particle.textContent = PARTICLE_SYMBOLS[i % PARTICLE_SYMBOLS.length];
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.setProperty('--drift', `${(Math.random() - 0.5) * 80}px`);
      particle.style.animationDuration = `${12 + Math.random() * 14}s`;
      particle.style.animationDelay = `${Math.random() * 12}s`;
      particle.style.fontSize = `${0.8 + Math.random() * 0.8}rem`;
      particlesContainer.appendChild(particle);
    }
  }

  /**
   * Posiciona el botón "No" sobre el placeholder dentro de la tarjeta.
   * Se recalcula al redimensionar la ventana.
   */
  function positionNoButtonInitial() {
    const rect = btnNoPlaceholder.getBoundingClientRect();
    btnNo.style.left = `${rect.left + rect.width / 2 - btnNo.offsetWidth / 2}px`;
    btnNo.style.top = `${rect.top + rect.height / 2 - btnNo.offsetHeight / 2}px`;
  }

  /**
   * Teletransporta el botón "No" a una posición aleatoria dentro del viewport.
   * Sin transición CSS — cambio brusco e instantáneo.
   */
  function teleportNoButton() {
    const btnWidth = btnNo.offsetWidth;
    const btnHeight = btnNo.offsetHeight;
    const maxX = window.innerWidth - btnWidth - 8;
    const maxY = window.innerHeight - btnHeight - 8;
    const minX = 8;
    const minY = 8;

    const randomX = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
    const randomY = Math.floor(Math.random() * (maxY - minY + 1)) + minY;

    btnNo.style.left = `${randomX}px`;
    btnNo.style.top = `${randomY}px`;
  }

  /**
   * Reproduce "Animals" de Maroon 5.
   * El clic en "Sí" actúa como gesto del usuario para evitar bloqueo de autoplay.
   * Prioridad: YouTube embed → fallback audio tag.
   */
  // En script.js - Reemplaza la función:
function playCelebrationMusic() {
  // Usar archivo MP3 alojado en un CDN gratuito
  const audioUrl = 'https://www.image2url.com/r2/default/audio/1781712248704-dd0488a0-64a9-4759-a921-56952c074502.mp3';
  
  // O si tienes el archivo local:
  // const audioUrl = './animals-maroon5.mp3';
  
  if (celebrationAudio) {
    celebrationAudio.src = audioUrl;
    celebrationAudio.volume = 0.7;
    const playPromise = celebrationAudio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function() {
        // Si falla, usar YouTube como fallback
        fallbackToYouTube();
      });
    }
  }
}

function fallbackToYouTube() {
  const videoId = 'qpg__9I7TQg';
  const youtubeSrc =
    `https://www.youtube.com/embed/${videoId}` +
    `?autoplay=1&loop=1&playlist=${videoId}` +
    '&controls=0&modestbranding=1&rel=0&playsinline=1';
  youtubePlayer.src = youtubeSrc;
}

  /* ─── Sistema de confeti / lluvia de corazones con Canvas ─── */
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiItems = [];
  let confettiAnimFrame = null;
  let confettiEndTime = 0;

  /**
   * Ajusta el canvas al tamaño del viewport.
   */
  function resizeConfettiCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  /**
   * Crea un elemento de confeti (corazón, estrella o rectángulo de color).
   */
  function createConfettiPiece() {
    const colors = ['#FFB7C5', '#A8D8EA', '#B5EAD7', '#FFD700', '#FFFFFF', '#FF69B4'];
    const types = ['heart', 'rect', 'star'];

    return {
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * confettiCanvas.height * 0.3,
      size: 6 + Math.random() * 10,
      color: colors[Math.floor(Math.random() * colors.length)],
      type: types[Math.floor(Math.random() * types.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 8,
      speedY: 2 + Math.random() * 4,
      speedX: (Math.random() - 0.5) * 3,
      opacity: 0.7 + Math.random() * 0.3,
    };
  }

  /**
   * Dibuja un corazón en el canvas.
   */
  function drawHeart(ctx, x, y, size, color, rotation, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size / 2;
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(0, 0, -s, 0, -s, s * 0.3);
    ctx.bezierCurveTo(-s, s * 0.8, 0, s * 1.2, 0, s * 1.5);
    ctx.bezierCurveTo(0, s * 1.2, s, s * 0.8, s, s * 0.3);
    ctx.bezierCurveTo(s, 0, 0, 0, 0, s * 0.3);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Dibuja una estrella de 5 puntas.
   */
  function drawStar(ctx, x, y, size, color, rotation, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(angle) * size;
      const py = Math.sin(angle) * size;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /**
   * Bucle de animación del confeti.
   */
  function animateConfetti(timestamp) {
    if (timestamp >= confettiEndTime) {
      stopConfetti();
      return;
    }

    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    /* Generar nuevas piezas continuamente durante los 10 segundos */
    if (Math.random() > 0.3) {
      for (let i = 0; i < 3; i++) {
        confettiItems.push(createConfettiPiece());
      }
    }

    confettiItems = confettiItems.filter(function (piece) {
      piece.y += piece.speedY;
      piece.x += piece.speedX;
      piece.rotation += piece.rotationSpeed;
      piece.speedY += 0.05; /* gravedad suave */

      if (piece.type === 'heart') {
        drawHeart(confettiCtx, piece.x, piece.y, piece.size, piece.color, piece.rotation, piece.opacity);
      } else if (piece.type === 'star') {
        drawStar(confettiCtx, piece.x, piece.y, piece.size * 0.6, piece.color, piece.rotation, piece.opacity);
      } else {
        confettiCtx.save();
        confettiCtx.translate(piece.x, piece.y);
        confettiCtx.rotate((piece.rotation * Math.PI) / 180);
        confettiCtx.globalAlpha = piece.opacity;
        confettiCtx.fillStyle = piece.color;
        confettiCtx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
        confettiCtx.restore();
      }

      return piece.y < confettiCanvas.height + 30;
    });

    confettiAnimFrame = requestAnimationFrame(animateConfetti);
  }

  /**
   * Inicia la lluvia de corazones y confeti durante 10 segundos.
   */
  function startConfetti() {
    resizeConfettiCanvas();
    confettiCanvas.classList.add('active');
    confettiItems = [];

    /* Ráfaga inicial abundante */
    for (let i = 0; i < 80; i++) {
      confettiItems.push(createConfettiPiece());
    }

    confettiEndTime = performance.now() + CONFETTI_DURATION_MS;
    confettiAnimFrame = requestAnimationFrame(animateConfetti);
  }

  /**
   * Detiene y limpia el confeti.
   */
  function stopConfetti() {
    if (confettiAnimFrame) {
      cancelAnimationFrame(confettiAnimFrame);
      confettiAnimFrame = null;
    }
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiItems = [];
    confettiCanvas.classList.remove('active');
  }

  /**
   * Maneja el clic en "Sí": oculta tarjeta, muestra celebración, música y confeti.
   */
  function handleYesClick() {
    /* Ocultar tarjeta principal y botón No */
    mainCard.classList.add('hidden');
    btnNo.style.display = 'none';

    /* Cambiar fondo al GIF de celebración */
    if (bgGif) {
      bgGif.src = CELEBRATION_BG_GIF;
    }

    /* Mostrar pantalla de celebración */
    celebration.hidden = false;

    /* Reproducir música (gesto del usuario desbloquea autoplay en móvil) */
    playCelebrationMusic();

    /* Lluvia de corazones y confeti por 10 segundos */
    startConfetti();
  }

  /**
   * Maneja intentos de clic en "No": teletransporte instantáneo.
   */
  function handleNoInteraction(event) {
    event.preventDefault();
    event.stopPropagation();
    teleportNoButton();
  }

  /* ─── Inicialización ─── */
  function init() {
    initParticles();
    positionNoButtonInitial();

    /* Eventos del botón Sí */
    btnYes.addEventListener('click', handleYesClick);

    /* Eventos del botón No — click (funciona también en móvil tras tap) */
    btnNo.addEventListener('click', handleNoInteraction);

    /* También escapar al acercar el cursor (opcional, refuerza la diversión) */
    btnNo.addEventListener('mouseenter', function () {
      /* Solo teletransportar en mouseenter si no es el primer posicionamiento */
      if (btnNo.dataset.ready === 'true') {
        teleportNoButton();
      }
    });

    /* Marcar listo tras posicionamiento inicial */
    requestAnimationFrame(function () {
      btnNo.dataset.ready = 'true';
    });

    /* Recalcular posición inicial al redimensionar (solo si aún no se ha aceptado) */
    window.addEventListener('resize', function () {
      if (!mainCard.classList.contains('hidden')) {
        positionNoButtonInitial();
      }
      resizeConfettiCanvas();
    });
  }

  /* Esperar a que el DOM esté listo */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
