import './ReminderList.scss';
import useFaceDetect from '../../hooks/usePersonDetect.ts';
import { useEffect } from 'react';

export type ReminderStatus = 'reminder' | 'animation' | 'none';

function ReminderList({
  onShowStatusChange,
  isStopDetect
}: {
  onShowStatusChange: (status: ReminderStatus) => void;
  isStopDetect: boolean
}) {
  const {
    videoRef,
    // containerRef,
    hasFace,
  } = useFaceDetect(isStopDetect);

  const isShow = !!hasFace;

  useEffect(() => {
    if (isShow) {
      onShowStatusChange('reminder');
    } else {
      onShowStatusChange('none');
    }
  }, [isShow, onShowStatusChange]);

  return (
    <div className={`reminder-list${isShow ? ' show' : ''}`}>
      <div
        className="video-container"
        // ref={containerRef}
      >
        <video
          ref={videoRef}
          style={{
            width: '640px',
            height: '480px',
            transform: 'scaleX(-1)',
          }}
          autoPlay
          playsInline
          muted
        ></video>
      </div>
    </div>
  );
}

export default ReminderList;
