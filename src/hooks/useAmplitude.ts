import { useEffect, useRef, useState } from "react";
import { usePlayerStore } from "../stores/usePlayerStore";
import { amplitudeAdapter } from "../utils/AmplitudeAdapter";

type UseAmplitudeProps = {
  onPlaying?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
};

export function useAmplitude(props: UseAmplitudeProps) {
  const { onPlaying, onPause, onEnded } = props;
  const onPlayingRef = useRef<() => void>(onPlaying);
  const onPauseRef = useRef<() => void>(onPause);
  const onEndedRef = useRef<() => void>(onEnded);
  useEffect(() => {
    onPlayingRef.current = onPlaying;
    onPauseRef.current = onPause;
    onEndedRef.current = onEnded;
  }, [onPlaying, onPause, onEnded]);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (initialized) {
      return;
    }
    const volume = usePlayerStore.getState().volume;
    if (!initialized) {
      amplitudeAdapter.initialize({
        volume: volume,
      });
      setInitialized(true);
      amplitudeAdapter.on({
        onPlaying: onPlayingRef.current,
        onPause: onPauseRef.current,
        onEnded: onEndedRef.current,
      });
    }
  }, [initialized]);

  return {
    initialized,
  };
}
