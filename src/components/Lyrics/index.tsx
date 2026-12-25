import { useEffect, useRef } from "react";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { LyricsController } from "@/utils/LyricsController";
import { amplitudeAdapter } from "@/utils/AmplitudeAdapter";
import "./style.css";

export function Lyrics() {
  const playingSong = usePlayerStore((state) => state.playingSong);
  const { lyrics, id } = playingSong ?? {};
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lyrics = playingSong?.lyrics;
    const container = containerRef.current;

    if (!lyrics || !container) {
      container?.replaceChildren();
      return;
    }

    const controller = new LyricsController({
      audio: amplitudeAdapter.getAudio(),
      container,
    });

    controller.setLyrics(lyrics);

    return () => {
      controller.destroy();
    };
  }, [id, lyrics]);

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
