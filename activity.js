(() => {
const calendar=document.querySelector('#calendar')
const days=window.activityCounts
const dates=Object.keys(days).sort()
const start=Date.parse(dates[0])
const sum=Object.values(days).reduce((a,b)=>a+b,0)
document.querySelector('#total').textContent=sum.toLocaleString('en-US')+' contributions'
const dateFormat = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
for(let i=0;i<dates.length;i++){
  const date = new Date(start+i*86400000)
  const count = days[date.toISOString().slice(0,10)] || 0
  const cell = document.createElement(count?'button':'span')
  if(count){
    const label = dateFormat.format(date)+' · '+count+(count===1?' contribution':' contributions')
    cell.setAttribute('aria-label',label)
    cell.style.background=count>=15?'#fff':count>=7?'#ccc':count>=3?'#999':'#666'
    const show = ()=>document.querySelector('#day').textContent=label
    for(const event of ['pointerenter','focus','click'])cell.addEventListener(event,show)
  }
  const week = Math.floor(i/7)
  cell.style.setProperty('--col',week%27+1)
  cell.style.setProperty('--row',i%7+1+(week>=27?8:0))
  calendar.append(cell)
}
const resetDay=()=>document.querySelector('#day').textContent=dateFormat.format(start)+' – '+dateFormat.format(Date.parse(dates.at(-1)))
calendar.addEventListener('focusout',resetDay)
calendar.addEventListener('pointerleave',resetDay)
resetDay()



})()


