// ===== WEBSITE CONFESS - SCRIPT UTAMA DENGAN UNMUTE AUTO =====

// Global variables
let userInteracted = false;
let audioEnabled = false;

// Main initialization
document.addEventListener('DOMContentLoaded', function() {
    console.log('Website Untuk Mutiara dimuat.');
    
    // Check user permissions
    checkUserPermissions();
    
    // Initialize all features
    initSmoothScroll();
    initPageLoadEffects();
    initVideoAutoplay();
    initProgressIndicator();
    initKeyboardNavigation();
    initUserInteractionTracker();
    initAudioController();
    
    // Try to play videos after a short delay
    setTimeout(attemptPlayAllVideos, 800);
});

// ===== CHECK USER PERMISSIONS =====
function checkUserPermissions() {
    if (localStorage.getItem('autoplay_permission') === 'granted') {
        userInteracted = true;
    }
    
    if (localStorage.getItem('audio_permission') === 'granted') {
        audioEnabled = true;
    }
    
    // Check URL parameter for unmute
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('unmute') === 'true') {
        audioEnabled = true;
        localStorage.setItem('audio_permission', 'granted');
    }
}

// ===== 1. USER INTERACTION TRACKER =====
function initUserInteractionTracker() {
    const interactionEvents = ['click', 'touchstart', 'scroll', 'keydown', 'mousedown'];
    
    interactionEvents.forEach(eventType => {
        document.addEventListener(eventType, function() {
            if (!userInteracted) {
                userInteracted = true;
                localStorage.setItem('autoplay_permission', 'granted');
                console.log('User interacted, autoplay enabled');
                
                // Enable audio after first interaction
                if (!audioEnabled) {
                    audioEnabled = true;
                    localStorage.setItem('audio_permission', 'granted');
                    enableVideoAudio();
                }
                
                setTimeout(attemptPlayAllVideos, 300);
            }
        }, { once: true });
    });
}

// ===== 2. AUDIO CONTROLLER =====
function initAudioController() {
    // Create audio control panel if on video page
    if (document.querySelector('video')) {
        createAudioControlPanel();
    }
    
    // Enable audio if permission granted
    if (audioEnabled) {
        setTimeout(enableVideoAudio, 500);
    }
}

function createAudioControlPanel() {
    const audioControl = document.createElement('div');
    audioControl.className = 'global-audio-control';
    audioControl.innerHTML = `
        <div class="audio-control-panel">
            <button id="toggleAudioBtn" class="audio-btn">
                <span class="audio-icon">🔇</span>
                <span class="audio-text">Suara: MATI</span>
            </button>
            <div class="audio-info"</div>
        </div>
    `;
    
    document.body.appendChild(audioControl);
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .global-audio-control {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 1000;
        }
        .audio-control-panel {
            background: rgba(138, 127, 141, 0.95);
            color: white;
            padding: 12px 18px;
            border-radius: 25px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            max-width: 200px;
            transition: all 0.3s ease;
        }
        .audio-btn {
            background: white;
            color: #8a7f8d;
            border: none;
            padding: 8px 16px;
            border-radius: 20px;
            font-family: 'Inter', sans-serif;
            font-weight: 500;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s ease;
        }
        .audio-btn:hover {
            transform: scale(1.05);
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .audio-info {
            font-size: 0.8rem;
            opacity: 0.9;
            text-align: center;
        }
        .audio-icon {
            font-size: 1.2rem;
        }
    `;
    document.head.appendChild(style);
    
    // Button click handler
    document.getElementById('toggleAudioBtn').addEventListener('click', function() {
        if (audioEnabled) {
            disableVideoAudio();
            this.innerHTML = '<span class="audio-icon"></span><span class="audio-text">Audio: Muted</span>';
            audioEnabled = false;
            localStorage.removeItem('audio_permission');
        } else {
            enableVideoAudio();
            this.innerHTML = '<span class="audio-icon"></span><span class="audio-text">Audio: Unmuted</span>';
            audioEnabled = true;
            localStorage.setItem('audio_permission', 'granted');
        }
    });
    
    // Update button state
    setTimeout(() => {
        const btn = document.getElementById('toggleAudioBtn');
        if (audioEnabled) {
            btn.innerHTML = '<span class="audio-icon"></span><span class="audio-text">Audio: Unmuted</span>';
        }
    }, 300);
}

function enableVideoAudio() {
    const videos = document.querySelectorAll('video');
    let unmutedCount = 0;
    
    videos.forEach(video => {
        if (video.muted) {
            video.muted = false;
            unmutedCount++;
            
            // Try to play with audio
            const playPromise = video.play();
            if (playPromise !== undefined) {
                playPromise.catch(e => {
                    console.log('Cannot play with audio:', e.name);
                });
            }
        }
    });
    
    console.log(`Unmuted ${unmutedCount} videos`);
    
    // Show notification
    showAudioNotification('Audio video dihidupkan');
}

function disableVideoAudio() {
    document.querySelectorAll('video').forEach(video => {
        video.muted = true;
    });
    
    showAudioNotification('Suara video dimatikan');
}

function showAudioNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'audio-notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--color-accent);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 1001;
        animation: slideIn 0.3s ease;
        font-family: 'Inter', sans-serif;
        box-shadow: var(--shadow-medium);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
    
    // Add animation styles
    if (!document.querySelector('#audio-notification-styles')) {
        const style = document.createElement('style');
        style.id = 'audio-notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== 3. VIDEO AUTOPLAY SYSTEM =====
function initVideoAutoplay() {
    const videos = document.querySelectorAll('video[autoplay]');
    
    videos.forEach(video => {
        // Set initial muted state based on audio permission
        video.muted = !audioEnabled;
        
        // Configure video
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        
        let hasTriedAutoplay = false;
        
        const tryPlayVideo = () => {
            if (hasTriedAutoplay) return;
            
            const playPromise = video.play();
            
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    console.log(`Video ${video.id} berhasil autoplay`);
                    video.controls = true;
                    hasTriedAutoplay = true;
                    
                    // Update volume if audio enabled
                    if (audioEnabled && video.muted) {
                        video.muted = false;
                    }
                }).catch(error => {
                    console.log(`Autoplay diblokir untuk ${video.id}:`, error.name);
                    hasTriedAutoplay = true;
                    
                    if (!document.querySelector(`#overlay-${video.id}`)) {
                        showVideoPlayOverlay(video);
                    }
                });
            }
        };
        
        // Intersection Observer
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && userInteracted) {
                    setTimeout(tryPlayVideo, 300);
                } else if (!entry.isIntersecting && !video.paused) {
                    video.pause();
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(video);
        
        // Try autoplay on page load
        if (userInteracted) {
            setTimeout(tryPlayVideo, 500);
        }
        
        // Save playback position
        video.addEventListener('pause', function() {
            localStorage.setItem(`video_time_${video.id}`, video.currentTime);
        });
        
        // Restore playback position
        video.addEventListener('loadedmetadata', function() {
            const savedTime = localStorage.getItem(`video_time_${video.id}`);
            if (savedTime) {
                video.currentTime = parseFloat(savedTime);
            }
        });
        
        // Update muted state when audio permission changes
        video.addEventListener('volumechange', function() {
            if (audioEnabled && video.muted) {
                video.muted = false;
            }
        });
    });
    
    // Page visibility
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            videos.forEach(video => {
                if (!video.paused) video.pause();
            });
        }
    });
}

