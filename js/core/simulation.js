export const SIM_MATRICES = {
    normal: [[1,0,0],[0,1,0],[0,0,1]],
    protan: [[0.567,0.433,0],[0.558,0.442,0],[0,0.242,0.758]],
    deutan: [[0.625,0.375,0],[0.7,0.3,0],[0,0.3,0.7]],
    tritan: [[0.95,0.05,0],[0,0.433,0.567],[0,0.475,0.525]]
};

export function simulateColor([r,g,b], matrix) {
    r /= 255; g /= 255; b /= 255;

    const nr = Math.min(1, matrix[0][0]*r + matrix[0][1]*g + matrix[0][2]*b);
    const ng = Math.min(1, matrix[1][0]*r + matrix[1][1]*g + matrix[1][2]*b);
    const nb = Math.min(1, matrix[2][0]*r + matrix[2][1]*g + matrix[2][2]*b);

    return [
        Math.round(nr * 255),
        Math.round(ng * 255),
        Math.round(nb * 255)
    ];
};

export function correctColor([r, g, b], mode = "protan") {
    let nr = r, ng = g, nb = b;

    if (mode === "protan") {
        nr = r + (g * 0.5);
        ng = g;
        nb = b;
    }

    if (mode === "deutan") {
        ng = g + (r * 0.5);
        nr = r;
        nb = b;
    }

    if (mode === "tritan") {
        nb = b + (r * 0.4);
        nr = r;
        ng = g;
    }

    return [
        Math.min(255, Math.round(nr)),
        Math.min(255, Math.round(ng)),
        Math.min(255, Math.round(nb))
    ];
}

