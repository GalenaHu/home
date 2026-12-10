import { useEffect, useRef } from "react";
import drawImage from "./drawImage.ts";

const BgRender = (props) => {
  const { className, album } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvasRef.current && album) {
      drawImage(album, canvasRef.current);
    }
  }, [album]);
  return <canvas className={className} ref={canvasRef}></canvas>;
};

export default BgRender;
