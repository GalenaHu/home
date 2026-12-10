import { useRef } from "react";
import MatrixClock from "matrix-clock";
import useElementSize from "../../hooks/useElementSize.ts";
import useDarkMode from "../../hooks/useDarkMode.ts";
import "./style.scss";

interface Props {
    onStatusChanging?: (status: 'changing' | 'done') => void;
}

export default function Clock({onStatusChanging}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { width, height, direction } = useElementSize(containerRef);
  const darkMode = useDarkMode();

  return (
    <div ref={containerRef} className="clock-container">
      {direction ? (
        <MatrixClock
          lightingAngle={30} //TODO：根据光线变化
          direction={direction}
          duration={5}
          randomSpread={5}
          darkMode={darkMode}
          width={width}
          height={height}
          onStatusChanging={onStatusChanging}
        />
      ) : null}
    </div>
  );
}
