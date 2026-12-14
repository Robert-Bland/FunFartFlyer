import './style.css';

// Placeholder page for the scaffold commit. Slice 1 replaces this with the game.
const canvas = document.querySelector<HTMLCanvasElement>('#game');
const ctx = canvas?.getContext('2d');
if (canvas && ctx) {
  canvas.width = 360;
  canvas.height = 640;
  ctx.fillStyle = '#7ec8f0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Fun Fart Flyer', 180, 300);
  ctx.font = '18px sans-serif';
  ctx.fillText('Coming soon!', 180, 340);
}
