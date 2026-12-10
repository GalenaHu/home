import Clock from './components/Clock/index.tsx';
import Music from './components/Music/index.tsx';
import ReminderList, {
  ReminderStatus,
} from './components/Reminder/ReminderList.tsx';
import DigitalClock, {
  DigitalClockProps,
} from './components/DigitalClock/index.tsx';
import { useCallback, useState } from 'react';

export default function Home() {
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [reminderStatus, setReminderStatus] = useState<ReminderStatus>('none');
  const [clocksStatus, setClocksStatus] = useState<'changing' | 'done'>('done');

  const handleMusicStatusChange = useCallback((isPlaying: boolean) => {
    setIsMusicPlaying(isPlaying);
  }, []);

  const handleReminderStatusChange = useCallback((status: ReminderStatus) => {
    setReminderStatus(status);
  }, []);

  const onStatusChanging = useCallback((status: 'changing' | 'done') => {
    setClocksStatus(status);
  }, []);

  const digitalClockProps: DigitalClockProps = {
    isShow: isMusicPlaying || reminderStatus === 'reminder',
    color: isMusicPlaying ? 'white' : undefined,
  };
  return (
    <>
      <DigitalClock {...digitalClockProps} />
      <ReminderList onShowStatusChange={handleReminderStatusChange} isStopDetect={clocksStatus === 'changing'}/>
      <Music onMusicStatusChange={handleMusicStatusChange} />
      <Clock onStatusChanging={onStatusChanging} />
    </>
  );
}
