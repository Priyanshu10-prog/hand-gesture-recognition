// =========================================================
// 1. SETUP VARIABLES
// =========================================================
// We grab the HTML elements we created in index.html so we can control them with code.
const videoElement = document.getElementById('uploadedImage'); // The invisible <img> tag
const canvasElement = document.getElementById('output_canvas'); // The visible screen
const canvasCtx = canvasElement.getContext('2d'); // The "paintbrush" to draw on the canvas
const resultText = document.getElementById('resultText'); // The <h2> text we will update

// DEFINING THE LABELS
// ⚠️ IMPORTANT: These must match the exact order of your training CSV classes (0, 1, 2).
// If your AI says "Hello" when you show "Yes", swap these words around.
const LABELS = [
    "Bye",         // Index 0
    "Hello",       // Index 1
    "No",          // Index 2
    "Perfect",     // Index 3
    "Thank You",   // Index 4
    "Yes"          // Index 5
]; 

// This variable will hold our loaded AI brain later.
let model;

// =========================================================
// 2. LOAD TENSORFLOW MODEL
// =========================================================
// This is an 'async' function because loading files from the hard drive takes time.
async function loadModel() {
    console.log("Loading TensorFlow model...");
    try {
        // tf.loadLayersModel is a specific function for web-based models.
        // It looks for 'model.json' in your folder, and automatically finds the .bin file too.
        model = await tf.loadLayersModel('tfjs_model_sign/model.json');
        
        console.log("✅ Model Loaded Successfully!");
        resultText.innerText = "Model Loaded! Please Upload an Image.";
    } catch (error) {
        // If the folder is missing or the path is wrong, this runs.
        console.error("Error loading model:", error);
        resultText.innerText = "Error loading model. Check console (F12).";
    }
}
loadModel(); // Run this function immediately when the page opens.

// =========================================================
// 3. SETUP MEDIAPIPE HANDS
// =========================================================
// MediaPipe is the "Sensor". It finds the hand before we classify it.
const hands = new Hands({locateFile: (file) => {
  // This tells the code to download the MediaPipe engine files from the internet (CDN)
  return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
}});

// Configure the Hand Tracker
hands.setOptions({
  maxNumHands: 1,               // We only want to detect 1 hand at a time
  modelComplexity: 1,           // 1 = Balanced accuracy/speed. 0 = Fast, 2 = Very Accurate
  minDetectionConfidence: 0.3,  // We need 30% confidence that it is a hand
  minTrackingConfidence: 0.3    // We need 30% confidence to keep tracking it
});

// CRITICAL: This line connects the loop.
// It says: "Whenever MediaPipe finishes scanning a photo, run the 'onResults' function."
hands.onResults(onResults);

// =========================================================
// 4. HANDLE IMAGE UPLOAD
// =========================================================
const imageUpload = document.getElementById('imageUpload');

// Listen for when the user picks a file
imageUpload.addEventListener('change', async (event) => {
    const file = event.target.files[0]; // Get the actual file object
    if (file) {
        // Browsers can't read files directly easily, so we create a temporary URL for it
        const imageUrl = URL.createObjectURL(file);
        
        // Put that image into our invisible <img> tag
        videoElement.src = imageUrl;

        // Wait for the image to physically load into the HTML element...
        videoElement.onload = async () => {
            console.log("Image loaded, looking for hands...");
            resultText.innerText = "Scanning hand...";
            
            // ...THEN send that HTML element to MediaPipe to find the skeleton.
            // This triggers the 'onResults' function below.
            await hands.send({image: videoElement});
        };
    }
});

// =========================================================
// 5. MAIN LOGIC: DRAWING & PREDICTION
// =========================================================
// This function runs automatically AFTER MediaPipe processes the image.
// 'results' contains the coordinates of the fingers.
function onResults(results) {
    // A. PREPARE THE CANVAS
    // Resize the drawing board to match the image size
    canvasElement.width = videoElement.naturalWidth;
    canvasElement.height = videoElement.naturalHeight;
    
    canvasCtx.save(); // Save current drawing settings
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height); // Wipe the board clean
    
    // Draw the original uploaded photo onto the white board
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    // B. CHECK FOR HANDS
    // results.multiHandLandmarks is an array of detected hands.
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        
        // Get the first hand found (since we set maxNumHands: 1)
        const landmarks = results.multiHandLandmarks[0];

        // 1. VISUALIZATION
        // Draw the green skeleton lines
        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {color: '#00FF00', lineWidth: 5});
        // Draw the red dots on the knuckles
        drawLandmarks(canvasCtx, landmarks, {color: '#FF0000', lineWidth: 2});
        let lastSpoken = "";

function speak(text) {
    if (text !== lastSpoken) {
        let msg = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(msg);
        lastSpoken = text;
    }
}


        // 2. DATA PREPARATION (The most important math part)
        // MediaPipe gives us objects like {x: 0.5, y: 0.2, z: -0.1}
        // But our AI model expects a simple flat list of numbers: [x, y, x, y...]
        
        
        
        let inputData = [];
        for (let i = 0; i < landmarks.length; i++) {
            inputData.push(landmarks[i].x); // Add X coordinate
            inputData.push(landmarks[i].y); // Add Y coordinate
            // Note: We ignore Z because your Python training likely only used X and Y
        }
        // Result: inputData is now an array of 42 numbers (21 points * 2 coords)

        // 3. PREDICTION
        if (model) {
            // Convert the simple array into a "Tensor" (a shape the AI understands)
            // tensor2d([inputData]) creates a shape of [1, 42] -> 1 sample, 42 features
            const inputTensor = tf.tensor2d([inputData]);
            
            // Pass the tensor into the model to get a prediction
            // 'prediction' will look like: [0.01, 0.98, 0.01] (High probability for the middle one)
            const prediction = model.predict(inputTensor);
            
            // Find the index of the highest number (e.g., Index 1)
            // dataSync() pulls the data out of the GPU memory into standard JS variable
            const resultIndex = prediction.argMax(1).dataSync()[0];
            
            // Map the index (1) to the Label ("Yes")
            const resultLabel = LABELS[resultIndex];

            // 4. UPDATE UI
            console.log("Prediction:", resultLabel);
            resultText.innerText = `Prediction: ${resultLabel}`;
            speak(resultLabel);
            
            // 5. CLEANUP
            // Tensors stay in GPU memory unless you delete them. 
            // If you don't do this, the website will crash after ~100 photos.
            inputTensor.dispose();
            prediction.dispose();
        }
    } else {
        // If MediaPipe didn't find a hand in the photo
        resultText.innerText = "No hand detected in this photo.";
    }
    canvasCtx.restore(); // Restore drawing settings
}