function showVideoPlayOverlay(video) {
    const overlay = document.createElement('div');
    overlay.id = `overlay-${video.id}`;
    overlay.innerHTML = `
        <div class="video-play-overlay">
            <button class="play-overlay-btn">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="white">
                    <path d="M8 5v14l11-7z"/>
                </svg>
                <span>Play</span>
            </button>
        </div>
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        .video-play-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10;
            border-radius: 12px;
        }
        .play-overlay-btn {
            background: var(--color-accent);
            border: none;
            padding: 1rem 2rem;
            border-radius: 50px;
            color: white;
            font-family: 'Inter', sans-serif;
            font-size: 1rem;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 1rem;
            transition: all 0.3s ease;
        }
        .play-overlay-btn:hover {
            background: var(--color-button-hover);
            transform: scale(1.05);
        }
    `;
    
    document.head.appendChild(style);
    video.parentElement.style.position = 'relative';
    video.parentElement.appendChild(overlay);
    
    overlay.querySelector('.play-overlay-btn').addEventListener('click', function() {
        video.play().then(() => {
            overlay.remove();
            video.controls = true;
            
            // Unmute if audio enabled
            if (audioEnabled && video.muted) {
                video.muted = false;
            }
        }).catch(e => {
            console.log('Still cannot play:', e);
        });
    });
    
    setTimeout(() => {
        if (overlay.parentElement) overlay.remove();
    }, 10000);
}

function attemptPlayAllVideos() {
    if (!userInteracted) return;
    
    const videos = document.querySelectorAll('video[autoplay]');
    
    videos.forEach(video => {
        if (video.paused) {
            // Ensure correct muted state
            video.muted = !audioEnabled;
            
            video.play().catch(e => {
                console.log(`Video ${video.id} still blocked:`, e.name);
            });
        }
    });
}

// ===== 4. SMOOTH SCROLL =====
function initSmoothScroll() {
    const internalLinks = document.querySelectorAll('a[href^="#"]');
    
    internalLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== 5. PAGE LOAD EFFECTS =====
function initPageLoadEffects() {
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
    
    const mainContent = document.querySelector('main');
    if (mainContent) {
        mainContent.style.opacity = '0';
        mainContent.style.transform = 'translateY(20px)';
        mainContent.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        
        setTimeout(() => {
            mainContent.style.opacity = '1';
            mainContent.style.transform = 'translateY(0)';
        }, 300);
    }
}

// ===== 6. PROGRESS INDICATOR =====
function initProgressIndicator() {
    const timelineDots = document.querySelectorAll('.timeline-dot');
    const currentPage = getCurrentPageNumber();
    
    if (timelineDots.length > 0 && currentPage) {
        timelineDots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentPage - 1);
        });
    }
    
    window.addEventListener('scroll', updateReadingProgress);
}

