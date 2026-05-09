import React, { useEffect, useRef, useState } from 'react';

interface WaveformProps {
  isPlaying: boolean;
  bpm: number;
}

export const Waveform: React.FC<WaveformProps> = ({ isPlaying, bpm }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  const dataPoints = useRef<number[]>([]);
  const lastTimeRef = useRef<number>(0);
  const phaseRef = useRef<number>(0);

  // Constants for ECG pulse shape (P, QRS, T)
  const generateECGValue = (phase: number) => {
    // Normalizing phase to [0, 1]
    const p = phase % 1;
    
    // Baseline noise
    let val = (Math.random() - 0.5) * 0.02;

    // P wave
    if (p > 0.1 && p < 0.2) {
      val += 0.1 * Math.sin(Math.PI * (p - 0.1) / 0.1);
    }
    // QRS complex
    if (p > 0.35 && p < 0.45) {
      const qrsP = (p - 0.35) / 0.1;
      if (qrsP < 0.2) val -= qrsP * 2; // Q
      else if (qrsP < 0.6) val += (qrsP - 0.2) * 10 - 0.4; // R
      else if (qrsP < 0.8) val -= (qrsP - 0.6) * 12 + 3.6; // S
      else val += (qrsP - 0.8) * 4 - 2.4; // Return to baseline
    }
    // T wave
    if (p > 0.6 && p < 0.8) {
      val += 0.15 * Math.sin(Math.PI * (p - 0.6) / 0.2);
    }

    return val;
  };

  const animate = (time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    if (isPlaying) {
      // Advance phase based on BPM
      // BPM / 60 = beats per second
      const phaseDelta = (bpm / 60) * (deltaTime / 1000);
      phaseRef.current += phaseDelta;

      // Add new data point
      const newVal = generateECGValue(phaseRef.current);
      dataPoints.current.push(newVal);

      // Keep only last N points for scrolling
      if (dataPoints.current.length > 500) {
        dataPoints.current.shift();
      }
    }

    draw();
    requestRef.current = requestAnimationFrame(animate);
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear background
    ctx.fillStyle = '#0F1218';
    ctx.fillRect(0, 0, width, height);

    // Draw Grid
    ctx.strokeStyle = '#1e293b'; // Slate-800
    ctx.lineWidth = 1;
    
    // Vertical grid
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    // Horizontal grid
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Sub-grid
    ctx.strokeStyle = '#1a1f29';
    for (let x = 0; x < width; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Draw ECG Line
    if (dataPoints.current.length < 2) return;

    ctx.strokeStyle = '#34d399'; // Emerald-400
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#10b981'; // Emerald-500

    ctx.beginPath();
    const step = width / (dataPoints.current.length - 1);
    dataPoints.current.forEach((val, i) => {
      const x = i * step;
      const y = height / 2 - val * (height * 0.4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Reset shadow for performance
    ctx.shadowBlur = 0;
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, bpm]);

  // Handle Resize
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ob = new ResizeObserver((entries) => {
      if (entries[0] && canvasRef.current) {
        canvasRef.current.width = entries[0].contentRect.width;
        canvasRef.current.height = entries[0].contentRect.height;
      }
    });
    if (containerRef.current) ob.observe(containerRef.current);
    return () => ob.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full bg-[#0F1218] rounded-2xl overflow-hidden border border-slate-800/50 relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#2d3748 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
      <canvas ref={canvasRef} className="w-full h-full block relative z-10" />
      <div className="absolute top-4 left-4 flex gap-2 z-20">
        <div className="flex items-center gap-1.5 bg-slate-900/80 backdrop-blur px-2 py-1 rounded border border-slate-700 text-[10px] text-slate-400 font-mono uppercase tracking-wider font-bold">
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse' : 'bg-red-500'}`} />
          {isPlaying ? 'Live Feed' : 'Paused'}
        </div>
        <div className="bg-slate-900/80 backdrop-blur px-2 py-1 rounded border border-slate-700 text-[10px] text-slate-400 font-mono uppercase tracking-wider font-bold">
          DÉRIVATION II
        </div>
      </div>
    </div>
  );
};
