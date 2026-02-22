$(document).ready(function() {
    var envelope = $("#envelope");
    var btn_open = $("#open");
    var btn_reset = $("#reset");
    var cartaOverlay = $("#cartaOverlay");
    var btnCerrar = $("#btnCerrarCarta");
    
    // ========== AUDIO ==========
    var audio = document.getElementById("cancionFondoVisible");
    var playPauseBtn = $("#playPauseBtn");
    var progressBar = $(".progress-bar");
    var progressContainer = $(".progress-container");
    var timeDisplay = $(".time-display");
    var volumeBtn = $("#volumeBtn");
    var volumeSlider = $(".volume-slider input");
    var btnMusica = $("#btnMusica");
    
    // NUEVOS BOTONES
    var rewindBtn = $("#rewindBtn");
    var forwardBtn = $("#forwardBtn");
    
    // Configurar volumen inicial
    audio.volume = 1.0;
    
    // ========== FUNCIÓN PARA ABRIR CARTA ==========
    function abrirSobreYMostrarCarta() {
        envelope.addClass("open").removeClass("close");
        
        setTimeout(function() {
            cartaOverlay.css('display', 'flex').hide().fadeIn(300);
            
            // Intentar reproducir (puede fallar por autoplay)
            var playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.then(function() {
                    playPauseBtn.text("⏸️");
                    btnMusica.text("⏸️ Pausar música").addClass("reproduciendo");
                }).catch(function() {
                    console.log("Autoplay bloqueado - esperando clic del usuario");
                    // No hacer nada, el usuario debe hacer clic en reproducir
                });
            }
        }, 800);
    }

    envelope.click(abrirSobreYMostrarCarta);
    btn_open.click(abrirSobreYMostrarCarta);

    btn_reset.click(function() {
        envelope.addClass("close").removeClass("open");
    });

    btnCerrar.click(function() {
        cartaOverlay.fadeOut(300);
        envelope.addClass("close").removeClass("open");
        // audio.pause();
        // playPauseBtn.text("▶️");
        btnMusica.text("🎵 Reproducir música").removeClass("reproduciendo");
    });

    cartaOverlay.click(function(event) {
        if ($(event.target).hasClass('carta-overlay')) {
            cartaOverlay.fadeOut(300);
            envelope.addClass("close").removeClass("open");
            audio.pause();
            playPauseBtn.text("▶️");
            btnMusica.text("🎵 Reproducir música").removeClass("reproduciendo");
        }
    });
    
    // ========== CONTROL DE MÚSICA (Botón dentro de la carta) ==========
    btnMusica.click(function(e) {
        e.stopPropagation();
        
        if (audio.paused) {
            audio.play().then(function() {
                btnMusica.text("⏸️ Pausar música").addClass("reproduciendo");
                playPauseBtn.text("⏸️");
            }).catch(function(error) {
                console.log("Error:", error);
                alert("No se pudo reproducir. ¿El archivo 'free_bird.mp3' existe?");
            });
        } else {
            audio.pause();
            btnMusica.text("🎵 Reproducir música").removeClass("reproduciendo");
            playPauseBtn.text("▶️");
        }
    });
    
    // ========== CONTROL DE MÚSICA (Reproductor abajo) ==========
    playPauseBtn.click(function() {
        if (audio.paused) {
            audio.play();
            playPauseBtn.text("⏸️");
            btnMusica.text("⏸️ Pausar música").addClass("reproduciendo");
        } else {
            audio.pause();
            playPauseBtn.text("▶️");
            btnMusica.text("🎵 Reproducir música").removeClass("reproduciendo");
        }
    });
    
    // ========== NUEVO: RETROCEDER 10 SEGUNDOS ==========
    rewindBtn.click(function() {
        audio.currentTime = Math.max(0, audio.currentTime - 10);
        console.log("Retroceder 10s -> ahora en:", audio.currentTime);
        
        // Feedback visual (opcional)
        $(this).css('transform', 'scale(0.95)');
        setTimeout(() => $(this).css('transform', 'scale(1)'), 100);
    });
    
    // ========== NUEVO: ADELANTAR 10 SEGUNDOS ==========
    forwardBtn.click(function() {
        audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
        console.log("Adelantar 10s -> ahora en:", audio.currentTime);
        
        // Feedback visual (opcional)
        $(this).css('transform', 'scale(0.95)');
        setTimeout(() => $(this).css('transform', 'scale(1)'), 100);
    });
    
    // ========== BARRA DE PROGRESO ==========
    audio.ontimeupdate = function() {
        if (!isNaN(audio.duration)) {
            var percent = (audio.currentTime / audio.duration) * 100;
            progressBar.css("width", percent + "%");
            
            var currentMin = Math.floor(audio.currentTime / 60);
            var currentSec = Math.floor(audio.currentTime % 60);
            var durationMin = Math.floor(audio.duration / 60);
            var durationSec = Math.floor(audio.duration % 60);
            
            if (!isNaN(audio.duration)) {
                timeDisplay.text(
                    currentMin + ":" + (currentSec < 10 ? "0" + currentSec : currentSec) + " / " +
                    durationMin + ":" + (durationSec < 10 ? "0" + durationSec : durationSec)
                );
            }
        }
    };
    
    // Click en barra de progreso
    progressContainer.click(function(e) {
        var width = $(this).width();
        var clickX = e.offsetX;
        var duration = audio.duration;
        audio.currentTime = (clickX / width) * duration;
    });
    
    audio.onended = function() {
        playPauseBtn.text("▶️");
        btnMusica.text("🎵 Reproducir música").removeClass("reproduciendo");
        progressBar.css("width", "0%");
    };
    
    // ========== SLIDER DE VOLUMEN ==========
    volumeSlider.on('input', function() {
        var volumen = $(this).val();
        audio.volume = volumen;
        
        // Cambiar icono según volumen
        if (volumen == 0) {
            volumeBtn.text("🔇");
        } else if (volumen < 0.5) {
            volumeBtn.text("🔉");
        } else {
            volumeBtn.text("🔊");
        }
    });
    
    // Mostrar/ocultar slider al hacer clic en botón de volumen
    volumeBtn.click(function(e) {
        e.stopPropagation();
        $(".volume-slider").toggleClass("show");
    });
    
    // Cerrar slider al hacer clic fuera
    $(document).click(function(e) {
        if (!$(e.target).closest('.volume-btn-container').length) {
            $(".volume-slider").removeClass("show");
        }
    });
    
    // Inicializar icono de volumen
    volumeBtn.text("🔊");
});