function getCurrentPageNumber() {
    const path = window.location.pathname;
    const page = path.split('/').pop();
    
    const pageMap = {
        'index.html': 0,
        'video1.html': 1,
        'video2.html': 2,
        'video3.html': 3,
        'video4.html': 4,
        'closing.html': 5
    };
    
    return pageMap[page] !== undefined ? pageMap[page] : null;
}

function updateReadingProgress() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercentage = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    // Optional: bisa ditambahkan progress bar
}

// ===== 7. KEYBOARD NAVIGATION =====
function initKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') {
            navigateToPrevious();
        } else if (e.key === 'ArrowRight') {
            navigateToNext();
        } else if (e.key === 'Escape') {
            if (!window.location.pathname.includes('index.html')) {
                window.location.href = 'index.html';
            }
        }
    });
}

function navigateToPrevious() {
    const currentPage = getCurrentPageNumber();
    if (currentPage !== null && currentPage > 0) {
        const pages = ['index.html', 'video1.html', 'video2.html', 'video3.html', 'video4.html', 'closing.html'];
        window.location.href = pages[currentPage - 1];
    }
}

function navigateToNext() {
    const currentPage = getCurrentPageNumber();
    if (currentPage !== null && currentPage < 5) {
        const pages = ['index.html', 'video1.html', 'video2.html', 'video3.html', 'video4.html', 'closing.html'];
        window.location.href = pages[currentPage + 1];
    }
}

// ===== 8. VISITOR COUNTER =====
function incrementVisitCounter() {
    if (typeof Storage !== 'undefined') {
        let visits = localStorage.getItem('mutia_website_visits');
        visits = visits ? parseInt(visits) + 1 : 1;
        localStorage.setItem('mutia_website_visits', visits);
        console.log(`Website telah dibuka ${visits} kali`);
        return visits;
    }
    return 0;
}

// ===== 9. FALLBACK FOR VIDEO ERRORS =====
function checkVideoAvailability() {
    const videos = document.querySelectorAll('video source');
    
    videos.forEach(source => {
        const video = source.parentElement;
        
        video.addEventListener('error', function() {
            console.warn(`Video tidak dapat dimuat: ${source.src}`);
            
            const fallbackDiv = document.createElement('div');
            fallbackDiv.className = 'video-fallback';
            fallbackDiv.innerHTML = `
                <div style="background: #f5f2ee; padding: 2rem; border-radius: 12px; text-align: center;">
                    <p style="font-size: 1.2rem; margin-bottom: 1rem;">🎥 Video tidak dapat dimuat</p>
                    <p>Video ekspresi wajah tidak tersedia. Lanjutkan membaca narasi di bawah.</p>
                </div>
            `;
            
            video.parentNode.insertBefore(fallbackDiv, video);
            video.style.display = 'none';
        });
    });
}

// ===== 10. UTILITY FUNCTIONS =====
function highlightText(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.add('heartbeat');
        setTimeout(() => element.classList.remove('heartbeat'), 3000);
    }
}

function toggleExpandText(button) {
    const expandedText = button.nextElementSibling;
    const isExpanded = expandedText.style.display === 'block';
    expandedText.style.display = isExpanded ? 'none' : 'block';
    button.textContent = isExpanded ? 'Baca lebih lanjut...' : 'Sembunyikan';
}

// ===== 11. INITIALIZE ON PAGE LOAD =====
window.onload = function() {
    document.body.classList.add('page-loaded');
    incrementVisitCounter();
    
    const lastAccess = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    if (typeof Storage !== 'undefined') {
        localStorage.setItem('mutia_last_access', lastAccess);
    }
    
    setTimeout(checkVideoAvailability, 3000);
};

// Global function for index.html overlay
if (typeof startExperience === 'undefined') {
    window.startExperience = function() {
        localStorage.setItem('autoplay_permission', 'granted');
        localStorage.setItem('audio_permission', 'granted');
        userInteracted = true;
        audioEnabled = true;
        
        document.getElementById('clickOverlay').style.display = 'none';
        
        const clickEvent = new MouseEvent('click', {
            view: window,
            bubbles: true,
            cancelable: true
        });
        document.dispatchEvent(clickEvent);
        
        setTimeout(() => {
            if (window.location.pathname.includes('index.html')) {
                window.location.href = 'video1.html?unmute=true';
            } else {
                enableVideoAudio();
            }
        }, 500);
    };
}

// Add to window object for HTML access
window.enableVideoAudio = enableVideoAudio;
window.disableVideoAudio = disableVideoAudio;