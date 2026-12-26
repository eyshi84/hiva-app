import { useEffect, useMemo, useState } from 'react';
import { Bell, Settings, Crown, Home, HeartPulse, GraduationCap, BriefcaseBusiness, CalendarDays, Check, Clock3, Plus, BookOpen, Dumbbell, Mail, Trophy, CalendarCheck, ChartNoAxesColumn, ListChecks, X, ChevronLeft, Sparkles } from 'lucide-react';

const seedTasks = [
  { id:1, title:'مطالعه کتاب انگلیسی', time:'۱۰:۰۰', category:'آموزش', icon:BookOpen, tone:'purple', done:false },
  { id:2, title:'ورزش صبحگاهی', time:'۱۷:۰۰', category:'سلامتی', icon:Dumbbell, tone:'green', done:false },
  { id:3, title:'بررسی ایمیل‌ها', time:'۱۹:۰۰', category:'کارها', icon:Mail, tone:'amber', done:false },
];

const categories = [
  { label:'شخصی', sub:'زندگی روزمره', icon:Home, tone:'green' },
  { label:'سلامتی', sub:'تندرستی', icon:HeartPulse, tone:'pink' },
  { label:'آموزش', sub:'یادگیری', icon:GraduationCap, tone:'blue' },
  { label:'کارها', sub:'فعالیت‌ها', icon:BriefcaseBusiness, tone:'amber' },
];

