const URL = "./";

let loopRunning = false;

const alertSound = new Audio("ht.mp3");
let soundPlayed = false; // กันเสียงเล่นซ้ำ

let model, webcam, labelContainer, maxPredictions;

// ปุ่ม Start
document.getElementById("startBtn").addEventListener("click", init);
document.getElementById("stopBtn").addEventListener("click", stopCamera);
// โหลดโมเดลและเปิดกล้อง
async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    const flip = true;
    webcam = new tmImage.Webcam(250, 250, flip);
    await webcam.setup();
    await webcam.play();

    loopRunning = true;
    window.requestAnimationFrame(loop);

    document.getElementById("webcam-container").appendChild(webcam.canvas);

    labelContainer = document.getElementById("label-container");
    labelContainer.innerHTML = "";
    for (let i = 0; i < maxPredictions; i++) {
        labelContainer.appendChild(document.createElement("div"));
    }
}

async function loop() {
    if (!loopRunning) return; // ⭐ ถ้าหยุดแล้วไม่ทำงาน

    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const prediction = await model.predict(webcam.canvas);

    for (let i = 0; i < maxPredictions; i++) {
        const className = prediction[i].className;
        const probability = prediction[i].probability;

        const classPrediction =
            className + " : " + (probability * 100).toFixed(2) + "%";
        labelContainer.childNodes[i].innerHTML = classPrediction;

        // ✅ ถ้าไม่ใส่ hardhat = 100%
        if (className === "ไม่ใส่ hardhat" && probability >= 0.95) {
            if (!soundPlayed) {
                alertSound.play();
                soundPlayed = true;
            }
        } 
        else if (className === "ไม่ใส่ hardhat" && probability < 0.99) {
            soundPlayed = false;
        }
    }
}

function stopCamera() {
    loopRunning = false;

    if (webcam) {
        webcam.stop(); // ปิดกล้อง
    }

    document.getElementById("webcam-container").innerHTML = "";
    console.log("Camera stopped");
}