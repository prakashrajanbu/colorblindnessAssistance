// ============================
// ISHIHARA PLATES DATA
// ============================
const plates = [
    // Standard Ishihara Plates
    { img: "../assets/images/plates/plate1.jpg", answer: "16", type: "normal" },       // Normal - everyone sees 16
    { img: "../assets/images/plates/plate2.png", answer: "74", type: "protan" },       // Protan - sees 21
    { img: "../assets/images/plates/plate3.jpg", answer: "45", type: "deutan" },       // Deutan - sees 45
    { img: "../assets/images/plates/plate4.jpg", answer: "8", type: "tritan" },        // Tritan - difficulty
    { img: "../assets/images/plates/plate5.jpeg", answer: "26", type: "deutan" },      // Deutan - sees 6


    // New Generated Plates
    { img: "../assets/images/plates/plate8.png", answer: "29", type: "protan" },       // Protan - sees 70
    { img: "../assets/images/plates/plate9.png", answer: "57", type: "deutan" },       // Deutan - sees 35
    { img: "../assets/images/plates/plate10.png", answer: "6", type: "protan" },       // Protan - sees 5
    { img: "../assets/images/plates/plate11.png", answer: "97", type: "deutan" },      // Deutan - difficulty
    { img: "../assets/images/plates/plate12.png", answer: "2", type: "tritan" },       // Tritan - sees nothing
    { img: "../assets/images/plates/plate13.png", answer: "3", type: "protan" }        // Protan - sees 8
];


// Shuffle function (Fisher-Yates)
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}
shuffle(plates);

// ============================
// VARIABLES
// ============================
let currentIndex = 0;
let score = 0;
let answered = false;
let protanErrors = 0;
let deutanErrors = 0;
let tritanErrors = 0;


const plateImage = document.getElementById("plateImage");
const optionsDiv = document.getElementById("options");
const progressText = document.getElementById("progress");
const scoreText = document.getElementById("score");
const nextBtn = document.getElementById("nextBtn");

// ============================
// LOAD QUESTION
// ============================
function loadQuestion() {
    answered = false;
    nextBtn.disabled = true;
    optionsDiv.innerHTML = "";

    const currentPlate = plates[currentIndex];
    plateImage.src = currentPlate.img;

    progressText.textContent = `Question ${currentIndex + 1} / ${plates.length}`;
    scoreText.textContent = `Score: ${score}`;

    const correct = currentPlate.answer;
    const options = generateOptions(correct);

    options.forEach(opt => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(btn, correct);
        optionsDiv.appendChild(btn);
    });
}

// ============================
// GENERATE OPTIONS
// ============================
function generateOptions(correct) {
    const numbers = ["12", "16", "26", "45", "74", "8", "3", "5"];
    let opts = [correct];

    while (opts.length < 4) {
        const rand = numbers[Math.floor(Math.random() * numbers.length)];
        if (!opts.includes(rand)) opts.push(rand);
    }

    return opts.sort(() => Math.random() - 0.5);
}

// ============================
// CHECK ANSWER
// ============================
function checkAnswer(button, correct) {
    if (answered) return;
    answered = true;

    const currentPlate = plates[currentIndex];

    if (button.textContent === correct) {
        button.classList.add("correct");
        score++;
    } else {
        button.classList.add("wrong");

        // count errors by type
        if (currentPlate.type === "protan") protanErrors++;
        if (currentPlate.type === "deutan") deutanErrors++;
        if (currentPlate.type === "tritan") tritanErrors++;
    }

    nextBtn.disabled = false;
}


// ============================
// NEXT QUESTION
// ============================
nextBtn.onclick = () => {
    currentIndex++;

    if (currentIndex < plates.length) {
        loadQuestion();
    } else {
        showResult();
    }
};

// ============================
// FINAL RESULT
// ============================
function showResult() {
    let percentage = Math.round((score / plates.length) * 100);

    let resultType = "Normal Vision";
    let message = "You have normal color vision.";

    // detect strongest deficiency
    let maxError = Math.max(protanErrors, deutanErrors, tritanErrors);

    if (percentage < 80) {
        if (maxError === protanErrors && protanErrors > 1) {
            resultType = "Protanopia (Red Color Deficiency)";
            message = "You may have difficulty distinguishing red colors.";
        }
        else if (maxError === deutanErrors && deutanErrors > 1) {
            resultType = "Deuteranopia (Green Color Deficiency)";
            message = "You may have difficulty distinguishing green colors.";
        }
        else if (maxError === tritanErrors && tritanErrors > 1) {
            resultType = "Tritanopia (Blue-Yellow Color Deficiency)";
            message = "You may have difficulty distinguishing blue and yellow colors.";
        }
        else {
            resultType = "Mild Color Vision Deficiency";
            message = "You may have mild color vision issues.";
        }
    }

    const resultData = {
        score,
        percentage,
        resultType,
        message,
        protanErrors,
        deutanErrors,
        tritanErrors,
        date: new Date().toISOString()
    };

    // Save current result
    localStorage.setItem("cb_result", JSON.stringify(resultData));

    // Add to history
    let history = JSON.parse(localStorage.getItem("cv_history") || "[]");
    history.push(resultData);
    // Keep only last 50 entries
    if (history.length > 50) {
        history = history.slice(-50);
    }
    localStorage.setItem("cv_history", JSON.stringify(history));

    window.location.href = "result.html";
}


// ============================
// START TEST
// ============================
loadQuestion();