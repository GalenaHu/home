import React, { useEffect, useRef, useState } from 'react';
import {
  Detection,
  FaceDetector,
  FaceDetectorOptions,
  FilesetResolver,
} from '@mediapipe/tasks-vision';

const MEDIA_PIPE_WASM = import.meta.env.VITE_MEDIA_PIPE_WASM;
const MEDIA_PIPE_MODEL = import.meta.env.VITE_MEDIA_PIPE_MODEL;

interface UseFaceDetectResult {
  videoRef: React.RefObject<HTMLVideoElement>;
  // containerRef: React.RefObject<HTMLDivElement>;
  hasFace: boolean;
}

const useFaceDetect = (isStopDetect: boolean): UseFaceDetectResult => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasFace, setHasFace] = useState<boolean>(false);
  const faceDetectorRef = useRef<FaceDetector | null>(null);
  const [initialized, setInitialized] = useState<boolean>(false);

  // const {displayVideoDetections, containerRef} = useDisplayVideoDetections({videoRef})

  useEffect(() => {
    const initializeMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(MEDIA_PIPE_WASM);

        const options: FaceDetectorOptions = {
          baseOptions: {
            modelAssetPath: MEDIA_PIPE_MODEL,
            delegate: 'GPU', // GPU 加速
          },
          runningMode: 'VIDEO',
          minDetectionConfidence: 0.3, // 最小检测置信度
        };

        faceDetectorRef.current = await FaceDetector.createFromOptions(
          vision,
          options
        );
        setInitialized(true);
        console.log('MediaPipe FaceDetector initialized.');
      } catch (error) {
        console.error('初始化 MediaPipe FaceDetector 失败:', error);
      }
    };

    initializeMediaPipe();

    return () => {
      if (faceDetectorRef.current) {
        faceDetectorRef.current.close();
      }
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream)
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    let detectInterval: number | null = null;

    const startCameraAndDetect = async () => {
      if (isStopDetect) {
        return;
      }

      if (!initialized || !videoRef.current) {
        return;
      }

      try {
        videoRef.current.srcObject = await navigator.mediaDevices.getUserMedia({
          video: true,
        });

        await new Promise<void>((resolve) => {
          if (videoRef.current) {
            videoRef.current.onloadedmetadata = () => {
              videoRef.current?.play();
              resolve();
            };
            if (videoRef.current.readyState >= 2) {
              videoRef.current.play();
              resolve();
            }
          }
        });

        detectInterval = setInterval(() => {
          if (
            faceDetectorRef.current &&
            videoRef.current &&
            videoRef.current.currentTime > 0
          ) {
            try {
              const results = faceDetectorRef.current.detectForVideo(
                videoRef.current,
                performance.now()
              );

              const detections = results.detections;
              if (!detections || detections.length === 0) {
                setHasFace(false);
              } else {
                let foundHighConfidence = false;
                let allLowConfidence = true;

                for (const detection of detections) {
                  const score = detection.categories[0].score;
                  if (score >= 0.7) {
                    foundHighConfidence = true;
                  }
                  if (score >= 0.5) {
                    allLowConfidence = false;
                  }
                }

                if (foundHighConfidence) {
                  setHasFace(true);
                } else if (allLowConfidence) {
                  setHasFace(false);
                }
              }

              // displayVideoDetections(results.detections);
            } catch (detectionError) {
              console.warn('MediaPipe 检测步骤失败:', detectionError);
            }
          }
        }, 1000);
      } catch (err) {
        console.error('访问摄像头或启动检测时出错:', err);
        setHasFace(false);
      }
    };

    startCameraAndDetect();

    return () => {
      if (detectInterval) {
        clearInterval(detectInterval);
      }
    };
  }, [initialized, isStopDetect]);

  return {
    videoRef,
    // containerRef,
    hasFace,
  };
};

// const useDisplayVideoDetections = ({
//   videoRef,
// }: {
//   videoRef: React.RefObject<HTMLVideoElement>;
// }) => {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const drawnElementsRef = useRef<HTMLElement[]>([]);

//   function displayVideoDetections(detections: Detection[]) {
//     if (!containerRef.current || !videoRef.current) {
//       return;
//     }

//     for (let child of drawnElementsRef.current) {
//       if (containerRef.current.contains(child)) {
//         containerRef.current.removeChild(child);
//       }
//     }
//     drawnElementsRef.current = [];

//     for (let detection of detections) {
//       const { x: x1, y: y1 } = detection.keypoints[0];
//       const { x: x2, y: y2 } = detection.keypoints[1];

//       const p = document.createElement('p');
//       p.innerText =
//         '置信度: ' +
//         Math.round(detection.categories[0].score * 100) +
//         '% . 距离: ' +
//         Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2)).toFixed(2);
//       p.style.cssText = `
//         position: absolute;
//         left: ${
//           videoRef.current.offsetWidth -
//           detection.boundingBox.width -
//           detection.boundingBox.originX
//         }px;
//         top: ${detection.boundingBox.originY - 30}px;
//         width: ${detection.boundingBox.width - 10}px;
//         color: white;
//         background-color: rgba(0,0,0,0.5);
//         font-size: 12px;
//         text-align: center;
//         z-index: 10;
//       `;

//       const highlighter = document.createElement('div');
//       highlighter.setAttribute('class', 'highlighter');
//       highlighter.style.cssText = `
//         position: absolute;
//         left: ${
//           videoRef.current.offsetWidth -
//           detection.boundingBox.width -
//           detection.boundingBox.originX
//         }px;
//         top: ${detection.boundingBox.originY}px;
//         width: ${detection.boundingBox.width - 10}px;
//         height: ${detection.boundingBox.height}px;
//         border: 2px solid limegreen;
//         box-sizing: border-box;
//         z-index: 9;
//       `;

//       containerRef.current.appendChild(highlighter);
//       containerRef.current.appendChild(p);
//       drawnElementsRef.current.push(highlighter);
//       drawnElementsRef.current.push(p);

//       for (let [index, keypoint] of detection.keypoints.entries()) {
//         if (index === 0 || index === 1) {
//           // 左右眼
//           const keypointEl = document.createElement('span');
//           keypointEl.className = 'key-point';
//           keypointEl.style.cssText = `
//             position: absolute;
//             top: ${keypoint.y * videoRef.current.offsetHeight - 3}px;
//             left: ${
//               videoRef.current.offsetWidth -
//               keypoint.x * videoRef.current.offsetWidth -
//               3
//             }px;
//             width: 6px;
//             height: 6px;
//             background-color: blue;
//             border-radius: 50%;
//             z-index: 11;
//           `;
//           containerRef.current.appendChild(keypointEl);
//           drawnElementsRef.current.push(keypointEl);
//         }
//       }
//     }
//   }

//   useEffect(() => {
//     return () => {
//       if (containerRef.current) {
//         for (const child of drawnElementsRef.current) {
//           if (containerRef.current.contains(child)) {
//             containerRef.current.removeChild(child);
//           }
//         }
//         drawnElementsRef.current = [];
//       }
//     };
//   }, []);
//   return { containerRef, displayVideoDetections };
// };

export default useFaceDetect;
