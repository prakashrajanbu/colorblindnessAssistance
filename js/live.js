import { rgbToHex, getBrightness, getContrast, getColorName, getOutfitMatch } from "./core/color-utils.js";
import { SIM_MATRICES, simulateColor, correctColor } from "./core/simulation.js";
import { scanForTrafficSignals } from "./core/traffic.js";


const startCameraBtn = document.getElementById("startCamera");
const autoModeBtn = document.getElementById("autoMode");
const trafficModeBtn = document.getElementById("trafficMode");
const uploadImage = document.getElementById("uploadImage");
const viewerGrid = document.getElementById("viewerGrid");
const focusPoint = document.getElementById("focusPoint");

const colorBox = document.getElementById("colorBox");
const colorNameEl = document.getElementById("colorName");
const rgbEl = document.getElementById("rgbValue");
const hexEl = document.getElementById("hexValue");
const brightnessEl = document.getElementById("brightnessValue");
const contrastEl = document.getElementById("contrastValue");

// Wardrobe Elements
const lockColorBtn = document.getElementById("lockColorBtn");
const matchContainer = document.getElementById("matchContainer");
const lockedColorBox = document.getElementById("lockedColorBox");
const matchResult = document.getElementById("matchResult");
const matchReason = document.getElementById("matchReason");

const canvasNormal = document.getElementById("canvasNormal");
const canvasProtan = document.getElementById("canvasProtan");
const canvasDeutan = document.getElementById("canvasDeutan");
const canvasTritan = document.getElementById("canvasTritan");
const canvasCorrected = document.getElementById("canvasCorrected");

const ctxNormal = canvasNormal.getContext("2d");
const ctxProtan = canvasProtan.getContext("2d");
const ctxDeutan = canvasDeutan.getContext("2d");
const ctxTritan = canvasTritan.getContext("2d");
const ctxCorrected = canvasCorrected.getContext("2d");

const hiddenCanvas = document.createElement("canvas");
const hiddenCtx = hiddenCanvas.getContext("2d");

let stream = null;
let autoMode = false;
let trafficMode = false;
let sourceVideo = document.createElement("video");
let sourceImage = new Image();
let usingImage = false;

// State for Wardrobe
let lockedRgb = null;
let currentDetectedRgb = [0, 0, 0];

// 🎥 Start Camera
startCameraBtn.onclick = async () => {
    if (stream) {
        stream.getTracks().forEach(t => t.stop());
        stream = null;
        startCameraBtn.textContent = "Start Camera";
        return;
    }

    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        sourceVideo.srcObject = stream;

        // ✅ WAIT until video is ready
        sourceVideo.onloadedmetadata = () => {
            sourceVideo.play();
            usingImage = false;
            startCameraBtn.textContent = "Stop Camera";
            console.log("Camera started ✅");
        };
    } catch (err) {
        alert("Camera error: " + err.message);
        console.error(err);
    }
}


// 🖼️ Upload Image
uploadImage.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        sourceImage.src = reader.result;
        usingImage = true;
    };
    reader.readAsDataURL(file);
};


// 🔒 Lock Color Handler
lockColorBtn.onclick = () => {
    if (!lockedRgb) {
        // Lock
        lockedRgb = [...currentDetectedRgb];
        lockedColorBox.style.background = `rgb(${lockedRgb[0]}, ${lockedRgb[1]}, ${lockedRgb[2]})`;
        matchContainer.style.display = "block";
        lockColorBtn.textContent = "🔓 Unlock / Reset";
    } else {
        // Unlock
        lockedRgb = null;
        matchContainer.style.display = "none";
        lockColorBtn.textContent = "🔒 Lock Match Color";
    }
};

// 🚦 Traffic Mode Handler
trafficModeBtn.onclick = () => {
    trafficMode = !trafficMode;
    trafficModeBtn.classList.toggle("active");
    trafficModeBtn.textContent = trafficMode ? "🚦 Scanning..." : "🚦 Traffic Mode";
};


canvasNormal.addEventListener("mousemove", e => {
    const rect = canvasNormal.getBoundingClientRect();

    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    // ✅ focus point relative to canvas
    focusPoint.style.left = cx + "px";
    focusPoint.style.top = cy + "px";

    // ✅ convert to real pixel coordinates
    const x = Math.floor(cx * (canvasNormal.width / rect.width));
    const y = Math.floor(cy * (canvasNormal.height / rect.height));

    detectColorFromCanvas(x, y);
});




