import { useEffect, useRef, useState } from 'react'
import SkyOpening from './SkyOpening'
import './celebration-wheel.css'
import './invitation.css'

const chapters = [
  { date: '25 January 2027', title: 'The festivities begin', events: [['Lunch','12:00 PM','A warm welcome around the table.','☼'],['Mandap Muhurat','1:30 PM','Blessings for the days to come.','✧'],['Dinner','7:00 PM','An evening feast with our favorite people.','☾'],['Sangeet','8:00 PM','Music, dancing, and a night to remember.','♫']] },
  { date: '26 January 2027', title: 'The wedding day', events: [['Haldi','9:00 AM','A golden morning of laughter and blessings.','☼'],['Lunch','12:00 PM','A moment to gather and share a meal.','✿'],['Jaan Agman','4:00 PM','A joyful welcome for the wedding procession.','♫'],['Dinner','7:00 PM','A feast under the evening sky.','☾'],['Hast Melap','8:00 PM','Two hands joined, two lives made one.','♡'],['Vidai','10:30 PM','A tender farewell and a new beginning.','✧']] },
]
const captions = ['The joy of finding you', 'A quiet moment, just us', 'Hand in hand, always']
const links = [['Our Story','story'],['Celebrations','celebrations'],['Venue','venue']]
const place = encodeURIComponent('Mango Resort, Talala, Sasan Gir, Gujarat, India')
const asset = (name: string) => `${import.meta.env.BASE_URL}wedding/${name}.webp`

function Photo({name, alt, eager = false}: {name: string; alt: string; eager?: boolean}) {
  const [failed, setFailed] = useState(false)
  return failed ? <span className="photo-fallback">{alt}</span> : <img src={asset(name)} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} onError={() => setFailed(true)} />
}

function Flourish() { return <div className="flourish" aria-hidden="true"><span/>✧<span/></div> }

