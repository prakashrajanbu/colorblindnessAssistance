import { getColorName, getOutfitMatch } from "./core/color-utils.js";

const inputShirt = document.getElementById("inputShirt");
const inputPant = document.getElementById("inputPant");
const imgShirt = document.getElementById("imgShirt");
const imgPant = document.getElementById("imgPant");
const swatchShirt = document.getElementById("swatchShirt");
const swatchPant = document.getElementById("swatchPant");
const colorNameShirt = document.getElementById("colorNameShirt");
const colorNamePant = document.getElementById("colorNamePant");
const matchResult = document.getElementById("matchResult");
const analyzeBtn = document.getElementById("analyzeBtn");

let rgbShirt = null;
let rgbPant = null;

function handleUpload(file, imgEl, swatchEl, nameEl, type) {
    if (!file) return;

    // Reset previous state
    swatchEl.style.display = "none";
    nameEl.textContent = "Analyzing...";

    const reader = new FileReader();
    reader.onload = (e) => {
        imgEl.src = e.target.result;
        imgEl.style.display = "block";

        imgEl.onload = () => {
            try {
                const rgb = extractAverageColor(imgEl);
                const colorName = getColorName(...rgb);

                swatchEl.style.backgroundColor = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
                swatchEl.style.display = "block";
                nameEl.textContent = colorName;

                if (type === 'shirt') rgbShirt = rgb;
                else rgbPant = rgb;

                // Show button if both ready
                if (rgbShirt && rgbPant) {
                    analyzeBtn.style.display = "inline-block";
                }
            } catch (err) {
                console.error("Error analyzing image", err);
                nameEl.textContent = "Error processing image.";
            }
        };
    };
    reader.onerror = () => {
        alert("Failed to read file.");
    };
    reader.readAsDataURL(file);
}

function extractAverageColor(img) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    ctx.drawImage(img, 0, 0);

    // Scan center area (30% size)
    const startX = Math.floor(canvas.width * 0.35);
    const startY = Math.floor(canvas.height * 0.35);
    const w = Math.floor(canvas.width * 0.3);
    const h = Math.floor(canvas.height * 0.3);

    const data = ctx.getImageData(startX, startY, w, h).data;
    let r = 0, g = 0, b = 0, count = 0;

    for (let i = 0; i < data.length; i += 40) { // skip for speed
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
    }

    return [Math.round(r / count), Math.round(g / count), Math.round(b / count)];
}

analyzeBtn.onclick = () => {
    if (rgbShirt && rgbPant) {
        const { score, reason } = getOutfitMatch(rgbShirt, rgbPant);

        let colorClass = "#fff";
        if (score.includes("Perfect") || score.includes("Great")) colorClass = "#4CAF50";
        else if (score.includes("Good")) colorClass = "#FFC107";
        else if (score.includes("Bold")) colorClass = "#2196F3";
        else colorClass = "#F44336";

        matchResult.innerHTML = `
            <div class="result-score" style="color: ${colorClass}">${score}</div>
            <div class="result-reason">${reason}</div>
        `;
    }
};

inputShirt.onchange = (e) => handleUpload(e.target.files[0], imgShirt, swatchShirt, colorNameShirt, 'shirt');
inputPant.onchange = (e) => handleUpload(e.target.files[0], imgPant, swatchPant, colorNamePant, 'pant');
