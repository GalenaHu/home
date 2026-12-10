const imagesPosition = [
  { scale: 3, dx: 1, dy: 1, angle: 0, speed: 0.001 },
  { scale: 1.5, dx: 0, dy: 0, angle: 0, speed: -0.0005 },
  { scale: 1, dx: 0.2, dy: -0.1, angle: 0, speed: 0.0005 },
  { scale: 0.5, dx: 3, dy: 2, angle: 0, speed: -0.0005 },
];
const DEFAULT_PIC_URL: string = import.meta.env.VITE_DEFAULT_MUSIC_BG_PICTURE;

const drawImage = (url: string, canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext("2d");

  const image = new Image();
  image.src = url;
  image.onload = () => {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      imagesPosition.forEach((imgData) => {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(imgData.angle);
        ctx.scale(imgData.scale, imgData.scale);

        ctx.drawImage(
          image,
          (-canvas.width / 2) * imgData.dx,
          (-canvas.height / 2) * imgData.dy,
          canvas.width,
          canvas.height,
        );

        ctx.restore();

        imgData.angle += imgData.speed;

        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.filter = "blur(30px)";
      });

      requestAnimationFrame(draw);
    }

    draw();
  };
  image.onerror = () => {
    if (image.src === DEFAULT_PIC_URL) {
      ctx.fillStyle = "#121212";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      image.src = DEFAULT_PIC_URL;
    }
  };
};

export default drawImage;
