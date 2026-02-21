export function scanForTrafficSignals(data, width, height) {
    let redCount = 0, greenCount = 0, yellowCount = 0;
    let redX = 0, redY = 0, greenX = 0, greenY = 0, yellowX = 0, yellowY = 0;

    // We scan a grid (skip pixels for performance)
    const step = 4;

    for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
            const i = (y * width + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // 1. Must be bright
            const brightness = (r + g + b) / 3;
            if (brightness < 150) continue;

            // 2. Color Logic
            // Red: High Red, Low Green/Blue
            if (r > 200 && g < 100 && b < 100) {
                redCount++;
                redX += x;
                redY += y;
            }
            // Green: High Green, vary brightness
            else if (g > 200 && r < 100 && b < 150) {
                greenCount++;
                greenX += x;
                greenY += y;
            }
            // Yellow: High Red + High Green
            else if (r > 200 && g > 200 && b < 100) {
                yellowCount++;
                yellowX += x;
                yellowY += y;
            }
        }
    }

    // Threshold (need a cluster of pixels to be valid)
    const THRESHOLD = (width * height) / 2000; // rough heuristic

    if (redCount > THRESHOLD) return { type: "STOP", color: "red", x: redX / redCount, y: redY / redCount };
    if (greenCount > THRESHOLD) return { type: "GO", color: "#00ff00", x: greenX / greenCount, y: greenY / greenCount };
    if (yellowCount > THRESHOLD) return { type: "WAIT", color: "yellow", x: yellowX / yellowCount, y: yellowY / yellowCount };

    return null;
}
