
import React, { useRef, useEffect, useState } from 'react';
import { Camera, Upload, Video as VideoIcon, RefreshCw } from 'lucide-react';

interface VideoMonitorProps {
  isActive: boolean;
  onFrameCapture: (base64Image: string) => void;
  mode: 'camera' | 'upload';
  setMode: (mode: 'camera' | 'upload') => void;
}

const VideoMonitor: React.FC<VideoMonitorProps> = ({ isActive, onFrameCapture, mode, setMode }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [videoFile, setVideoFile] = useState<string | null>(null);

  // Initialize Camera
  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [mode]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoFile(url);
      setMode('upload');
      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = url;
      }
    }
  };

  // Capture Frames Loop
  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        captureFrame();
      }, 5000); // Analyze every 5 seconds
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Ensure video has dimensions
      if (video.videoWidth === 0 || video.videoHeight === 0) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Get Base64 image
        const base64 = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];
        onFrameCapture(base64);
      }
    }
  };

  return (
    <div className="relative w-full h-full bg-black rounded-2xl overflow-hidden border border-slate-700 group">
      {/* Hidden Canvas for Processing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        loop={mode === 'upload'}
        className="w-full h-full object-cover opacity-80"
      />

      {/* Overlay UI */}
      <div className="absolute top-4 left-4 flex gap-2 z-20">
        <button
          onClick={() => setMode('camera')}
          className={`p-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-all ${
            mode === 'camera' ? 'bg-blue-600 text-white' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <Camera className="w-4 h-4" /> Live Cam
        </button>
        <label className={`p-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
            mode === 'upload' ? 'bg-blue-600 text-white' : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
          }`}>
          <Upload className="w-4 h-4" /> Upload Video
          <input type="file" accept="video/*" className="hidden" onChange={handleFileUpload} />
        </label>
      </div>

      {isActive && (
        <div className="absolute top-4 right-4 z-20 bg-red-500/90 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full" />
          ANALYZING
        </div>
      )}

      {!isActive && mode === 'camera' && !stream && (
        <div className="absolute inset-0 flex items-center justify-center text-slate-500">
          <p>Camera inactive</p>
        </div>
      )}
      
       {!isActive && mode === 'upload' && !videoFile && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-2">
          <VideoIcon className="w-12 h-12 opacity-50" />
          <p>Select a video file to analyze</p>
        </div>
      )}
    </div>
  );
};

export default VideoMonitor;
