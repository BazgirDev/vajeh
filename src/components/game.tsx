'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Bluetooth, BookOpen, Check, ChevronDown, CircleHelp, Clock3, Delete, Download, Gamepad2, Globe, Layers3, Play, RotateCcw, Share2, Sparkles, Trophy, UserRound, WifiOff, X } from 'lucide-react';
import { evaluate, normalize, RULES, type Mark } from '@/lib/engine';
import { PRACTICE, EXTRA_GUESSES } from '@/lib/practice';
type Entry = typeof PRACTICE[number];
type Saved = { word:string; guesses:string[]; deadline:number; finished:boolean };
const fa=(n:number)=>n.toLocaleString('fa-IR');
const keys=['ضصثقفغعهخحجچ','شسیبلاتنمکگ','ظطزرذدپوژ'];
export default function Game(){
 const [tab,setTab]=useState('play'),[category,setCategory]=useState('طبیعت'),[length,setLength]=useState(5);
 const [entry,setEntry]=useState<Entry|null>(null),[guesses,setGuesses]=useState<string[]>([]),[draft,setDraft]=useState('');
 const [deadline,setDeadline]=useState(0),[seconds,setSeconds]=useState(60),[finished,setFinished]=useState(false);
 const [notice,setNotice]=useState(''),[panel,setPanel]=useState<string|null>(null),[played,setPlayed]=useState(0);
 const [ready,setReady]=useState(false),[today,setToday]=useState('');
 useEffect(()=>{
  const timer=setTimeout(()=>{
   try{setToday(new Intl.DateTimeFormat('fa-IR',{month:'long',day:'numeric',timeZone:'Asia/Tehran'}).format(new Date()));setPlayed(Number(localStorage.getItem('vajeh-played')||0));const raw=localStorage.getItem('vajeh-practice');if(raw){const saved:Saved=JSON.parse(raw);const found=PRACTICE.find(e=>e.word===saved.word);if(found&&Array.isArray(saved.guesses)&&Number.isFinite(saved.deadline)){setEntry(found);setCategory(found.category);setLength(normalize(found.word).length);setGuesses(saved.guesses);setDeadline(saved.deadline);setFinished(saved.finished||Date.now()>=saved.deadline);}}}catch{}
   setReady(true);
  },0);
  if('serviceWorker'in navigator&&process.env.NODE_ENV==='production')navigator.serviceWorker.register('/sw.js').catch(()=>{});
  return()=>clearTimeout(timer);
 },[]);
 useEffect(()=>{if(ready&&entry)try{localStorage.setItem('vajeh-practice',JSON.stringify({word:entry.word,guesses,deadline,finished}));}catch{}},[entry,guesses,deadline,finished,ready]);
 useEffect(()=>{if(!entry||finished)return;const tick=()=>{const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));setSeconds(left);if(left===0)setFinished(true);};const id=setInterval(tick,200);return()=>clearInterval(id);},[entry,finished,deadline]);
 useEffect(()=>{if(!notice)return;const id=setTimeout(()=>setNotice(''),3500);return()=>clearTimeout(id);},[notice]);
 const candidates=PRACTICE.filter(e=>e.category===category&&normalize(e.word).length===length);
 function start(){
  if(!candidates.length){setNotice('در بستهٔ آزمایشی، برای این انتخاب هنوز واژه‌ای نداریم.');return;}
  const choices=candidates.filter(e=>e.word!==entry?.word);const pool=choices.length?choices:candidates;
  setEntry(pool[Math.floor(Math.random()*pool.length)]);setGuesses([]);setDraft('');setSeconds(60);setDeadline(Date.now()+60000);setFinished(false);
 }
 const input=useCallback((key:string)=>{
  if(!entry||finished||Date.now()>=deadline)return;
  if(key==='Backspace'){setDraft(s=>s.slice(0,-1));return;}
  if(key==='Enter'){
   const word=normalize(draft);
   if(word.length!==length){setNotice('یک واژهٔ '+fa(length)+' حرفی بنویس.');return;}
   if(![...PRACTICE.map(e=>normalize(e.word)),...EXTRA_GUESSES.map(normalize)].includes(word)){setNotice('این واژه در بستهٔ آزمایشی نیست.');return;}
   if(guesses.includes(word)){setNotice('این واژه را قبلاً امتحان کردی.');return;}
   const next=[...guesses,word];setGuesses(next);setDraft('');
   if(word===normalize(entry.word)||next.length>=RULES.attempts){setFinished(true);const count=played+1;setPlayed(count);try{localStorage.setItem('vajeh-played',String(count));}catch{}}
   return;
  }
  const letter=normalize(key);if(/^[آ-ی]$/.test(letter))setDraft(s=>s.length<length?s+letter:s);
 },[entry,finished,deadline,draft,length,guesses,played]);
 useEffect(()=>{function onKey(e:KeyboardEvent){if(panel||tab!=='play')return;if(e.key==='Enter'||e.key==='Backspace'||/^[آ-ی]$/.test(e.key)){e.preventDefault();input(e.key);}}window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[input,panel,tab]);
 const won=entry&&guesses.includes(normalize(entry.word));
 const marks:Record<string,Mark>={};
 if(entry)guesses.forEach(g=>evaluate(g,entry.word).forEach((m,i)=>{const old=marks[g[i]];if(!old||m==='correct'||(m==='present'&&old==='absent'))marks[g[i]]=m;}));
 async function share(){if(!entry)return;const text='واژه · تمرین آفلاین\n'+guesses.map(g=>evaluate(g,entry.word).map(m=>m==='correct'?'⬜':m==='present'?'◐':'⬛').join('')).join('\n');try{await navigator.clipboard.writeText(text);setNotice('نتیجه کپی شد.');}catch{setNotice('مرورگر اجازهٔ کپی نمی‌دهد.');}}
 return <div className="app-shell">
  <header className="topbar"><Link href="/" className="brand"><span className="brand-symbol">و</span><span>واژه<span className="brand-caption">هر کلمه، یک کشف</span></span></Link>
   <nav className="desktop-nav" aria-label="منوی اصلی"><button className={tab==='play'?'active':''} onClick={()=>setTab('play')}><Gamepad2 size={17}/>بازی</button><button className={tab==='matches'?'active':''} onClick={()=>setTab('matches')}><Layers3 size={17}/>رقابت‌ها</button></nav>
   <div className="header-actions"><span className="version">نسخهٔ آغازین</span><button className="icon-button" aria-label="راهنما" onClick={()=>setPanel('help')}><CircleHelp size={20}/></button><button className="avatar" aria-label="حساب کاربری" onClick={()=>setPanel('profile')}><UserRound size={20}/></button></div>
  </header>
  <main>
   <div className="page-heading"><div><div className="eyebrow"><span className="status-dot"/>کمی مکث، کمی کشف</div><h1>{tab==='play'?'ذهنت را به بازی دعوت کن.':'هر رقابت، شش کشف تازه.'}</h1></div><span className="date">{today}<span>واژه‌های تازه، فکرهای تازه</span></span></div>
   {tab==='play'?<div className="workspace">
    <aside className="side-column"><section className="glass setup"><div className="section-label"><span>میز بازی تو</span><Sparkles size={17}/></div><h2>یک واژه فاصله داری.</h2><p>دسته و تعداد حرف‌ها را انتخاب کن؛<br/>باقی‌اش با ذهن تو.</p>
     <label htmlFor="category">دسته‌بندی</label><div className="select-wrap"><BookOpen size={17}/><select id="category" value={category} disabled={!!entry&&!finished} onChange={e=>setCategory(e.target.value)}>{['طبیعت','زندگی','فرهنگ'].map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={15}/></div>
     <label>تعداد حرف‌ها</label><div className="lengths">{[4,5,6].map(n=><button key={n} disabled={!!entry&&!finished} className={length===n?'selected':''} onClick={()=>setLength(n)}>{fa(n)}</button>)}</div>
     <button className="primary" disabled={!!entry&&!finished} onClick={start}><Play size={17} fill="currentColor"/>{entry&&finished?'یک واژهٔ دیگر':'شروع تمرین'}<ArrowLeft size={17}/></button><div className="small-note"><WifiOff size={13}/>بدون اینترنت · بدون مصرف سکه</div>
    </section><button className="glass bluetooth-card" onClick={()=>setPanel('bluetooth')}><span className="bluetooth-icon"><Bluetooth size={22}/></span><span><strong>کنار هم بازی کنید</strong><small>دو نفر، دو گوشی، یک واژه</small></span><ArrowLeft size={18}/></button><div className="pack-note"><Download size={15}/><span>بستهٔ تمرین اولیه<span>{fa(PRACTICE.length)} واژه با معنی · همراه برنامه</span></span><Check size={15}/></div></aside>
    <section className="glass board-card" aria-label="صفحهٔ بازی"><div className="board-top"><span className="mode-label"><span/>تمرین آفلاین</span><span className={'timer '+(entry&&!finished&&seconds<=10?'urgent':'')}><Clock3 size={16}/>{entry&&!finished?fa(seconds):'۶۰'}<small>ثانیه</small></span></div>
     <div className="board-title"><h2>{finished?(won?'چه خوب پیدایش کردی!':'هر واژه، یک یادگیری.'):(entry?'واژهٔ پنهان را پیدا کن':'آماده‌ای کشفش کنی؟')}</h2><p>{entry?category+' · '+fa(length)+' حرف · '+fa(RULES.attempts)+' فرصت':'یک دسته انتخاب کن و شروع کن.'}</p></div>
     <div className="grid" role="group" aria-label="حدس‌ها">{Array.from({length:RULES.attempts},(_,row)=><div className="tile-row" key={row}>{Array.from({length},(_,col)=>{const guess=guesses[row];const letter=guess?.[col]??(row===guesses.length&&!finished?draft[col]:'');const mark=guess&&entry?evaluate(guess,entry.word)[col]:'';return <div key={col} className={'tile '+mark+(letter&&!mark?' filled':'')} aria-label={letter?letter+' '+({correct:'جای درست',present:'جای دیگر',absent:'در واژه نیست'}[mark as Mark]??''):'خانهٔ خالی'}>{letter}{mark==='present'&&<span className="tile-dot"/>}</div>;})}</div>)}</div>
     {finished&&entry?<div className="result" aria-live="polite"><div><strong>{entry.word}</strong><p>{entry.meaning}</p></div><button className="icon-button" onClick={share} aria-label="کپی نتیجه"><Share2 size={19}/></button><button className="icon-button" onClick={start} aria-label="بازی دوباره"><RotateCcw size={19}/></button></div>:<div className="legend"><span><i className="correct"/>جای درست</span><span><i className="present"/>جای دیگر</span><span><i className="absent"/>در واژه نیست</span></div>}
     <div className="keyboard" aria-label="صفحه‌کلید فارسی">{keys.map((line,i)=><div className="key-row" key={line}>{i===2&&<button className="key action-key" disabled={!entry||finished} onClick={()=>input('Enter')}>ثبت</button>}{Array.from(line).map(k=><button className={'key '+(marks[k]??'')} disabled={!entry||finished} key={k} onClick={()=>input(k)}>{k}</button>)}{i===2&&<button className="key action-key" aria-label="حذف حرف" disabled={!entry||finished} onClick={()=>input('Backspace')}><Delete size={18}/></button>}</div>)}</div>
    </section>
    <aside className="right-column"><section className="glass online-card"><div className="section-label"><span>فراتر از تمرین</span><Globe size={18}/></div><div className="orbit"><span className="orbit-letter">و</span><span className="orbit-chip chip-one">ژ</span><span className="orbit-chip chip-two">ا</span><span className="orbit-chip chip-three">ه</span></div><h2>حریف بعدی‌ات<br/>منتظر یک واژه است.</h2><p>شش دور رقابت؛ دسته را تو انتخاب کن.<br/>برای هر نوبت، ۲۴ ساعت فرصت داری.</p><button className="secondary" onClick={()=>setTab('matches')}>ورود به رقابت‌ها<ArrowLeft size={17}/></button><small>۴ رقابت هم‌زمان رایگان</small></section><section className="glass stats-card"><div className="section-label"><span>مسیر کشف تو</span><Trophy size={17}/></div><div className="stats-value">{fa(played)}<span>تمرین کامل‌شده</span></div><p>از همین اولین واژه شروع می‌شود.</p></section></aside>
   </div>:<section className="glass matches-view"><div className="empty-icon"><Layers3 size={36}/></div><span className="eyebrow">رقابت آنلاین</span><h2>جای چهار رقابت تو اینجاست.</h2><p>برای رقابت با بازیکن‌های دیگر، حساب کاربری لازم است.<br/>رقابت آنلاین پس از اتصال پایگاه داده و فعال‌سازی ورود باز می‌شود.</p><div className="slots">{[1,2,3,4].map(n=><div key={n}><span>{fa(n)}</span>جای خالی</div>)}</div><button className="primary" onClick={()=>setPanel('profile')}>حساب کاربری<ArrowLeft size={17}/></button><button className="text-button" onClick={()=>setTab('play')}>فعلاً تمرین می‌کنم</button></section>}
  </main>
  <footer><span>واژه<span className="footer-dot">·</span>برای لذتِ پیدا کردن</span><button onClick={()=>setPanel('help')}>چطور بازی کنم؟<ArrowLeft size={13}/></button><span className="footer-build">ساخته‌شده برای کلمه‌ها، و تو.</span></footer>
  <nav className="mobile-nav" aria-label="پیمایش موبایل"><button className={tab==='play'?'active':''} onClick={()=>setTab('play')}><Gamepad2 size={20}/>بازی</button><button className={tab==='matches'?'active':''} onClick={()=>setTab('matches')}><Layers3 size={20}/>رقابت‌ها</button><button onClick={()=>setPanel('profile')}><UserRound size={20}/>حساب من</button></nav>
  {notice&&<div className="toast" role="status">{notice}</div>}
  {panel&&<div className="modal-backdrop" onClick={()=>setPanel(null)}><section className="glass modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={e=>e.stopPropagation()}><button className="close icon-button" aria-label="بستن" onClick={()=>setPanel(null)}><X size={20}/></button><span className="brand-symbol">و</span><h2 id="modal-title">{panel==='help'?'هر حدس، یک قدم نزدیک‌تر':panel==='bluetooth'?'رقابت کنار هم': 'خوش آمدی، واژه‌باز.'}</h2>{panel==='help'?<><p>واژهٔ پنهان را در شش فرصت و ۶۰ ثانیه پیدا کن. خانهٔ سفید یعنی حرف در جای درست است؛ خانهٔ راه‌راه یعنی حرف جای دیگری است؛ خانهٔ تیره یعنی این حرف در واژه نیست.</p><p>در پایان، معنی واژه را ببین. این نسخه یک بستهٔ کوچک تمرینی دارد؛ واژه‌نامهٔ کامل در حال آماده‌سازی است.</p></>:panel==='bluetooth'?<p>رقابت بلوتوث برای نسخهٔ نصب‌شدهٔ اندروید در نظر گرفته شده است. در این نسخهٔ وب هنوز فعال نیست.</p>:<><p>تمرین آفلاین بدون حساب در دسترس است. ورود و ثبت‌نام پس از انتخاب روش احراز هویت و اتصال پایگاه داده فعال می‌شود.</p><p className="muted">خرید سکه و راهنما هنوز فعال نشده است.</p></>}<button className="primary" onClick={()=>setPanel(null)}>متوجه شدم<Check size={16}/></button></section></div>}
 </div>;
}