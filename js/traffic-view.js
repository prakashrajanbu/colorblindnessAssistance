import { scanForTrafficSignals } from "./core/traffic.js";

const canvas = document.getElementById("mainCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const trafficOverlay = document.getElementById("trafficOverlay");

let stream = null;
let video = document.createElement("video");

startBtn.onclick = async () => {
    if (stream) return;
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        video.srcObject = stream;
        video.play();
        startBtn.style.display = "none";
        loop();
        console.log("Traffic Scan Started");
    } catch (err) {
        alert("Error starting camera: " + err.message);
    }
};

function loop() {
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const signal = scanForTrafficSignals(imgData.data, canvas.width, canvas.height);

        if (signal) {
            // Draw Box
            ctx.lineWidth = 10;
            ctx.strokeStyle = signal.color;
            ctx.beginPath();
            ctx.arc(signal.x, signal.y, 50, 0, Math.PI * 2);
            ctx.stroke();

            // Overlay Update
            trafficOverlay.style.display = "block";
            trafficOverlay.style.borderColor = signal.color;
            trafficOverlay.style.color = signal.color;

            // Text Color fix (yellow on black needs help, but white stroke is fine)
            if (signal.color === 'yellow') trafficOverlay.style.color = "#FFD700";

            switch (signal.type) {
                case "STOP": trafficOverlay.innerText = "🛑 STOP"; break;
                case "GO": trafficOverlay.innerText = "✅ GO"; break;
                case "WAIT": trafficOverlay.innerText = "⚠️ WAIT"; break;
            }
        } else {
            trafficOverlay.style.display = "none";
        }
    }
    requestAnimationFrame(loop);
}
