# 🖐️ Hand Gesture Recognition (Image Upload)


A web-based AI tool that analyzes uploaded images to detect hand gestures. 

Users can upload or drag-and-drop an image, and the application uses **MediaPipe** and a custom **TensorFlow.js** model to identify the gesture, display the result, and speak it aloud using Text-to-Speech.

## 🎯 The Problem It Solves

### 1. Self-Paced Learning Tool
For students learning Sign Language, this tool acts as a "Digital Teacher." They can take a photo of their hand, upload it, and instantly verify if they are performing the sign correctly (e.g., getting feedback that their "Fist" is correctly recognized as "Yes").

### 2. Automated Image Tagging
In content creation or digital archives, sorting thousands of photos by hand is tedious. This system demonstrates how AI can automatically tag and categorize images based on the human gestures inside them (e.g., separating all "Thumbs Up" photos from "Waves").

### 3. Accessible Photo Translation
Allows users to upload a photo containing a hand sign and receive an audio translation, helping understand static images or signs in digital communications.

## 🚀 Features

* **📁 Image Upload Support:** Analyze photos (`.jpg`, `.png`) directly from your device.
* **🗣️ Text-to-Speech:** The AI reads the detected gesture name out loud.
* **🧠 Advanced Detection:** Uses MediaPipe to find hands even in complex static images.
* **✋ 6 Supported Gestures:**
    * 👋 **Hello** (Open Palm)
    * ✊ **Yes** (Fist)
    * 👎 **No** (Thumbs Down)
    * 👌 **Perfect** (OK Sign)
    * ✌️ **Thank You** (Peace Sign)
    * 🛑 **Bye** (Stop Sign)

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, JavaScript
* **AI Engine:** TensorFlow.js
* **Feature Extraction:** MediaPipe Hands (Static Image Mode)
* **Model Training:** Python (Keras), Google Colab
* **Dataset:** HaGRID (HAnd Gesture Recognition Image Dataset)

## 📂 Project Structure

```text
├── index.html          # User interface (Upload button & Canvas)
├── script.js           # Logic for handling uploads and AI prediction
├── style.css           # Styling
├── server.js           # (Optional) Simple local server
├── tfjs_model_sign/    # The trained AI model
│   ├── model.json      # Architecture
│   └── group1-shard1of1.bin  # Weights
└── README.md           # Documentation