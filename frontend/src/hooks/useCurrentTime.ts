import { useEffect, useRef, useState } from "react";
import { MediaStatus } from "../components/Music/types.ts";

const DISPLAY_TIME_FIX = 1500;

/**
 * 高精度时间 Hook
 * @param currentTime 媒体当前播放位置（毫秒）
 * @param mediaStatus 当前播放状态
 * @param mediaTitle 当前媒体标题（用于重置）
 * @returns displayTime 当前应展示的高精度播放时间（毫秒）
 */
export default function useHighPrecisionTime(
  currentTime: number,
  mediaStatus: MediaStatus,
  mediaTitle: string,
): number {
  const [displayTime, setDisplayTime] = useState(currentTime);

  // 保存上一次 currentTime 和 mediaTitle，用于比较
  const lastCurrentTimeRef = useRef(currentTime);
  const lastTitleRef = useRef(mediaTitle);

  // requestAnimationFrame 的 ID
  const rafRef = useRef<number>(null);
  const startTimeRef = useRef<number>(null); // 高精度计时起始时间

  useEffect(() => {
    // 如果 currentTime 或 mediaTitle 改变，重置 displayTime
    if (
      currentTime !== lastCurrentTimeRef.current ||
      mediaTitle !== lastTitleRef.current
    ) {
      lastCurrentTimeRef.current = currentTime;
      lastTitleRef.current = mediaTitle;
      setDisplayTime(currentTime);
      startTimeRef.current = undefined;
    }
  }, [currentTime, mediaTitle]);

  useEffect(() => {
    const update = (now: number) => {
      if (startTimeRef.current === undefined) {
        startTimeRef.current = now;
      }

      const elapsed = now - startTimeRef.current;
      setDisplayTime(lastCurrentTimeRef.current + elapsed);
      rafRef.current = requestAnimationFrame(update);
    };

    if (mediaStatus === "playing") {
      rafRef.current = requestAnimationFrame(update);
    }

    return () => {
      if (rafRef.current !== undefined) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [mediaStatus]);

  return Math.floor(displayTime) + DISPLAY_TIME_FIX;
}
