const canvas = document.querySelector('canvas')
const hero = canvas.parentElement
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let w, h, stars, frame, last
const point = {x:.5, y:.7, strength:0}
const target = {...point}

function resize() {
  w = canvas.clientWidth
  h = canvas.clientHeight
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = w * scale
  canvas.height = h * scale
  ctx.scale(scale, scale)
  let seed = 72
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  stars = Array.from({length:Math.round(w*h/5200)}, () =>
    [rand()*w,rand()*h,rand()]).filter(([x,y]) =>
      y > h*.1 && (Math.abs(x-w/2)>Math.min(w*.32,365) || y>h*.73))
  draw()
}

function draw() {
  ctx.clearRect(0,0,w,h)
  for(const [x,y,s] of stars) {
    ctx.fillStyle = 'rgba(255,255,255,'+(.18+.6*s)+')'
    ctx.fillRect(x,y,s+1,s+1)
    if(s>.96) {
      ctx.fillRect(x-3,y,8,1)
      ctx.fillRect(x,y-3,1,8)
    }
  }
  const height = Math.min(w*.55,h*.38)
  const lines = w<600 ? 28 : 52
  const samples = Math.ceil(w/6)
  // Calculate the local pull once per column, shared by all strands.
  const pull = []
  for(let j=0;j<=samples;j++){
    const distance = (j/samples-point.x)*5.8
    pull.push(point.strength*Math.exp(-distance*distance))
  }
  ctx.lineWidth = .85
  for(let i=0;i<lines;i++){
    const t=i/lines
    ctx.strokeStyle = 'rgba(255,255,255,'+(.14+.58*(1-t))+')'
    ctx.beginPath()
    for(let j=0;j<=samples;j++){
      const u=j/samples
      const phase=2*Math.PI*(u-.045)+t*1.55
      const base=.55-.34*t+(.4-.15*t)*Math.cos(phase)+.07*Math.sin(phase*2+t)
      const lift=Math.min(.98,(1-point.y)*1.2+.12)-base*.88
      const y=h-height*(base+pull[j]*lift*(1-.52*t))
      ctx.lineTo(u*w,y)
    }
    ctx.stroke()
  }
}

function tick(now){
  const fraction=1-Math.exp(-Math.min(48,now-last)/85)
  last=now
  frame=0
  let moving=false
  for(const key of Object.keys(point)){
    const delta=target[key]-point[key]
    if(Math.abs(delta)<.001) point[key]=target[key]
    else {
      point[key]+=delta*fraction
      moving=true
    }
  }
  draw()
  if(moving) frame=requestAnimationFrame(tick)
}
function start(){
  if(!frame){
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
}
function follow(event){
  if(reduced.matches)return
  const rect=hero.getBoundingClientRect()
  target.x=(event.clientX-rect.left)/w
  target.y=(event.clientY-rect.top)/h
  if(!point.strength) Object.assign(point,{x:target.x,y:target.y})
  target.strength=1
  start()
}
function release(){
  target.strength=0
  start()
}
hero.addEventListener('pointermove',follow)
hero.addEventListener('pointerdown',follow)
hero.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')release()})
hero.addEventListener('pointerleave',release)
hero.addEventListener('pointercancel',release)
window.addEventListener('blur',release)
reduced.addEventListener('change',()=>{
  cancelAnimationFrame(frame)
  frame=point.strength=target.strength=0
  draw()
})
new ResizeObserver(resize).observe(canvas)
resize()

