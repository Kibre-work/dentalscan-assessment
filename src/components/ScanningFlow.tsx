"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { Camera, CheckCircle2 } from "lucide-react";
import MessageSidebar from "@/components/MessageSidebar";

type StabilityLevel = "unstable" | "almost" | "stable";

const RING_COLOR: Record<StabilityLevel, string> = {
  unstable: "#ef4444",
  almost:   "#f59e0b",
  stable:   "#22c55e",
};

const RING_LABEL: Record<StabilityLevel, string> = {
  unstable: "Hold steady…",
  almost:   "Almost there…",
  stable:   "Perfect — hold!",
};

function useMotionStability(): StabilityLevel {
  const [stability, setStability] = useState<StabilityLevel>("stable");
  const lastSample = useRef<number>(Date.now());

  useEffect(() => {
    if (typeof DeviceMotionEvent === "undefined") {
      setStability("stable");
      return;
    }
    const handler = (e: DeviceMotionEvent) => {
      const now = Date.now();
      if (now - lastSample.current < 100) return;
      lastSample.current = now;
      const ra = e.rotationRate;
      if (!ra) return;
      const magnitude = Math.sqrt(
        (ra.alpha ?? 0) ** 2 + (ra.beta ?? 0) ** 2 + (ra.gamma ?? 0) ** 2
      );
      if (magnitude < 0.4)      setStability("stable");
      else if (magnitude < 1.2) setStability("almost");
      else                      setStability("unstable");
    };
    window.addEventListener("devicemotion", handler);
    return () => window.removeEventListener("devicemotion", handler);
  }, []);

  return stability;
}

function GuidanceOverlay({ label }: { label: string }) {
  const stability = useMotionStability();
  const color = RING_COLOR[stability];
  const hint  = RING_LABEL[stability];

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
      <svg viewBox="0 0 200 120" className="w-[70vw] max-w-xs">
        <defs>
          <mask id="vignette-mask">
            <rect width="200" height="120" fill="white" />
            <ellipse cx="100" cy="60" rx="88" ry="52" fill="black" />
          </mask>
        </defs>
        <rect width="200" height="120" fill="rgba(0,0,0,0.5)" mask="url(#vignette-mask)" />
        <ellipse
          cx="100" cy="60" rx="88" ry="52"
          fill="none" stroke={color} strokeWidth="3" strokeDasharray="8 4"
          style={{ transition: "stroke 0.3s ease" }}
        />
        {([[12,60],[188,60],[100,8],[100,112]] as [number,number][]).map(([x,y],i) => (
          <circle key={i} cx={x} cy={y} r="3" fill={color} style={{ transition: "fill 0.3s ease" }} />
        ))}
      </svg>
      <p className="mt-3 text-white font-semibold text-sm tracking-wide drop-shadow">{label}</p>
      <p className="mt-1 text-xs font-medium drop-shadow" style={{ color, transition: "color 0.3s ease" }}>{hint}</p>
    </div>
  );
}

export default function ScanningFlow() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [camReady, setCamReady] = useState(false);
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [messageOpen, setMessageOpen] = useState(false);

  const VIEWS = [
    { label: "Front View",  instruction: "Smile and look straight at the camera." },
    { label: "Left View",   instruction: "Turn your head to the left." },
    { label: "Right View",  instruction: "Turn your head to the right." },
    { label: "Upper Teeth", instruction: "Tilt your head back and open wide." },
    { label: "Lower Teeth", instruction: "Tilt your head down and open wide." },
  ];// five arrayes.

  useEffect(() => {// my Camera Setup
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCamReady(true);
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    startCamera();
  }, []);

  useEffect(() => {
    if (currentStep === 5) {
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId: "demo-scan-001", status: "completed" }),
      }).catch(console.error);
    }
  }, [currentStep]);

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setCapturedImages((prev) => [...prev, dataUrl]);
      setCurrentStep((prev) => prev + 1);
    }
  }, []);

  return (
    <div className="flex flex-col items-center bg-black min-h-screen text-white">
      <div className="p-4 w-full bg-zinc-900 border-b border-zinc-800 flex justify-between">
        <h1 className="font-bold text-blue-400">DentalScan AI</h1>
        <span className="text-xs text-zinc-500">
          Step {Math.min(currentStep + 1, 5)}/5
        </span>
      </div>

      <div className="relative w-full max-w-md aspect-[3/4] bg-zinc-950 overflow-hidden flex items-center justify-center">
        {currentStep < 5 ? (
          <>
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            {camReady && <GuidanceOverlay label={VIEWS[currentStep].label} />}
            <div className="absolute bottom-10 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent text-center">
              <p className="text-sm font-medium">{VIEWS[currentStep].instruction}</p>
            </div>
          </>
        ) : (
          <div className="text-center p-10">
            <CheckCircle2 size={48} className="text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold">Scan Complete</h2>
            <p className="text-zinc-400 mt-2">Uploading results…</p>
            <button
              onClick={() => setMessageOpen(true)}
              className="mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-medium transition-colors"
            >
              💬 Message your clinic
            </button>
          </div>
        )}
      </div>

      <div className="p-10 w-full flex justify-center">
        {currentStep < 5 && (
          <button
            onClick={handleCapture}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
              <Camera className="text-black" />
            </div>
          </button>
        )}
      </div>

      <div className="flex gap-2 p-4 overflow-x-auto w-full">
        {VIEWS.map((v, i) => (
          <div
            key={i}
            className={`w-16 h-20 rounded border-2 shrink-0 ${
              i === currentStep ? "border-blue-500 bg-blue-500/10" : "border-zinc-800"
            }`}
          >
            {capturedImages[i] ? (
              <img src={capturedImages[i]} className="w-full h-full object-cover" alt={v.label} />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] text-zinc-700">
                {i + 1}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Message Sidebar */}//connects the scan result to a clinic communication flow
      <MessageSidebar
        patientId="patient-001"
        currentSender="patient"
        isOpen={messageOpen}
        onClose={() => setMessageOpen(false)}
      />
    </div>
  );
}