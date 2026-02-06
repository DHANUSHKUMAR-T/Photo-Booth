const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const statusText = document.getElementById("status");

// 🔢 UI elements
const countdownEl = document.getElementById("countdown");
const flashEl = document.getElementById("flash");

// 🖼️ PNG frame
const FRAME_IMAGE = "assets/frames/frame1.png";

// 🔒 SESSION (CREATE ONCE)
const sessionId = "session_" + Date.now();
const MAX_PHOTOS = 3;
let isRunning = false;

// 🔐 SAFETY CHECK
const emails = JSON.parse(localStorage.getItem("emails"));
if (!emails || emails.length === 0) {
  alert("Email missing. Redirecting.");
  window.location.replace("index.html");
}

// 🎥 Start camera
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
    video.onloadedmetadata = () => {
      if (isRunning) return;
      isRunning = true;
      statusText.innerText = "Camera ready 🎥";
      startCaptureFlow();
    };
  })
  .catch(err => {
    console.error(err);
    statusText.innerText = "Camera access denied ❌";
  });

// 🎯 MAIN FLOW (RUNS ONLY ONCE)
async function startCaptureFlow() {
  for (let i = 1; i <= MAX_PHOTOS; i++) {
    await showCountdown();
    await blinkFlash();
    await captureAndUpload(i);
    await delay(1500); // gap between photos
  }
  await sendMailAutomatically();
}

// ⏳ Delay helper
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ⏱️ Countdown: 3 → 2 → 1 → Cheese
async function showCountdown() {
  countdownEl.style.display = "block";

  const steps = ["3", "2", "1", "Cheese 😄"];
  for (const step of steps) {
    countdownEl.innerText = step;
    await delay(700);
  }

  countdownEl.style.display = "none";
}

// ⚡ Flash / blink effect
async function blinkFlash() {
  flashEl.style.opacity = "1";
  await delay(120);
  flashEl.style.opacity = "0";
}

// 📸 Capture → Frame → Upload
function captureAndUpload(index) {
  return new Promise((resolve, reject) => {
    const width = video.videoWidth;
    const height = video.videoHeight;

    if (!width || !height) {
      reject("Camera not ready");
      return;
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // 1️⃣ Camera image
    ctx.drawImage(video, 0, 0, width, height);

    // 2️⃣ Frame overlay
    const frameImg = new Image();
    frameImg.src = FRAME_IMAGE;

    frameImg.onload = () => {
      ctx.drawImage(frameImg, 0, 0, width, height);

      canvas.toBlob(async blob => {
        if (!blob) {
          reject("Blob failed");
          return;
        }

        const formData = new FormData();
        formData.append("photo", blob, `photo_${index}.png`);

        try {
          const res = await fetch(
            `${API_BASE}/api/upload?sessionId=${sessionId}`,
            { method: "POST", body: formData }
          );

          if (!res.ok) throw new Error("Upload failed");
          resolve();
        } catch (err) {
          reject(err);
        }
      }, "image/png");
    };

    frameImg.onerror = reject;
  });
}

// ✉️ Send email (RUNS ONCE)
async function sendMailAutomatically() {
  statusText.innerText = "Sending email ✉️";

  try {
    const res = await fetch(`${API_BASE}/api/mail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, emails })
    });

    if (!res.ok) throw new Error("Mail failed");

    stopCamera();
    localStorage.removeItem("emails");

    document.body.innerHTML = `
      <h1 style="color:white;">✅ Successfully Sent</h1>
      <p style="color:white;">3 photos emailed 🎉</p>
      <button style="
        padding:12px 22px;
        font-size:16px;
        margin-top:20px;
        cursor:pointer"
        onclick="window.location.href='index.html'">
        ⬅ Back / Start Again
      </button>
    `;
  } catch (err) {
    console.error(err);
    statusText.innerText = "❌ Email failed";
  }
}

// 🛑 Stop camera completely
function stopCamera() {
  const stream = video.srcObject;
  if (stream) stream.getTracks().forEach(t => t.stop());
  video.srcObject = null;
}