function Countdown() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer) }, [])
  const remaining = Math.max(0, Math.ceil((Date.parse('2027-01-26T00:00:00+05:30') - now)/1000))
  const values = [Math.floor(remaining/86400), Math.floor(remaining/3600)%24, Math.floor(remaining/60)%60, remaining%60]
  return <section className="countdown panel" aria-labelledby="count-title">
    <Flourish/><p className="eyebrow">THE COUNTDOWN</p><h2 id="count-title" tabIndex={-1}>{remaining ? 'Until We Say I Do' : 'Our Wedding Day'}</h2>
    <div className="rings">{['Days','Hours','Minutes','Seconds'].map((label,i) => <div className="ring" key={label}><strong key={values[i]}>{String(values[i]).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>
    <p className="eyebrow date">✦ &nbsp; 26 JANUARY 2027 &nbsp; ✦</p>
  </section>
}

function CelebrationProgram() {
  const [day, setDay] = useState(0)
  const [event, setEvent] = useState(0)
  const select = (next: number) => {
    if (next !== day) {setDay(next);setEvent(0)}
  }
  const chapter = chapters[day]
  const [name,time,description,icon] = chapter.events[event]
  return <div className="celebration-dial">
    <p className="wheel-hint">Choose a date, then select a function to see its details.</p>
    <div className="wheel-dates" role="group" aria-label="Celebration dates">
      {chapters.map(({date}, i) => <button key={date} type="button" aria-pressed={day===i} onClick={() => select(i)}>{date}</button>)}
    </div>
    <div className="program-arch">
      <div className="program-detail" aria-live="polite">
        <div key={`${day}-${event}`} className="wheel-schedule">
          <span className="wheel-icon" aria-hidden="true">{icon}</span><p className="eyebrow">{chapter.date}</p><h3>{name}</h3>
          <p className="wheel-time">{time} IST</p><p className="wheel-description">{description}</p>
        </div>
      </div>
      <div className="program-arrows"><button type="button" disabled={event===0} onClick={()=>setEvent(event-1)} aria-label="Previous function">←</button><span>{event+1} of {chapter.events.length}</span><button type="button" disabled={event===chapter.events.length-1} onClick={()=>setEvent(event+1)} aria-label="Next function">→</button></div>
    </div>
    <div className="wheel-event-list" role="group" aria-label={`Functions on ${chapter.date}`}>{chapter.events.map(([label,slot],i)=><button key={label} type="button" aria-pressed={event===i} onClick={()=>setEvent(i)}>{label} <span>· {slot}</span></button>)}</div>
    <p className="wheel-zone">All times in Indian Standard Time (IST)</p>
  </div>
}

function SaveTheDate() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const last = useRef<{x:number;y:number} | null>(null)
  const distance = useRef(0)
  const [open,setOpen] = useState(false)
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d')
    if(!ctx)return
    const gold=ctx.createLinearGradient(0,0,360,160)
    gold.addColorStop(0,'#f4dfad');gold.addColorStop(.5,'#ffedc1');gold.addColorStop(1,'#cda875')
    ctx.fillStyle=gold;ctx.fillRect(0,0,360,160)
    ctx.strokeStyle='#896441';ctx.strokeRect(9,9,342,142)
    ctx.fillStyle='#593918';ctx.textAlign='center';ctx.font='500 28px Georgia';ctx.fillText('Scratch to reveal',180,88)
  },[])
  const scratch=(e: React.PointerEvent<HTMLCanvasElement>)=>{
    const rect=e.currentTarget.getBoundingClientRect(),x=(e.clientX-rect.left)*360/rect.width,y=(e.clientY-rect.top)*160/rect.height
    const ctx=e.currentTarget.getContext('2d');if(!ctx)return
    const from=last.current ?? {x,y}
    distance.current+=Math.hypot(x-from.x,y-from.y)
    ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineWidth=46;ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(x+.1,y);ctx.stroke()
    last.current={x,y}
    if(distance.current>475)setOpen(true)
  }
  return <section id="date" className="panel date-reveal invitation-scene">
    <Flourish/><p className="eyebrow">SAVE THE DATE</p><h2>Our Wedding Day</h2>
    <p className="lead">A date we’ll remember forever. Scratch the gold card to find it.</p>
    <div className="scratch-card" aria-live="polite"><div aria-hidden={!open}><time dateTime="2027-01-26">26 January 2027</time><p>Tuesday · Mango resort, Talala</p></div>
      <canvas ref={canvas} width={360} height={160} hidden={open} aria-hidden="true" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);scratch(e)}} onPointerMove={e=>{if(last.current)scratch(e)}} onPointerUp={()=>{last.current=null}} onPointerCancel={()=>{last.current=null}}/>
    </div>
    <button type="button" className="button" aria-disabled={open} onClick={()=>setOpen(true)}>{open?'Wedding date revealed':'Reveal the date'}</button>
  </section>
}

