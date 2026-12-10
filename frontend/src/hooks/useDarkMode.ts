import {useEffect, useState} from "react";

export default function useDarkMode() {
    const [darkMode, setDarkMode] = useState(false);
    useEffect(() => {
        const mqList = window.matchMedia('(prefers-color-scheme: dark)');

        setDarkMode(mqList.matches);

        const handleChange = (event: MediaQueryListEvent) => {
            if (event.matches) {
                setDarkMode(true)
            } else {
                setDarkMode(false)
            }
        }

        mqList.addEventListener('change', handleChange);
        return () => {
            mqList.removeEventListener('change', handleChange);
        }
    }, []);
    return darkMode;
}