function App(){
  const [tasks,setTasks] = useState(()=>{try{return JSON.parse(localStorage.getItem('hiva-home-tasks'))||seedTasks;}catch{return seedTasks;}});
  useEffect(()=>{localStorage.setItem('hiva-home-tasks',JSON.stringify(tasks));},[tasks]);
  const [activeTab,setActiveTab] = useState('خانه');
  const [modal,setModal] = useState(false);
  const [title,setTitle] = useState('');
  const [time,setTime] = useState('20:00');
  const [notice,setNotice] = useState('');
  const [activeCategory,setActiveCategory] = useState('همه');
  const done = tasks.filter(t=>t.done).length;
  const percent = tasks.length ? Math.round(done/tasks.length*100) : 0;
  const today = useMemo(()=>new Intl.DateTimeFormat('fa-IR',{weekday:'long',day:'numeric',month:'long'}).format(new Date()),[]);
  const visibleTasks = activeCategory==='همه' ? tasks : tasks.filter(t=>t.category===activeCategory);
  const greeting = useMemo(()=>{const h=new Date().getHours();return h<11?'صبح بخیر':h<17?'ظهر بخیر':'عصر بخیر';},[]);
  const toggleTask = id => setTasks(old=>old.map(t=>t.id===id?{...t,done:!t.done}:t));
  const addTask = e => {e.preventDefault();if(!title.trim())return;setTasks(old=>[...old,{id:Date.now(),title:title.trim(),time,category:activeCategory==='همه'?'شخصی':activeCategory,icon:ListChecks,tone:'blue',done:false}]);setTitle('');setModal(false);setNotice('برنامه با موفقیت اضافه شد');setTimeout(()=>setNotice(''),2400);};
  const go = tab => {setActiveTab(tab);if(tab!=='خانه'){setNotice('بخش '+tab+' در مرحله بعد ساخته می‌شود');setTimeout(()=>setNotice(''),2400);}};
  return <main className="app-shell" dir="rtl">
    <div className="statusbar"><span>۹:۴۱</span><div className="status-icons"><span>▮▮▮</span><span>◉</span><span className="battery">۸۷٪</span></div></div>
    <header className="top-actions">
      <button className="avatar" aria-label="پروفایل"><span>م</span><i><Crown size={13}/></i></button>
      <div className="top-spacer"/>
      <button className="icon-action notification" aria-label="اعلان‌ها" onClick={()=>{setNotice('اعلان جدیدی ندارید');setTimeout(()=>setNotice(''),2200)}}><Bell/><b>۱</b></button>
      <button className="icon-action" aria-label="تنظیمات" onClick={()=>{setNotice('تنظیمات در مرحله بعد اضافه می‌شود');setTimeout(()=>setNotice(''),2200)}}><Settings/></button>
    </header>

    <section className="welcome-card">
      <div className="welcome-photo" aria-hidden="true"/><div className="welcome-shade"/>
      <div className="welcome-copy"><p>{greeting} 👋</p><h1>امروز یک قدم بزرگ‌تر بردار!</h1><small>{today}</small></div>
    </section>

    <section className="progress-row" aria-label="پیشرفت امروز">
      <div className="progress-ring" style={{'--progress':percent+'%'}}><div><strong>{percent}٪</strong><span>پیشرفت امروز</span></div></div>
      <div className="stat-stack">
        <div className="stat-card"><div><strong>{done} از {tasks.length}</strong><span>تکمیل شده</span></div><i className="stat-check"><Check/></i></div>
        <div className="stat-card"><div><strong>۲ ساعت</strong><span>زمان مفید</span></div><i className="stat-clock"><Clock3/></i></div>
      </div>
    </section>

    <button className="add-main" onClick={()=>setModal(true)}><Plus size={24} strokeWidth={3}/> افزودن برنامه</button>

    <section className="category-grid" aria-label="دسته‌بندی‌ها">
      {categories.map(({label,sub,icon:Icon,tone})=><button key={label} className={'category-card '+tone} onClick={()=>{setActiveCategory(activeCategory===label?'همه':label);document.querySelector('.tasks-section')?.scrollIntoView({behavior:'smooth',block:'start'});}}><span className="category-icon"><Icon/></span><strong>{label}</strong><small>{sub}</small></button>)}
    </section>

    <section className="tasks-section">
      <div className="section-heading"><div><CalendarDays/><h2>{activeCategory==='همه'?'کارهای امروز':`کارهای ${activeCategory}`}</h2></div><button onClick={()=>setActiveCategory('همه')}>{activeCategory==='همه'?'مشاهده همه':'نمایش همه'} <ChevronLeft size={17}/></button></div>
      <div className="task-list">
        {visibleTasks.slice(0,5).map((task)=>{const Icon=task.icon;return <article className={'task-card '+task.tone+(task.done?' is-done':'')} key={task.id}><button className="task-toggle" onClick={()=>toggleTask(task.id)} aria-label={task.done?'علامت‌گذاری به‌عنوان انجام‌نشده':'تکمیل برنامه'}>{task.done&&<Check size={17}/>}</button><time>{task.time}</time><strong>{task.title}</strong><span className="task-icon"><Icon/></span></article>})}
        {!visibleTasks.length&&<p className="empty-tasks">{tasks.length?'در این دسته برنامه‌ای ثبت نشده.':'هنوز برنامه‌ای برای امروز ثبت نکرده‌ای.'}</p>}
      </div>
    </section>

    <button className="motivation-card" onClick={()=>setNotice('هر قدم کوچک، تو را به هدفت نزدیک‌تر می‌کند!')}><span className="trophy"><Trophy/></span><span className="motivation-copy"><strong>به مسیر موفقیت نزدیک‌تر شو!</strong><small>با هیوا، برنامه‌ریزی هوشمندانه داشته باش</small></span><ChevronLeft className="motivation-arrow"/></button>

    <nav className="bottom-nav" aria-label="ناوبری اصلی">
      {[['خانه',Home],['تقویم',CalendarDays],['برنامه‌ها',CalendarCheck],['گزارش‌ها',ChartNoAxesColumn]].map(([label,Icon])=><button key={label} className={activeTab===label?'active':''} onClick={()=>go(label)}><Icon/><span>{label}</span></button>)}
    </nav>

    {notice&&<div className="toast" role="status">{notice}</div>}
    {modal&&<div className="modal-backdrop" onClick={()=>setModal(false)}><form className="task-modal" onSubmit={addTask} onClick={e=>e.stopPropagation()}><div className="modal-heading"><h2>برنامه جدید</h2><button type="button" onClick={()=>setModal(false)} aria-label="بستن"><X/></button></div><label>عنوان برنامه<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="مثلاً مطالعه زبان" required/></label><label>ساعت انجام<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label><label>دسته‌بندی<select value={activeCategory==='همه'?'شخصی':activeCategory} onChange={e=>setActiveCategory(e.target.value)}><option>شخصی</option><option>سلامتی</option><option>آموزش</option><option>کارها</option></select></label><button className="modal-submit" type="submit">ذخیره برنامه</button></form></div>}
  </main>;
}
export default App;
