import { FC, useEffect, useState } from 'react';
import { LyricPlayer } from '@applemusic-like-lyrics/react';
import { parseTTML, parseLrc } from '@applemusic-like-lyrics/lyric';
import type { LyricLine } from '@applemusic-like-lyrics/core';

import useWebSocket from '../../hooks/useWebSocket.ts';
import { LyricType, MusicInfo, MusicResource } from './types.ts';
import BgRender from './components/BgRender/index.tsx';
import useCurrentTime from '../../hooks/useCurrentTime.ts';
import './style.scss';

type ParseMethod = (lyric: string) => LyricLine[];

function getParseMethodByType(type: LyricType): ParseMethod | null {
  switch (type) {
    case 'ttml':
      return (lyric: string) => {
        return parseTTML(lyric).lines;
      };
    case 'lrc':
      return (lyric: string) => {
        return parseLrc(lyric);
      };
    default:
      return null;
  }
}

export const Music: FC<{
  onMusicStatusChange: (isPlaying: boolean) => void;
}> = ({onMusicStatusChange}) => {
  const [info, setInfo] = useState<MusicInfo>();
  // const [resource, setResource] = useState<MusicResource>();
  const [currentTime, setCurrentTime] = useState(0); //毫秒
  const [lyricLines, setLyricLines] = useState<LyricLine[]>();

  const ws = useWebSocket();
  useEffect(() => {
    ws.register('music/info', (data: MusicInfo) => {
      if (data.mediaStatus === 'playing') {
        setInfo(data);
        setCurrentTime(Number(data.mediaPosition) * 1000);
      } else {
        setInfo(undefined);
        setCurrentTime(0);
      }
      // setResource(undefined);
      setLyricLines(undefined);
    });
    return () => {
      ws.unRegister('music/info');
    };
  }, []);

  useEffect(() => {
    ws.register('music/resource', (data: MusicResource) => {
      if (data.lyric && data.title === info.mediaTitle) {
        // setResource(data);
        const parseMethod = getParseMethodByType(data.lyricType);
        if (parseMethod) {
          const parsedResult = parseMethod(data?.lyric);
          setLyricLines(parsedResult);
        } else {
          console.error('不支持的歌词格式');
        }
      }
    });

    return () => {
      ws.unRegister('music/resource');
    };
  }, [info]);

  useEffect(() => {
    onMusicStatusChange(!!info);
  }, [info, onMusicStatusChange]);

  const displayTime = useCurrentTime(
    currentTime,
    info?.mediaStatus || 'paused',
    info?.mediaTitle || ''
  );

  if (!info) {
    return null;
  }

  return (
    <div
      className={`music-container`}
      style={{ opacity: `${!info ? '0' : '1'}` }}
    >
      <BgRender className="bg-render" album={info?.entityPicture} />
      <>
        <div className={`${lyricLines ? 'header' : 'full-page'}`}>
          <img
            className="album-img"
            src={info.entityPicture}
            alt=""
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="info">
            <div className="title">{info.mediaTitle}</div>
            <div className="artist">{info.mediaArtist}</div>
          </div>
        </div>
        {lyricLines && (
          <LyricPlayer
            style={{
              fontWeight: 'bold',
              position: 'absolute',
              top: '160px',
              left: '0',
              width: '100%',
              height: '100%',
              maxWidth: '100%',
              maxHeight: '100%',
              contain: 'paint layout',
              overflow: 'hidden',
              mixBlendMode: 'plus-lighter',
              maskImage: 'linear-gradient(to top, black 80%, transparent 100%)',
            }}
            alignPosition={0.15}
            playing={info.mediaStatus === 'playing'}
            lyricLines={lyricLines} //设置歌词
            currentTime={displayTime} //通过逐帧调用函数，设置播放时间
          />
        )}
      </>
    </div>
  );
};

export default Music;