// 🎨 Draw frames to canvases
function drawFrames() {
    const source = usingImage ? sourceImage : sourceVideo;

    if (!usingImage && sourceVideo.readyState < 2) return;
    if (usingImage && !sourceImage.complete) return;


    const w = source.videoWidth || source.naturalWidth;
    const h = source.videoHeight || source.naturalHeight;

    // ✅ SET CANVAS SIZE ONCE PER FRAME (correct place)
    [canvasNormal, canvasProtan, canvasDeutan, canvasTritan, canvasCorrected].forEach(c => {
        c.width = w;
        c.height = h;
    });


    hiddenCanvas.width = w;
    hiddenCanvas.height = h;
    hiddenCtx.drawImage(source, 0, 0, w, h);

    const imgData = hiddenCtx.getImageData(0, 0, w, h);

    // Traffic Scan
    if (trafficMode) {
        const signal = scanForTrafficSignals(imgData.data, w, h);
        if (signal) {
            ctxNormal.save();
            ctxNormal.strokeStyle = signal.color;
            ctxNormal.lineWidth = 5;
            ctxNormal.fillStyle = "rgba(0,0,0,0.7)";

            // Draw Box
            ctxNormal.beginPath();
            ctxNormal.arc(signal.x, signal.y, 40, 0, Math.PI * 2);
            ctxNormal.fill();
            ctxNormal.stroke();

            // Draw Text
            ctxNormal.fillStyle = signal.color;
            ctxNormal.font = "bold 20px Arial";
            ctxNormal.textAlign = "center";
            ctxNormal.fillText(signal.type, signal.x, signal.y + 5);
            ctxNormal.restore();
        }
    }

    function render(ctx, matrix) {
        const data = new Uint8ClampedArray(imgData.data);
        for (let i = 0; i < data.length; i += 4) {
            const [r, g, b] = simulateColor([data[i], data[i + 1], data[i + 2]], matrix);
            data[i] = r;
            data[i + 1] = g;
            data[i + 2] = b;
        }
        const newImg = new ImageData(data, w, h);
        ctx.canvas.width = w;
        ctx.canvas.height = h;
        ctx.putImageData(newImg, 0, 0);
    }

    function renderCorrected(ctx) {
        const data = new Uint8ClampedArray(imgData.data);
        for (let i = 0; i < data.length; i += 4) {
            const [r, g, b] = correctColor([data[i], data[i + 1], data[i + 2]], "protan");
            data[i] = r;
            data[i + 1] = g;
            data[i + 2] = b;
        }
        const newImg = new ImageData(data, w, h);
        ctx.canvas.width = w;
        ctx.canvas.height = h;
        ctx.putImageData(newImg, 0, 0);

    }


    render(ctxNormal, SIM_MATRICES.normal);
    render(ctxProtan, SIM_MATRICES.protan);
    render(ctxDeutan, SIM_MATRICES.deutan);
    render(ctxTritan, SIM_MATRICES.tritan);
    renderCorrected(ctxCorrected);
}

// 🎨 Detect Color at Focus Point
function detectColorFromCanvas(x, y) {
    if (x < 0 || y < 0 || x >= canvasNormal.width || y >= canvasNormal.height) return;

    const pixel = ctxNormal.getImageData(x, y, 1, 1).data;
    const [r, g, b] = pixel;
    currentDetectedRgb = [r, g, b];

    const hex = rgbToHex(r, g, b);
    const brightness = getBrightness(r, g, b);
    const contrast = getContrast(brightness);
    const name = getColorName(r, g, b);

    colorBox.style.background = hex;
    colorNameEl.textContent = "Color: " + name;
    rgbEl.textContent = `RGB: ${r}, ${g}, ${b}`;
    hexEl.textContent = "HEX: " + hex;
    brightnessEl.textContent = "Brightness: " + brightness;
    contrastEl.textContent = "Contrast: " + contrast;

    // Wardrobe Match Logic
    if (lockedRgb) {
        const { score, reason } = getOutfitMatch(lockedRgb, currentDetectedRgb);
        matchResult.textContent = score;
        matchReason.textContent = reason;

        // Visual styling
        matchResult.style.color =
            (score.includes("Great") || score.includes("Perfect")) ? "#4CAF50" :
                (score.includes("Good")) ? "#FFC107" :
                    (score.includes("Bold")) ? "#2196F3" : "#F44336";
    }
};


// 🤖 Auto Mode
autoModeBtn.onclick = () => {
    autoMode = !autoMode;
    autoModeBtn.textContent = autoMode ? "Manual Mode" : "Auto Detect";
};

// 🔁 Main Loop
function loop() {
    if (stream || usingImage) {
        drawFrames();
    }
    requestAnimationFrame(loop);
}
loop();
