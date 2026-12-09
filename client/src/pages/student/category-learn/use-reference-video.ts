import { useRef, useState } from "react";

// The reference video's ref plus what the Again / Slow buttons do to it.
export function useReferenceVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [slow, setSlow] = useState(false);
  const again = () => {
    if (!video.current) return;
    video.current.currentTime = 0;
    void video.current.play();
  };
  const toggleSlow = () => {
    setSlow(!slow);
    if (video.current) video.current.playbackRate = slow ? 1 : 0.5;
  };
  return { video, slow, again, toggleSlow };
}
