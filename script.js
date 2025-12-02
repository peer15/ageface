// ============================================
// AI AGE SCANNER PRO v2.0
// Full-Featured Age Detection Application
// ============================================

const video = document.getElementById('video');
const overlay = document.getElementById('overlay');
const loading = document.getElementById('loading');
const loadingText = document.getElementById('loading-text');
const btnCamera = document.getElementById('btn-camera');
const btnAi = document.getElementById('btn-ai');
const btnSnap = document.getElementById('btn-snap');
const btnReset = document.getElementById('btn-reset');
const cameraStatus = document.getElementById('camera-status');
const modelStatus = document.getElementById('model-status');
const detectStatus = document.getElementById('detect-status');
const cameraSelect = document.getElementById('camera-select');
const debugLog = document.getElementById('debug-log');

// Stats elements
const totalScansEl = document.getElementById('total-scans');
const stabilityStatusEl = document.getElementById('stability-status');
const stabilityCard = document.getElementById('stability-card');
const fpsCounterEl = document.getElementById('fps-counter');
const latencyEl = document.getElementById('latency');

// Theme & Fullscreen
const themeToggle = document.getElementById('theme-toggle');
const fullscreenToggle = document.getElementById('fullscreen-toggle');
const tutorialOverlay = document.getElementById('tutorial-overlay');
const closeTutorial = document.getElementById('close-tutorial');

const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';

let isModelLoaded = false;
let isStreaming = false;
let isAiActive = false;

const detectionOptions = new faceapi.TinyFaceDetectorOptions();

// ============================================
// SOUND EFFECTS
// ============================================
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playBeep(frequency = 800, duration = 100) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
}

// ============================================
// STATISTICS TRACKING
// ============================================
const stats = {
    totalScans: 0,
    lastFrameTime: Date.now(),
    frameCount: 0,
    fps: 0
};

function updateStats() {
    totalScansEl.textContent = stats.totalScans;
    fpsCounterEl.textContent = stats.fps;
}

function calculateFPS() {
    stats.frameCount++;
    const now = Date.now();
    const elapsed = now - stats.lastFrameTime;
    
    if (elapsed >= 1000) {
        stats.fps = Math.round(stats.frameCount / (elapsed / 1000));
        stats.frameCount = 0;
        stats.lastFrameTime = now;
        updateStats();
    }
}

// ============================================
// HISTORY MANAGEMENT
// ============================================
const scanHistory = [];
const MAX_HISTORY = 5;
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

function addToHistory(age, gender, confidence) {
    const timestamp = new Date();
    const item = {
        id: Date.now(),
        age,
        gender,
        confidence,
        time: timestamp.toLocaleTimeString('id-ID')
    };
    
    scanHistory.unshift(item);
    if (scanHistory.length > MAX_HISTORY) {
        scanHistory.pop();
    }
    
    stats.totalScans++;
    
    updateHistoryUI();
    updateStats();
    historyPanel.style.display = 'block';
}

function getConfidenceBadge(confidence) {
    if (confidence >= 80) return '<span class="confidence-badge confidence-high">High</span>';
    if (confidence >= 60) return '<span class="confidence-badge confidence-medium">Medium</span>';
    return '<span class="confidence-badge confidence-low">Low</span>';
}

function updateHistoryUI() {
    historyList.innerHTML = scanHistory.map(item => `
        <div class="history-item" data-id="${item.id}">
            <div class="time">${item.time}</div>
            <div class="data">
                <div class="age">${item.age} Tahun</div>
                <div class="gender">${item.gender === 'male' ? '👨 Pria' : '👩 Wanita'} ${getConfidenceBadge(item.confidence)}</div>
            </div>
            <button class="delete-btn" onclick="deleteHistoryItem(${item.id})">🗑️</button>
        </div>
    `).join('');
}

function deleteHistoryItem(id) {
    const index = scanHistory.findIndex(item => item.id === id);
    if (index !== -1) {
        scanHistory.splice(index, 1);
        updateHistoryUI();
        if (scanHistory.length === 0) {
            historyPanel.style.display = 'none';
        }
    }
}

clearHistoryBtn.addEventListener('click', () => {
    scanHistory.length = 0;
    updateHistoryUI();
    historyPanel.style.display = 'none';
});

// ============================================
// FACE TRACKING
// ============================================
const faceData = new Map();
const SCAN_DURATION = 3000;
const LOCK_DURATION = 10000;

class FaceTracker {
    constructor() {
        this.ageReadings = [];
        this.genderReadings = [];
        this.positionHistory = []; // Track face position
        this.startTime = Date.now();
        this.isLocked = false;
        this.lockedAge = null;
        this.lockedGender = null;
        this.lockedConfidence = null;
        this.isStable = false;
    }
    
