import React, { useRef, useEffect, useState } from 'react';
import { CameraOff, AlertTriangle } from 'lucide-react';

interface CameraFeedProps {
  isActive: boolean;
  onFrameCapture: (base64Image: string) => void;
  intervalMs?: number;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ 
  isActive, 
  onFrameCapture, 
  intervalMs = 3000 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Keep the latest callback in a ref to avoid resetting the interval when parent re-renders
  const onFrameCaptureRef = useRef(onFrameCapture);

  useEffect(() => {
    onFrameCaptureRef.current = onFrameCapture;
  }, [onFrameCapture]);

  // Handle stream lifecycle
  useEffect(() => {
    let mediaStream: MediaStream | null = null;

    const startStream = async () => {
      try {
        setError(null);
        mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 }
          } 
        });
        setStream(mediaStream);
      } catch (err) {
        setError("Não foi possível acessar a câmera. Verifique as permissões.");
        console.error("Error accessing camera:", err);
        setStream(null);
      }
    };

    if (isActive) {
      startStream();
    } else {
      setStream(null);
    }

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isActive]);

  // Attach stream to video element safely
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Capture frames loop
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;

    if (isActive && stream) {
      intervalId = setInterval(() => {
        if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          const context = canvas.getContext('2d');

          // Ensure video is actually playing and has data
          if (video.readyState === video.HAVE_ENOUGH_DATA && context && !video.paused && !video.ended) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            try {
              // Quality increased to 0.8 for better emotion detection
              const base64Image = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
              // Call the ref version of the function
              onFrameCaptureRef.current(base64Image);
            } catch (e) {
              console.error("Error capturing frame:", e);
            }
          }
        }
      }, intervalMs);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isActive, stream, intervalMs]); // Removed onFrameCapture from deps

  return (
    <div className="relative w-full max-w-md aspect-[4/3] bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 group">
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-4 text-center">
          <AlertTriangle className="w-12 h-12 mb-2" />
          <p>{error}</p>
        </div>
      ) : !isActive ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
          <CameraOff className="w-16 h-16 mb-2 opacity-50" />
          <p>Câmera desligada</p>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
          />
          {/* Visual scanning overlay */}
          <div className="scan-line"></div>
          <div className="absolute top-4 right-4 flex items-center space-x-2 bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full z-20">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-white font-mono">AO VIVO</span>
          </div>
        </>
      )}
      
      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};