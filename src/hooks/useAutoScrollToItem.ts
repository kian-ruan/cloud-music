import { useEffect, useRef } from "react";

export function useAutoScrollToItem<
  TContainer extends HTMLElement,
  TItem extends HTMLElement,
>(activeItemKey: unknown) {
  const containerRef = useRef<TContainer | null>(null);
  const activeItemRef = useRef<TItem | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const activeItem = activeItemRef.current;

    if (!container || !activeItem) return;

    const containerRect = container.getBoundingClientRect();
    const itemRect = activeItem.getBoundingClientRect();

    if (itemRect.top < containerRect.top) {
      container.scrollTo({
        top: container.scrollTop + itemRect.top - containerRect.top,
        behavior: "smooth",
      });
    } else if (itemRect.bottom > containerRect.bottom) {
      container.scrollTo({
        top: container.scrollTop + itemRect.bottom - containerRect.bottom,
        behavior: "smooth",
      });
    }
  }, [activeItemKey]);

  return { containerRef, activeItemRef };
}