    addReading(age, gender, confidence, position) {
        if (this.isLocked) return;
        
        this.ageReadings.push(age);
        this.genderReadings.push(gender);
        this.positionHistory.push(position);
        
        // Keep only last 10 positions
        if (this.positionHistory.length > 10) {
            this.positionHistory.shift();
        }
        
        // Check stability (movement threshold)
        this.isStable = this.checkStability();
        
        const elapsed = Date.now() - this.startTime;
        if (elapsed >= SCAN_DURATION && !this.isLocked && this.isStable) {
            this.lock();
        }
    }
    
    checkStability() {
        if (this.positionHistory.length < 5) return false;
        
        // Calculate position variance
        const recent = this.positionHistory.slice(-5);
        const avgX = recent.reduce((sum, p) => sum + p.x, 0) / recent.length;
        const avgY = recent.reduce((sum, p) => sum + p.y, 0) / recent.length;
        
        const variance = recent.reduce((sum, p) => {
            return sum + Math.abs(p.x - avgX) + Math.abs(p.y - avgY);
        }, 0) / recent.length;
        
        // If variance < 20 pixels, consider stable
        return variance < 20;
    }
    
    lock() {
        this.isLocked = true;
        this.lockedAge = Math.round(
            this.ageReadings.reduce((sum, age) => sum + age, 0) / this.ageReadings.length
        );
        const maleCount = this.genderReadings.filter(g => g === 'male').length;
        this.lockedGender = maleCount > this.genderReadings.length / 2 ? 'male' : 'female';
        this.lockedConfidence = Math.round((Math.max(maleCount, this.genderReadings.length - maleCount) / this.genderReadings.length) * 100);
        
        console.log(`✅ LOCKED: ${this.lockedAge} tahun, ${this.lockedGender}`);
        
        playBeep(1200, 150);
        setTimeout(() => playBeep(1000, 150), 100);
        
        addToHistory(this.lockedAge, this.lockedGender, this.lockedConfidence);
    }
    
    getResult() {
        if (this.isLocked) {
            return {
                age: this.lockedAge,
                gender: this.lockedGender,
                confidence: this.lockedConfidence,
                status: 'LOCKED'
            };
        } else {
            const elapsed = Date.now() - this.startTime;
            const progress = Math.min(100, (elapsed / SCAN_DURATION) * 100);
            return {
                age: this.ageReadings.length > 0 ? Math.round(this.ageReadings[this.ageReadings.length - 1]) : 0,
                gender: this.genderReadings[this.genderReadings.length - 1] || 'unknown',
                confidence: 0,
                status: `SCAN ${Math.round(progress)}%`
            };
        }
    }
    
    shouldReset() {
        return this.isLocked && (Date.now() - this.startTime > SCAN_DURATION + LOCK_DURATION);
    }
}

// ============================================
// THEME TOGGLE
// ============================================
let currentTheme = localStorage.getItem('theme') || 'dark';

function applyTheme(theme) {
    if (theme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        themeToggle.textContent = '☀️';
    } else {
        document.body.removeAttribute('data-theme');
        themeToggle.textContent = '🌙';
    }
    localStorage.setItem('theme', theme);
}

applyTheme(currentTheme);

themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
});

// ============================================
// FULLSCREEN
// ============================================
fullscreenToggle.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
        fullscreenToggle.textContent = '⛶';
    } else {
        document.exitFullscreen();
        fullscreenToggle.textContent = '⛶';
    }
});

// ============================================
// TUTORIAL
// ============================================
if (!localStorage.getItem('tutorial-seen')) {
    tutorialOverlay.style.display = 'flex';
}

closeTutorial.addEventListener('click', () => {
    tutorialOverlay.classList.add('hidden');
    localStorage.setItem('tutorial-seen', 'true');
});

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    
    switch(e.key.toLowerCase()) {
        case ' ':
            e.preventDefault();
            if (!btnSnap.disabled) btnSnap.click();
            break;
        case 'r':
            if (!btnReset.disabled) btnReset.click();
            break;
        case 'f':
            fullscreenToggle.click();
            break;
        case 't':
            themeToggle.click();
            break;
    }
});

// ============================================
// CORE FUNCTIONS
// ============================================
function log(message) {
    console.log(message);
    debugLog.style.display = 'block';
    const time = new Date().toLocaleTimeString();
    debugLog.innerHTML += `<div>[${time}] ${message}</div>`;
    debugLog.scrollTop = debugLog.scrollHeight;
}

async function init() {
    log("Aplikasi dimulai...");
    await getCameras();
}

