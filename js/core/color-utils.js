// Convert RGB to HEX
export function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase();
}

// Convert RGB to HSL
export function rgbToHsl(r, g, b) {
    r /= 255, g /= 255, b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0; // achromatic
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

// Brightness calculation
export function getBrightness(r, g, b) {
    return Math.round((r * 299 + g * 587 + b * 114) / 1000);
}

// Contrast level
export function getContrast(brightness) {
    if (brightness > 180) return "High";
    if (brightness > 80) return "Medium";
    return "Low";
}

// Basic color names
const COLORS = [
    { name: "Red", rgb: [255, 0, 0] },
    { name: "Green", rgb: [0, 128, 0] },
    { name: "Blue", rgb: [0, 0, 255] },
    { name: "Yellow", rgb: [255, 255, 0] },
    { name: "Orange", rgb: [255, 165, 0] },
    { name: "Pink", rgb: [255, 105, 180] },
    { name: "Purple", rgb: [128, 0, 128] },
    { name: "Brown", rgb: [139, 69, 19] },
    { name: "Black", rgb: [0, 0, 0] },
    { name: "White", rgb: [255, 255, 255] },
    { name: "Gray", rgb: [128, 128, 128] }
];

// Distance formula
function distance(a, b) {
    return Math.sqrt(
        (a[0] - b[0]) ** 2 +
        (a[1] - b[1]) ** 2 +
        (a[2] - b[2]) ** 2
    );
}

// Find nearest color name
export function getColorName(r, g, b) {
    if (r < 40 && g < 40 && b < 40) return "Black";
    if (r > 210 && g > 210 && b > 210) return "White";

    // Quick grey check
    if (Math.abs(r - g) < 20 && Math.abs(g - b) < 20 && Math.abs(r - b) < 20) return "Gray";

    let minDist = Infinity;
    let name = "Unknown";

    for (const c of COLORS) {
        const d = distance([r, g, b], c.rgb);
        if (d < minDist) {
            minDist = d;
            name = c.name;
        }
    }
    return name;
}

// 👔 Wardrobe Match Logic
export function getOutfitMatch(baseRgb, targetRgb) {
    const [h1, s1, l1] = rgbToHsl(...baseRgb);
    const [h2, s2, l2] = rgbToHsl(...targetRgb);

    // 1. Check for Neutrals (Black, White, Gray, Very pale beige)
    // Neutrals match almost anything.
    const isNeutral1 = s1 < 15 || l1 < 15 || l1 > 90;
    const isNeutral2 = s2 < 15 || l2 < 15 || l2 > 90;

    if (isNeutral1 && isNeutral2) return { score: "Perfect", reason: "Neutrals always match." };
    if (isNeutral1 || isNeutral2) return { score: "Great", reason: "Neutral pairs with color." };

    // 2. Color Theory Matching
    const hueDiff = Math.abs(h1 - h2);
    const diff = Math.min(hueDiff, 360 - hueDiff); // Shortest distance on wheel

    if (diff < 20) return { score: "Great", reason: "Monochromatic match (similar hue)." };
    if (diff > 160) return { score: "Bold", reason: "Complementary match (high contrast)." };
    if (diff > 110 && diff < 130) return { score: "Good", reason: "Triadic harmony." };

    return { score: "Caution", reason: "Colors might clash." };
}

