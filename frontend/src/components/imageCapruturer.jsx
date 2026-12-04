import { useRef, useState } from "react";

export default function useImageCapture() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  const start = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });

    streamRef.current = stream;
    videoRef.current.srcObject = stream;

    videoRef.current.onloadedmetadata = () => {
      setIsReady(true); // 🔥 THIS TRIGGERS RE-RENDER
      videoRef.current.play();
    };
  };

  const capture = async () => {
    const v = videoRef.current;
    // videoWidth is 0 until the camera has delivered a frame (slow on phones)
    if (!v || !v.videoWidth) throw new Error("Camera not ready");

    // Downscale to max 1024px wide and encode as JPEG so the photo is small
    // enough to be stored directly in MongoDB (see submitFeedbackForUser)
    const scale = Math.min(1, 1024 / v.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(v.videoWidth * scale);
    canvas.height = Math.round(v.videoHeight * scale);
    canvas.getContext("2d").drawImage(v, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Capture failed"))),
        "image/jpeg",
        0.8
      );
    });
  };

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setIsReady(false);
  };

  return {
    videoRef,
    start,
    capture,
    stop,
    isReady, // 👈 expose state
  };
}
