import { useEffect, useRef, useState } from 'react'
import './sky.css'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const sky = `${import.meta.env.BASE_URL}wedding/sky.webp`
const beats = [1250, 2200, 1300, 1250]
const celebrationStart = (beats[0]+beats[1])/1000

export default function SkyOpening({onEnter}:{onEnter:()=>void}) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({x:0,y:0}), burst = useRef<{x:number;y:number;t:number}[]>([])
  const timer = useRef<number>(0)
  const departure = useRef(0)
  const [scene,setScene] = useState(() => reduced() ? 4 : 0)
  const [done,setDone] = useState(false), [leaving,setLeaving] = useState(false)
  const [popped, pop] = useState<number[]>([])
  useEffect(() => {
    if (scene >= 4 || leaving) return
    const id = window.setTimeout(() => setScene(scene+1), beats[scene])
    return () => clearTimeout(id)
  },[scene,leaving])
  useEffect(() => () => clearTimeout(timer.current),[])
  useEffect(() => {
    const el = canvas.current, ctx = el?.getContext('2d')
    if (!el || !ctx || done || reduced()) return
    let w = 0, h = 0, frame = 0, last = 0, started = performance.now()
    const resize = () => {w = el.clientWidth; h = el.clientHeight; const d = Math.min(1.5,devicePixelRatio); el.width=w*d; el.height=h*d;ctx.setTransform(d,0,0,d,0,0)}
    resize(); window.addEventListener('resize',resize)
    const stars = Array.from({length:w < 650 ? 110 : 230},(_,i) => ({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random(),s:Math.random(),i}))
    const draw = (now:number) => {
      frame=requestAnimationFrame(draw)
      if (now-last<31 || document.hidden) return
      last=now
      const t=(now-started)/1000
      const exit = departure.current ? Math.min(1,(now-departure.current)/780) : 0
      const journeyStart = beats[0]/1000
      const speed = Math.min(t,journeyStart)*.025 + Math.max(0,Math.min(t-journeyStart,beats[1]/1000))*.14 + Math.max(0,t-celebrationStart)*.036 + exit*.48
      ctx.clearRect(0,0,w,h)
      for (const p of stars) {
        const z = 1-((p.z+speed*(.5+p.s))%1), k=.30/(z+.32)
        const petal = p.i%7===0
        const drift = petal ? Math.sin(t*.65+p.i)*55 : 0
        const x=w/2+(p.x*w*1.45+Math.sin(t+p.i)*18+drift+exit*(petal?620:40)-pointer.current.x*75)*k
        const y=h/2+(p.y*h*1.45+Math.cos(t*.7+p.i)*24-pointer.current.y*65)*k
        const alpha = Math.sin(z*Math.PI)*(.25+.65*Math.abs(Math.sin(t*1.5+p.i)))
        ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha
        if(petal){
          ctx.rotate(t*.9+p.i);ctx.fillStyle=['#ce8490','#f9e8c8','#eab6a7'][p.i%3]
          const r=(5+p.s*8)*k
          ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r,r,-r*.2);ctx.quadraticCurveTo(r*.3,r*.8,-r,0);ctx.fill()
        } else {
          ctx.fillStyle=p.i%3===0?'#d79846':'#fff9de'
          ctx.beginPath();ctx.arc(0,0,(1+p.s*2.2)*k,0,Math.PI*2);ctx.fill()
          if(p.i%13===0){ctx.fillRect(-4*k,-.5,8*k,1);ctx.fillRect(-.5,-4*k,1,8*k)}
        }
        ctx.restore()
      }
      for(let j=0;j<3;j++){
        const age=(t-celebrationStart-j*.95)/2.1
        if(age<0||age>1) continue
        ctx.save();ctx.globalAlpha=(1-age)*.85;ctx.fillStyle='#b7782c'
        ctx.strokeStyle='#fff2b2';ctx.lineWidth=1
        for(let i=0;i<38;i++){const a=i*2.39996,r=age*(30+i%9*5), dx=Math.cos(a),dy=Math.sin(a),x=w*(.22+j*.27)+dx*r,y=h*(.25+j%2*.12)+dy*r+age*age*26;ctx.fillRect(x,y,2,2);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-dx*7,y-dy*7-3);ctx.stroke()}
        ctx.restore()
      }
      burst.current=burst.current.filter(p=>now-p.t<640)
      for(const p of burst.current){const a=Math.max(0,(now-p.t)/640);ctx.save();ctx.globalAlpha=1-a;ctx.fillStyle='#fff3bb';for(let i=0;i<7;i++)ctx.fillRect(p.x+Math.cos(i*.9)*a*34,p.y+Math.sin(i*.9)*a*34,2,2);ctx.restore()}
    }
    frame=requestAnimationFrame(draw)
    return () => {cancelAnimationFrame(frame);window.removeEventListener('resize',resize)}
  },[done])
  const enter = (skip=false) => {
    if(leaving && !skip) return
    clearTimeout(timer.current)
    const finish=()=>{setDone(true);onEnter()}
    if(skip || reduced()) finish()
    else {departure.current=performance.now();setLeaving(true);timer.current=window.setTimeout(finish,780)}
  }
  if(done) return null
  return <section ref={root} className={`sky-opening scene-${scene}${leaving?' sky-leaving':''}`} aria-label="The Dream in the Sky"
    onPointerMove={e=>{
      if(e.pointerType==='touch'||reduced()) return
      const rect=e.currentTarget.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
      pointer.current={x:x/rect.width-.5,y:y/rect.height-.5}
      root.current?.style.setProperty('--px',`${pointer.current.x*38}px`);root.current?.style.setProperty('--py',`${pointer.current.y*28}px`)
      if(performance.now()-(burst.current[burst.current.length-1]?.t??0)>65) burst.current.push({x,y,t:performance.now()})
    }}>
    <div className="sky-world" aria-hidden="true"><img className="sky-back" src={sky} alt="" fetchPriority="high"/><div className="sky-light"/><div className="sky-rainbow"/><div className="sky-cloud left" style={{backgroundImage:`url(${sky})`}}/><div className="sky-cloud right" style={{backgroundImage:`url(${sky})`}}/>
    <div className="sky-halo"/><div className="sky-birds">⌁ &nbsp; ⌁ &nbsp; ⌁</div>
    {[0,1,2].map(i=><svg key={i} className={`sky-butterfly flight-${i}`} viewBox="0 0 40 28"><path d="M20 18C5-9-8 7 11 17C1 25 13 33 20 18C27 33 39 25 29 17C48 7 35-9 20 18Z" fill="#d79e61" stroke="#fff2cf"/><path d="M20 10v13" stroke="#714c35"/></svg>)}
    <span className="sky-heart">♡</span></div>
    <canvas ref={canvas} className="sky-dust" aria-hidden="true"/>
    <div className="sky-bubbles">{[[10,26,102],[84,24,72],[19,72,54],[80,69,142],[63,13,44]].map(([x,y,size],i)=><button key={i} type="button" aria-label={`Pop bubble ${i+1}`} disabled={popped.includes(i)} className={popped.includes(i)?'popped':''} style={{left:`${x}%`,top:`${y}%`,width:size,animationDelay:`-${i*2.1}s`}} onClick={e=>{const a=e.currentTarget.getBoundingClientRect(), b=root.current!.getBoundingClientRect();burst.current.push({x:a.left+a.width/2-b.left,y:a.top+a.height/2-b.top,t:performance.now()});pop([...popped,i])}}/>)}</div>
    <div className="sky-top"><button onClick={()=>enter(true)}>Skip intro <span aria-hidden="true">↗</span></button></div>
    <p className="sky-prologue tagline" hidden={scene!==3}>Some stories are written in the stars...</p>
    <div className="sky-title" hidden={scene<4}>
      <div className="monogram" aria-hidden="true">S<span>&</span>K</div>
      <p className="eyebrow">THE WEDDING OF</p>
      <h1>Spandan <i>♡</i> Krishna</h1>
      <p className="tagline">Some stories are written in the stars...</p>
      <p className="eyebrow sky-date">JANUARY 2027 <span>·</span> SASAN GIR, GUJARAT</p>
      <button className="sky-enter" onClick={()=>enter()}>Enter Our Story <span aria-hidden="true">↓</span></button>
    </div>
    <div className="sky-white" aria-hidden="true"/>
  </section>
}
