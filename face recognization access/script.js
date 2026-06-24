const video = document.getElementById('video');
const loader = document.getElementById('loader');
const statusText = document.getElementById('status-text');

const statusVal = document.getElementById('status-val');
const ageVal = document.getElementById('age-val');
const genderVal = document.getElementById('gender-val');
const expressionVal = document.getElementById('expression-val');

// Load face-api.js models from local directory
Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
    faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
    faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
    faceapi.nets.faceExpressionNet.loadFromUri('/models'),
    faceapi.nets.ageGenderNet.loadFromUri('/models')
]).then(startVideo).catch(err => {
    console.error("Failed to load models. Check if they exist in the /models directory.", err);
    statusText.innerText = "Error Loading Models";
    statusText.style.color = "#ef4444";
});

function startVideo() {
    statusText.innerText = "Connecting Webcam...";
    navigator.mediaDevices.getUserMedia(
        { video: {} }
    ).then(stream => {
        video.srcObject = stream;
    }).catch(err => {
        console.error(err);
        statusText.innerText = "Webcam Access Denied";
        statusText.style.color = "#ef4444";
    });
}

video.addEventListener('play', () => {
    const canvas = document.getElementById('overlay');
    
    // We match canvas dimensions to the video resolution
    const displaySize = { width: video.videoWidth || 720, height: video.videoHeight || 560 };
    faceapi.matchDimensions(canvas, displaySize);
    
    // Hide loader overlay
    loader.style.opacity = '0';
    setTimeout(() => { loader.style.display = 'none'; }, 300);
    
    statusVal.innerText = "Scanning...";

    setInterval(async () => {
        // Detect face and specific attributes
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions()
            .withAgeAndGender();
            
        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw the bounding box and landmarks
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
        
        if (detections.length > 0) {
            statusVal.innerText = "Face Detected";
            statusVal.style.color = "#4ade80"; // green

            const face = detections[0];
            
            // Age & Gender
            ageVal.innerText = Math.round(face.age) + " years";
            genderVal.innerText = face.gender;
            
            // Expressions
            const expressions = face.expressions;
            // Find highest probability expression
            const highestExpression = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
            expressionVal.innerText = highestExpression;
            
            // Optional glow effect when detecting
            document.querySelector('.video-container').style.boxShadow = '0 0 30px rgba(74, 222, 128, 0.4)';
            document.querySelector('.video-container').style.borderColor = 'rgba(74, 222, 128, 0.4)';
        } else {
            statusVal.innerText = "Scanning...";
            statusVal.style.color = "var(--text-primary)";
            ageVal.innerText = "-";
            genderVal.innerText = "-";
            expressionVal.innerText = "-";
            
            // Reset glow
            document.querySelector('.video-container').style.boxShadow = '0 0 20px var(--accent-glow)';
            document.querySelector('.video-container').style.borderColor = 'var(--glass-border)';
        }
    }, 100);
});