async function getCameras() {
    try {
        log("Mendeteksi kamera...");
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach(track => track.stop());

        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        cameraSelect.innerHTML = ''; 
        
        if (videoDevices.length === 0) {
            const option = document.createElement('option');
            option.text = "Kamera tidak ditemukan";
            cameraSelect.add(option);
            log("Tidak ada kamera ditemukan.");
            return;
        }

        videoDevices.forEach(device => {
            const option = document.createElement('option');
            option.value = device.deviceId;
            option.text = device.label || `Kamera ${cameraSelect.length + 1}`;
            cameraSelect.appendChild(option);
        });
        
        log(`Ditemukan ${videoDevices.length} kamera.`);

    } catch (err) {
        console.error("Error listing cameras:", err);
        log(`ERROR Izin Kamera: ${err.message}`);
        cameraSelect.innerHTML = '<option>Izin kamera diperlukan</option>';
    }
}

async function startCamera() {
    const selectedCameraId = cameraSelect.value;
    const constraints = {
        video: selectedCameraId ? { deviceId: { exact: selectedCameraId } } : true
    };

    log(`Membuka kamera...`);
    btnCamera.disabled = true;
    btnCamera.innerText = "Membuka...";

    try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = stream;
        
        video.onloadedmetadata = () => {
            log(`Video metadata OK. Size: ${video.videoWidth}x${video.videoHeight}`);
            video.play().then(() => {
                log("Video playing.");
                cameraStatus.innerText = "Aktif";
                cameraStatus.style.color = "#00f2ff";
                isStreaming = true;
                
                btnCamera.innerText = "Kamera Aktif";
                btnAi.disabled = false;
                btnAi.classList.remove('secondary');
                btnAi.classList.add('primary');
                btnAi.classList.add('pulse');
                
            }).catch(e => {
                log(`ERROR Play: ${e.message}`);
                btnCamera.disabled = false;
                btnCamera.innerText = "Coba Lagi";
            });
        };

    } catch (err) {
        console.error("Error accessing webcam:", err);
        cameraStatus.innerText = "Error";
        cameraStatus.style.color = "red";
        log(`ERROR Akses: ${err.message}`);
        alert("Gagal akses kamera. Pastikan tidak dipakai aplikasi lain.");
        btnCamera.disabled = false;
        btnCamera.innerText = "1. Buka Kamera";
    }
}

async function loadAI() {
    if (!isStreaming) {
        alert("Buka kamera terlebih dahulu!");
        return;
    }

    log("Memulai AI...");
    const startTime = Date.now();
    btnAi.disabled = true;
    btnAi.classList.remove('pulse');
    btnAi.innerText = "Memuat...";
    loading.classList.remove('hidden');
    modelStatus.innerText = "Mengunduh...";

    try {
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL)
        ]);

        const loadTime = Date.now() - startTime;
        latencyEl.textContent = `${loadTime}ms`;

        isModelLoaded = true;
        isAiActive = true;
        
        modelStatus.innerText = "Aktif";
        modelStatus.style.color = "#00f2ff";
        loading.classList.add('hidden');
        btnAi.innerText = "AI Berjalan";
        btnSnap.disabled = false;
        btnReset.disabled = false;
        
        log(`Model AI siap dalam ${loadTime}ms. Memulai deteksi...`);
        startDetectionLoop();

    } catch (error) {
        console.error("Error loading models:", error);
        modelStatus.innerText = "Gagal";
        modelStatus.style.color = "red";
        log(`ERROR Model: ${error.message}`);
        alert("Gagal memuat model AI. Cek koneksi internet.");
        
        loading.classList.add('hidden');
        btnAi.disabled = false;
        btnAi.innerText = "Coba Lagi";
    }
}

