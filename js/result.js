const data = JSON.parse(localStorage.getItem("cb_result"));

const visionTypeEl = document.getElementById("visionType");
const messageEl = document.getElementById("message");
const scoreEl = document.getElementById("scoreValue");
const accuracyEl = document.getElementById("accuracyValue");
const protanEl = document.getElementById("protanErr");
const deutanEl = document.getElementById("deutanErr");
const tritanEl = document.getElementById("tritanErr");

if (!data) {
    visionTypeEl.textContent = "No Test Data Found";
    messageEl.textContent = "Please take the test first.";
} else {
    visionTypeEl.textContent = data.resultType;
    messageEl.textContent = data.message;

    scoreEl.textContent = `${data.score} / 10`;
    accuracyEl.textContent = data.percentage + "%";

    protanEl.textContent = data.protanErrors;
    deutanEl.textContent = data.deutanErrors;
    tritanEl.textContent = data.tritanErrors;

    // Change color based on result
    if (data.resultType.includes("Normal")) {
        visionTypeEl.style.color = "#22c55e";
    } else if (data.resultType.includes("Protan")) {
        visionTypeEl.style.color = "#ef4444";
    } else if (data.resultType.includes("Deutan")) {
        visionTypeEl.style.color = "#eab308";
    } else if (data.resultType.includes("Tritan")) {
        visionTypeEl.style.color = "#3b82f6";
    } else {
        visionTypeEl.style.color = "#f97316";
    }
}
