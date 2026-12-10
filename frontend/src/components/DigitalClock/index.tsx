import { FC, useEffect, useState } from "react";
import "./style.scss";
import useDarkMode from "../../hooks/useDarkMode.ts";

export interface DigitalClockProps {
  isShow: boolean;
  color?: "white" | "dark";
}

const DigitalClock: FC<DigitalClockProps> = (props) => {
  const getTime = () => {
    return new Date().toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };
  const [time, setTime] = useState(getTime());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(getTime());
    }, 1000);
    return () => {
      if (timer) {
        clearInterval(timer);
      }
    };
  }, []);

  let darkMode = useDarkMode();
  if (props.color) {
    darkMode = props.color === "white";
  }

  if (!props.isShow) {
    return null;
  }

  return (
    <div className={`digital-clock ${darkMode ? "white" : "dark"}`}>{time}</div>
  );
};

export default DigitalClock;
