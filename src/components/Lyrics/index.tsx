import { useEffect, useRef } from "react";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { LyricsController } from "@/utils/Lyrica/LyricsController";
import { audioAdapter } from "@/utils/AudioAdapter";
import "./style.css";

export function Lyrics() {
  const playingSong = usePlayerStore((state) => state.playingSong);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const { lyrics, id } = playingSong ?? {};
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<LyricsController | null>(null);

  useEffect(() => {
    const lrc = playingSong?.lyrics;
    const container = containerRef.current;

    if (!lrc || !container) {
      container?.replaceChildren();
      controllerRef.current = null;
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
    const controller = new LyricsController({
      audio: audioAdapter.getAudio(),
      container,
    });
    controller.setLyrics(lrc);
    controllerRef.current = controller;

    // 切歌时若已在播放，立刻跟上
    if (isPlaying) {
      controller.play();
    }

    return () => {
      controller.destroy();
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
    // isPlaying 不放进 deps，避免每次播放/暂停都重建实例
  }, [id, lyrics]);

  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;

    if (isPlaying) {
      controller.play();
    } else {
      controller.pause();
    }
  }, [isPlaying]);

  if (!lyrics || !id) {
    return (
      <div
        title="歌词为空"
        className="lyrics-container flex flex-col items-center justify-center text-[#FFFFFF4D]"
      >
        <span>暂无歌词</span>
      </div>
    );
  }

  return <div ref={containerRef} className="lyrics-container" />;
}