export default function App() {
  const [photo, setPhoto] = useState(1)
  const [menu, setMenu] = useState(false)
  const [entered, setEntered] = useState(false)
  const invitation = useRef<HTMLElement>(null)
  useEffect(()=>{
    if(!entered || !('IntersectionObserver' in window))return
    const observer=new IntersectionObserver(entries=>{for(const item of entries)if(item.isIntersecting){item.target.classList.add('is-arriving');observer.unobserve(item.target)}},{threshold:.12})
    invitation.current?.querySelectorAll('section').forEach(section=>observer.observe(section))
    return ()=>observer.disconnect()
  },[entered])
  return <>
    <SkyOpening onEnter={() => {setEntered(true); requestAnimationFrame(() => {document.getElementById('welcome-title')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})})}} />
    <header className="site-header" hidden={!entered}><a href="#home" className="brand" aria-label="Spandan and Krishna, home">S <i>&</i> K</a>
      <button className="menu" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
      <nav id="navigation" className={menu ? 'open' : ''} aria-label="Main navigation">{links.map(([label,id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}</nav>
      <a className="header-date" href="#date">SAVE THE DATE</a>
    </header>
    <main id="home" ref={invitation} hidden={!entered}>
      <section className="panel welcome invitation-scene">
        <div className="welcome-copy"><Flourish/><p className="eyebrow">WITH THE BLESSINGS OF OUR FAMILIES</p>
        <h2 id="welcome-title" tabIndex={-1}>We are honored<br/>to invite you</h2>
        <p className="lead">Together with our families, we invite you to celebrate the wedding of Spandan and Krishna.</p>
        <p className="lead">Join us for two days of joyful traditions, music, and blessings in Sasan Gir. It would mean so much to have you with us as we begin our life together.</p>
        <a className="button" href="#date">Discover the wedding date ↓</a></div>
        <div className="welcome-petals" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} style={{left:`${(i*23+5)%100}%`,animationDelay:`-${i*1.4}s`}}/>)}</div>
      </section>
      <SaveTheDate/>
      <section id="story" className="panel story">
        <Flourish/><p className="eyebrow">CHAPTER ONE · OUR STORY</p><h2>Better Together</h2>
        <p className="lead">Some moments are worth holding on to forever.</p>
        <div className="gallery" aria-label="Couple photo gallery">
          {[0,1,2].map(index => <div className="photo-hanger" key={index}><button className={`portrait ${photo===index ? 'featured' : ''}`} onClick={() => setPhoto(index)} aria-label={`Show photo: ${captions[index]}`} aria-pressed={photo===index}><Photo name={`couple-${index}`} alt="Illustrative couple portrait" /></button></div>)}
        </div>
        <div className="gallery-controls"><button aria-label="Previous photo" onClick={() => setPhoto((photo+2)%3)}>←</button><p aria-live="polite">{captions[photo]}</p><button aria-label="Next photo" onClick={() => setPhoto((photo+1)%3)}>→</button></div>
        <p className="gallery-note">Illustrative photos • {photo+1} / 3</p>
      </section>
      <section id="celebrations" className="panel celebrations">
        <Flourish/><p className="eyebrow">CHAPTER TWO · THE CELEBRATIONS</p><h2>Two Days of Joy</h2>
        <p className="lead">Join us for the traditions, music, and moments that make this journey ours.</p>
        <CelebrationProgram/>
      </section>
      <section id="venue" className="panel venue">
        <Flourish/><p className="eyebrow">CHAPTER THREE · THE DESTINATION</p><h2>Mango Resort</h2><p className="lead">Talala, Sasan Gir, Gujarat, India</p>
        <div className="venue-grid"><figure><Photo name="resort" alt="Illustration of a resort pool framed by mango trees at sunset" /><figcaption>Resort illustration</figcaption></figure><iframe title="Google Maps search for Mango Resort in Talala, Sasan Gir" src={`https://maps.google.com/maps?q=${place}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/></div>
        <a className="button" href={`https://www.google.com/maps/dir/?api=1&destination=${place}`} target="_blank" rel="noreferrer">Get Directions <span aria-hidden="true">↗</span></a>
      </section>
      <section className="finale">
        <div className="finale-image"><Photo name="finale" alt="Blush and ivory floral wedding mandap at sunset" /></div>
        <div className="finale-copy"><Flourish/><p className="eyebrow">AND SO, FOREVER BEGINS</p><h2>Spandan <i>&</i> Krishna</h2><p className="eyebrow">25–26 JANUARY 2027</p><blockquote>“May the Almighty and our elders bless this beautiful union with endless love, happiness, prosperity and togetherness.”</blockquote></div>
      </section>
      <Countdown/>
    </main>
    <footer hidden={!entered}><a href="#home" className="brand">S <i>&</i> K</a><p>With love, Spandan & Krishna</p><a className="back" href="#home">Back to top ↑</a></footer>
  </>
}
