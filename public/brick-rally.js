const board = document.querySelector('#brick-board');
const context = board.getContext('2d');
const game = board.closest('.brick-rally');
const play = document.querySelector('#brick-play');
const reset = document.querySelector('#brick-reset');
const scoreLabel = document.querySelector('#brick-count');
const livesLabel = document.querySelector('#brick-lives');
const statusLabel = document.querySelector('#brick-status');

if (context) {
  const { width, height } = board;
  const paddle = { x: width / 2, y: height - 23, width: 62, height: 8 };
  const ball = { x: 0, y: 0, vx: 0, vy: 0, radius: 4 };
  const colors = ['#f23c89', '#e9fc61', '#b6d5ae', '#ede8d6'];
  const columns = 6;
  const bricks = colors.flatMap((color, row) =>
    Array.from({ length: columns }, (_, column) => ({
      x: 17 + column * 55,
      y: 20 + row * 17,
      width: 50,
      height: 12,
      color,
      visible: true,
    })),
  );
  const keys = new Set();
  const heldDirections = new Map();
  const messages = {
    ready: ['Play', 'Ready to play.'],
    running: ['Pause', 'Ball in play.'],
    paused: ['Resume', 'Paused.'],
    serve: ['Next ball', 'Ball missed. Launch the next one.'],
    won: ['Play again', 'Wall cleared!'],
    lost: ['Play again', 'Out of balls.'],
  };
  let state;
  let score;
  let lives;
  let frame = 0;
  let lastTime = null;

  function draw() {
    context.fillStyle = '#232722';
    context.fillRect(0, 0, width, height);
    context.fillStyle = '#383d34';
    for (let x = 0; x < width; x += 12) context.fillRect(x, 0, 1, height);
    for (let y = 0; y < height; y += 12) context.fillRect(0, y, width, 1);
    for (const brick of bricks) {
      if (!brick.visible) continue;
      context.fillStyle = brick.color;
      context.fillRect(brick.x, brick.y, brick.width, brick.height);
      context.fillStyle = '#232722';
      context.fillRect(brick.x + 4, brick.y + 4, brick.width - 8, 1);
    }
    context.fillStyle = '#e9fc61';
    context.fillRect(paddle.x - paddle.width / 2, paddle.y, paddle.width, paddle.height);
    context.fillStyle = '#fcfaf3';
    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
    context.fill();
  }

  function showScore() {
    scoreLabel.textContent = `${score} / ${bricks.length}`;
    livesLabel.textContent = lives;
  }

  function setState(next) {
    state = next;
    const [label, message] = messages[next];
    play.textContent = label;
    statusLabel.textContent = message;
    if (next !== 'running') {
      cancelAnimationFrame(frame);
      lastTime = null;
      keys.clear();
      heldDirections.clear();
    }
    draw();
  }

  function placeBall() {
    ball.x = paddle.x;
    ball.y = paddle.y - ball.radius - 1;
    ball.vx = 84;
    ball.vy = -164;
  }

  function resetGame() {
    score = 0;
    lives = 3;
    paddle.x = width / 2;
    for (const brick of bricks) brick.visible = true;
    placeBall();
    showScore();
    setState('ready');
  }

  function movePaddle(x) {
    const inset = paddle.width / 2;
    paddle.x = Math.min(width - inset, Math.max(inset, x));
    if (state === 'ready' || state === 'serve') ball.x = paddle.x;
    if (state !== 'running') draw();
  }

  function advanceBall(seconds) {
    const previousX = ball.x;
    const previousY = ball.y;
    const radius = ball.radius;
    ball.x += ball.vx * seconds;
    ball.y += ball.vy * seconds;

    if (ball.x < radius || ball.x > width - radius) {
      ball.x = Math.min(width - radius, Math.max(radius, ball.x));
      ball.vx *= -1;
    }
    if (ball.y < radius) {
      ball.y = radius;
      ball.vy = Math.abs(ball.vy);
    }

    const paddleOffset = (ball.x - paddle.x) / (paddle.width / 2 + radius);
    if (ball.vy > 0 && previousY + radius <= paddle.y &&
        ball.y + radius >= paddle.y && Math.abs(paddleOffset) <= 1) {
      const angle = paddleOffset * 1.05;
      const speed = Math.min(255, Math.hypot(ball.vx, ball.vy) + 5);
      ball.y = paddle.y - radius;
      ball.vx = speed * Math.sin(angle);
      ball.vy = -speed * Math.cos(angle);
    }

    const hit = bricks.find(brick => brick.visible &&
      ball.x + radius > brick.x && ball.x - radius < brick.x + brick.width &&
      ball.y + radius > brick.y && ball.y - radius < brick.y + brick.height);
    if (hit) {
      hit.visible = false;
      score += 1;
      showScore();
      if (previousY + radius <= hit.y || previousY - radius >= hit.y + hit.height) {
        ball.vy *= -1;
      } else if (previousX + radius <= hit.x || previousX - radius >= hit.x + hit.width) {
        ball.vx *= -1;
      } else {
        ball.vy *= -1;
      }
      if (score === bricks.length) setState('won');
    }
    if (ball.y - radius > height) {
      lives -= 1;
      showScore();
      placeBall();
      setState(lives > 0 ? 'serve' : 'lost');
    }
  }

  function animate(time) {
    const elapsed = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, .04);
    lastTime = time;
    const left = keys.has('ArrowLeft') || [...heldDirections.values()].includes(-1);
    const right = keys.has('ArrowRight') || [...heldDirections.values()].includes(1);
    if (left !== right) movePaddle(paddle.x + (right ? 1 : -1) * 255 * elapsed);
    const steps = Math.max(1, Math.ceil(elapsed * 120));
    for (let step = 0; step < steps && state === 'running'; step += 1) {
      advanceBall(elapsed / steps);
    }
    if (state === 'running') {
      draw();
      frame = requestAnimationFrame(animate);
    }
  }

  play.addEventListener('click', () => {
    if (state === 'running') {
      setState('paused');
      return;
    }
    if (state === 'won' || state === 'lost') resetGame();
    setState('running');
    frame = requestAnimationFrame(animate);
  });
  reset.addEventListener('click', resetGame);
  game.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    if (state === 'running') keys.add(event.key);
    else movePaddle(paddle.x + (event.key === 'ArrowRight' ? 12 : -12));
  });
  game.addEventListener('keyup', event => keys.delete(event.key));
  game.addEventListener('focusout', event => {
    if (!game.contains(event.relatedTarget)) keys.clear();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'running') setState('paused');
  });
  window.addEventListener('blur', () => {
    keys.clear();
    heldDirections.clear();
  });

  function moveToPointer(event) {
    const rect = board.getBoundingClientRect();
    movePaddle((event.clientX - rect.left) * width / rect.width);
  }

  board.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    board.setPointerCapture(event.pointerId);
    moveToPointer(event);
  });
  board.addEventListener('pointermove', event => {
    if (board.hasPointerCapture(event.pointerId)) moveToPointer(event);
  });

  for (const button of game.querySelectorAll('[data-move]')) {
    const direction = Number(button.dataset.move);
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      heldDirections.set(event.pointerId, direction);
      movePaddle(paddle.x + direction * 12);
    });
    button.addEventListener('lostpointercapture', event => heldDirections.delete(event.pointerId));
    button.addEventListener('click', event => {
      if (event.detail === 0) movePaddle(paddle.x + direction * 12);
    });
  }
  for (const button of game.querySelectorAll('button')) button.disabled = false;
  resetGame();
}