function startDetectionLoop() {
    const displaySize = { width: video.clientWidth, height: video.clientHeight };
    faceapi.matchDimensions(overlay, displaySize);

    setInterval(async () => {
        if (!isAiActive || !isStreaming || video.paused || video.ended) return;

        const detectionStart = Date.now();

        try {
            const detections = await faceapi.detectAllFaces(video, detectionOptions)
                .withFaceLandmarks()
                .withAgeAndGender();

            const detectionTime = Date.now() - detectionStart;
            latencyEl.textContent = `${detectionTime}ms`;

            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            const context = overlay.getContext('2d');
            context.clearRect(0, 0, overlay.width, overlay.height);

            detectStatus.innerText = `${detections.length} Wajah`;
            
            const currentFaceIds = new Set();

            resizedDetections.forEach((result, index) => {
                const { age, gender, genderProbability } = result;
                
                const box = result.detection.box;
                const faceId = `face_${Math.round(box.x / 50)}_${Math.round(box.y / 50)}`;
                currentFaceIds.add(faceId);
                
                if (!faceData.has(faceId)) {
                    faceData.set(faceId, new FaceTracker());
                    playBeep(800, 80);
                }
                
                const tracker = faceData.get(faceId);
                
                if (tracker.shouldReset()) {
                    faceData.set(faceId, new FaceTracker());
                }
                
                // Pass position for stability check
                const position = { x: box.x, y: box.y };
                tracker.addReading(age, gender, genderProbability, position);
                
                // Update stability UI
                if (!tracker.isLocked) {
                    if (tracker.isStable) {
                        stabilityStatusEl.textContent = 'Stabil ✓';
                        stabilityCard.classList.remove('warning');
                        stabilityCard.querySelector('.stat-icon').textContent = '✅';
                    } else {
                        stabilityStatusEl.textContent = 'Harap Diam!';
                        stabilityCard.classList.add('warning');
                        stabilityCard.querySelector('.stat-icon').textContent = '⚠️';
                    }
                } else {
                    stabilityStatusEl.textContent = 'Locked';
                    stabilityCard.classList.remove('warning');
                    stabilityCard.querySelector('.stat-icon').textContent = '🔒';
                }
                
                const result_data = tracker.getResult();
                
                const confidenceBadge = result_data.confidence >= 80 ? '🟢' : 
                                       result_data.confidence >= 60 ? '🟡' : '🔴';
                
                const text = [
                    result_data.status === 'LOCKED' ? `${result_data.age} Tahun ✓ ${confidenceBadge}` : result_data.status,
                    `${result_data.gender === 'male' ? 'Pria' : 'Wanita'} (${result_data.confidence || Math.round(genderProbability * 100)}%)`
                ];
                
                const mirroredBox = {
                    x: displaySize.width - box.x - box.width,
                    y: box.y,
                    width: box.width,
                    height: box.height
                };

                const drawBox = new faceapi.draw.DrawBox(mirroredBox, {
                    label: text.join(' - '),
                    lineWidth: result_data.status === 'LOCKED' ? 3 : 2,
                    boxColor: result_data.status === 'LOCKED' ? '#00ff00' : '#00f2ff',
                    drawLabelOptions: {
                        anchorPosition: 'TOP_RIGHT',
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        fontColor: result_data.status === 'LOCKED' ? '#00ff00' : '#00f2ff',
                        fontSize: 16
                    }
                });
                drawBox.draw(overlay);
            });
            
            for (const [faceId, tracker] of faceData.entries()) {
                if (!currentFaceIds.has(faceId)) {
                    faceData.delete(faceId);
                }
            }
            
            // Reset stability if no faces
            if (detections.length === 0) {
                stabilityStatusEl.textContent = 'Siap';
                stabilityCard.classList.remove('warning');
                stabilityCard.querySelector('.stat-icon').textContent = '⚠️';
            }

            calculateFPS();
        } catch (err) {
            // Suppress
        }
    }, 100);
}

// ============================================
// RESET FUNCTION
// ============================================
btnReset.addEventListener('click', () => {
    faceData.clear();
    const context = overlay.getContext('2d');
    context.clearRect(0, 0, overlay.width, overlay.height);
    detectStatus.innerText = "0 Wajah";
    playBeep(600, 100);
    log("Scan direset.");
});

// ============================================
// SNAPSHOT
// ============================================
btnSnap.addEventListener('click', () => {
    if (!isStreaming) return;
    
    playBeep(600, 50);
    
    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = video.videoWidth;
    snapCanvas.height = video.videoHeight;
    const ctx = snapCanvas.getContext('2d');
    
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -snapCanvas.width, 0, snapCanvas.width, snapCanvas.height);
    ctx.restore();
    
    ctx.drawImage(overlay, 0, 0, snapCanvas.width, snapCanvas.height);
    
    ctx.font = "20px Orbitron";
    ctx.fillStyle = "#00f2ff";
    ctx.fillText("AgeScanner Pro v2.0", 20, 40);
    
    const link = document.createElement('a');
    link.download = `age-scan-${new Date().getTime()}.png`;
    link.href = snapCanvas.toDataURL('image/png');
    link.click();
    
    const flash = document.createElement('div');
    flash.style.position = 'fixed';
    flash.style.top = 0;
    flash.style.left = 0;
    flash.style.width = '100%';
    flash.style.height = '100%';
    flash.style.background = 'white';
    flash.style.opacity = '0.8';
    flash.style.zIndex = '9999';
    flash.style.transition = 'opacity 0.5s';
    document.body.appendChild(flash);
    setTimeout(() => {
        flash.style.opacity = '0';
        setTimeout(() => flash.remove(), 500);
    }, 50);
});

// ============================================
// EVENT LISTENERS
// ============================================
btnCamera.addEventListener('click', startCamera);
btnAi.addEventListener('click', loadAI);

window.addEventListener('resize', () => {
    if (isStreaming) {
        const displaySize = { width: video.clientWidth, height: video.clientHeight };
        faceapi.matchDimensions(overlay, displaySize);
    }
});

// ============================================
// INITIALIZE
// ============================================
init();
