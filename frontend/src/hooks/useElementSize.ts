import { RefObject, useEffect, useState } from "react";
import useDebounce from "./useDebounce.ts";

export default function useElementSize(elementRef: RefObject<HTMLElement>): {
  width: number;
  height: number;
  direction: "horizontal" | "vertical";
} {
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      if (elementRef.current) {
        const width = elementRef.current.clientWidth;
        const height = elementRef.current.clientHeight;
        setWidth(width);
        setHeight(height);
      }
    });
    let observerRefValue = null;
    if (elementRef.current) {
      observer.observe(elementRef.current);
      observerRefValue = elementRef.current;
    }
    return () => {
      if (observerRefValue) {
        observer.unobserve(observerRefValue);
      }
    };
  }, [elementRef.current]);

  const debounceWidth = useDebounce(width, 200);
  const debounceHeight = useDebounce(height, 200);

  const direction =
    debounceWidth && debounceHeight
      ? debounceWidth > debounceHeight
        ? "horizontal"
        : "vertical"
      : null;

  return { width: debounceWidth, height: debounceHeight, direction: direction };
}
