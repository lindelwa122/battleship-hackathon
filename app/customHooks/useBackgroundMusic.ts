"use client";

import { useRef, useEffect } from "react";

export function useBackgroundMusic() {
  const backgroundAudioRef = useRef<HTMLAudioElement | null>(null);
  const effectsAudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio elements only on the client side
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Initialize background music audio element
      if (!backgroundAudioRef.current) {
        backgroundAudioRef.current = new Audio();
        backgroundAudioRef.current.loop = true;
        backgroundAudioRef.current.volume = 0.5; // Adjust as needed
      }

      // Initialize sound effects audio element
      if (!effectsAudioRef.current) {
        effectsAudioRef.current = new Audio();
        effectsAudioRef.current.loop = false;
        effectsAudioRef.current.volume = 0.8; // Adjust as needed
      }
    }
  }, []);

  const playMusic = (src: string) => {
    const isEffect = src.includes("win") || src.includes("lose") || src.includes("sink");
    
    if (isEffect) {
      // Play sound effect without interrupting background music
      if (effectsAudioRef.current) {
        effectsAudioRef.current.src = src;
        effectsAudioRef.current.play().catch((err) => {
          console.warn("Sound effect play failed:", err);
        });
      }
    } else {
      // Play background music
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.src = src;
        backgroundAudioRef.current.play().catch((err) => {
          console.warn("Background music play failed:", err);
        });
      }
    }
  };

  const pauseMusic = () => {
    backgroundAudioRef.current?.pause();
  };

  const pauseEffects = () => {
    effectsAudioRef.current?.pause();
  };

  const stopMusic = () => {
    if (backgroundAudioRef.current) {
      backgroundAudioRef.current.pause();
      backgroundAudioRef.current.currentTime = 0;
    }
  };

  const setMusicVolume = (volume: number) => {
    if (backgroundAudioRef.current) {
      backgroundAudioRef.current.volume = Math.max(0, Math.min(1, volume));
    }
  };

  const setEffectsVolume = (volume: number) => {
    if (effectsAudioRef.current) {
      effectsAudioRef.current.volume = Math.max(0, Math.min(1, volume));
    }
  };

  return { 
    playMusic, 
    pauseMusic, 
    pauseEffects, 
    stopMusic, 
    setMusicVolume, 
    setEffectsVolume 
  };
}