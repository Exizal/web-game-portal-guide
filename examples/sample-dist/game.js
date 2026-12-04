// Tiny sample game: click the dot. It exists only so the release checker has something to check.
const canvas = document.getElementById('game')
const ctx = canvas.getContext('2d')
let score = 0
const dot = { x: 320, y: 180, r: 24 }

function draw() {
  ctx.fillStyle = '#1b2a41'
  ctx.fillRect(0, 0, 640, 360)
  ctx.fillStyle = '#ffd166'
  ctx.beginPath()
  ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = '20px sans-serif'
  ctx.fillText('Score: ' + score, 12, 28)
}

canvas.addEventListener('pointerdown', (e) => {
  const b = canvas.getBoundingClientRect()
  const x = ((e.clientX - b.left) / b.width) * 640
  const y = ((e.clientY - b.top) / b.height) * 360
  if (Math.hypot(x - dot.x, y - dot.y) < dot.r) {
    score++
    dot.x = 40 + Math.random() * 560
    dot.y = 40 + Math.random() * 280
  }
  draw()
})
draw()
