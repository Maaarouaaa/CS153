import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';

export const SCENE_DURATIONS = {
  open:   11000,
  dims:   11000,
  score:  12000,
  tokens: 11000,
  close:  10000,
};

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  open:   Scene1,
  dims:   Scene2,
  score:  Scene3,
  tokens: Scene4,
  close:  Scene5,
};

// Cumulative scene start times for audio sync
const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let cumMs = 0;
  for (const [key, ms] of Object.entries(SCENE_DURATIONS)) {
    out[key] = cumMs / 1000;
    cumMs += ms;
  }
  return out;
})();

const AUDIO_SEEK_EPSILON = 0.18;

// Persistent accent line positions per scene
const accentLine = [
  { left: '8%',  top: '62%', width: '38%' },
  { left: '55%', top: '18%', width: '42%' },
  { left: '5%',  top: '32%', width: '28%' },
  { left: '52%', top: '72%', width: '35%' },
  { left: '20%', top: '50%', width: '60%' },
];

const orb1 = [
  { x: '60vw',  y: '10vh' },
  { x: '-10vw', y: '60vh' },
  { x: '70vw',  y: '40vh' },
  { x: '20vw',  y: '5vh'  },
  { x: '40vw',  y: '30vh' },
];
const orb2 = [
  { x: '-5vw',  y: '70vh'  },
  { x: '55vw',  y: '-10vh' },
  { x: '-10vw', y: '30vh'  },
  { x: '65vw',  y: '65vh'  },
  { x: '10vw',  y: '60vh'  },
];

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  muted = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  muted?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentScene, currentSceneKey } = useVideoPlayer({ durations, loop });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '') as keyof typeof SCENE_DURATIONS;
  const sceneIndex = Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey);
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];

  // Notify parent of scene changes
  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  // Sync audio with scene
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
    const targetTime = SCENE_START_SEC[baseSceneKey] ?? 0;
    if (Math.abs(audio.currentTime - targetTime) > AUDIO_SEEK_EPSILON) {
      audio.currentTime = targetTime;
    }
    audio.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted]);

  const acc = accentLine[Math.max(0, sceneIndex)];
  const o1  = orb1[Math.max(0, sceneIndex)];
  const o2  = orb2[Math.max(0, sceneIndex)];

  return (
    <>
      <div
        className="relative w-full h-screen overflow-hidden"
        style={{ background: '#0A0B10', color: '#E8E8E9' }}
      >
        {/* ── Deep background ── */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute w-[55vw] h-[55vw] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.14), transparent)' }}
            animate={{ x: o1.x, y: o1.y }}
            transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.div
            className="absolute w-[45vw] h-[45vw] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.10), transparent)' }}
            animate={{ x: o2.x, y: o2.y }}
            transition={{ duration: 2.8, ease: [0.16, 1, 0.3, 1] }}
          />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>

        {/* ── Midground: persistent accent line ── */}
        <motion.div
          className="absolute h-[1.5px] pointer-events-none"
          style={{ background: 'linear-gradient(90deg, transparent, #3b82f6, transparent)' }}
          animate={{ left: acc.left, top: acc.top, width: acc.width }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* ── Midground: floating geometric accent ── */}
        <motion.div
          className="absolute border border-blue-500/20 rounded-lg pointer-events-none"
          style={{ width: '6vw', height: '6vw' }}
          animate={{
            x: ['72vw', '12vw', '82vw', '35vw', '55vw'][Math.max(0, sceneIndex)],
            y: ['15vh', '65vh', '50vh', '20vh', '70vh'][Math.max(0, sceneIndex)],
            rotate: [0, 45, 90, 135, 180][Math.max(0, sceneIndex)],
            opacity: 0.3,
          }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* ── Scene foreground ── */}
        <AnimatePresence mode="popLayout">
          {SceneComponent && <SceneComponent key={currentSceneKey} />}
        </AnimatePresence>
      </div>

      {/* Audio — lives outside visual stack to avoid layout effects */}
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`}
        preload="auto"
        autoPlay
        muted={muted}
      />
    </>
  );
}
