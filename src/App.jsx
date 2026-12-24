import { useMemo, useState } from "react";
import { readValue, writeValue } from "./core/storage.js";

const tools = [
  { id: "writer", icon: "✍", title: "نویسنده هیوا", desc: "تولید و ویرایش متن" },
  { id: "translator", icon: "文", title: "مترجم", desc: "ترجمه فارسی و زبان‌های دیگر" },
  { id: "planner", icon: "▦", title: "برنامه‌ریز", desc: "مدیریت کارهای روزانه" },
  { id: "story", icon: "✧", title: "داستان‌ساز", desc: "ایده‌پردازی و ساخت داستان" }
];

function Header({ onHome }) {
  return <header className="topbar">
    <button className="brand" onClick={onHome} aria-label="صفحه اصلی">
      <span className="brand-mark">ه</span><span>هیوا</span>
    </button>
    <span className="top-caption">همراه هوشمند تو</span>
    <div className="avatar">م</div>
  </header>;
}

function Home({ onOpen }) {
  return <>
    <section className="welcome">
      <div className="welcome-glow" />
      <p className="eyebrow">فضای شخصی تو</p>
      <h1>سلام، به هیوا خوش آمدی</h1>
      <p className="welcome-copy">ایده‌هایت را به نتیجه تبدیل کن.</p>
      <div className="welcome-orbit"><span>ه</span></div>
    </section>
    <div className="section-heading"><div><p className="eyebrow">ابزارهای هیوا</p><h2>از کجا شروع کنیم؟</h2></div><span className="count">۴ ابزار</span></div>
    <div className="tool-grid">
      {tools.map((tool, i) => <button className={`tool-card tone-${i}`} key={tool.id} onClick={() => onOpen(tool.id)}>
        <span className="tool-icon">{tool.icon}</span><span className="tool-title">{tool.title}</span><span className="tool-desc">{tool.desc}</span><span className="tool-arrow">←</span>
      </button>)}
    </div>
    <section className="note-card"><span className="note-icon">✦</span><div><strong>هیوا در حال رشد است</strong><p>این نسخه، پایه اپلیکیشن اندروید هیواست. ابزارها مرحله‌به‌مرحله تکمیل می‌شوند.</p></div></section>
  </>;
}

function ToolPage({ id, onBack }) {
  const tool = tools.find(x => x.id === id);
  const [text, setText] = useState(() => {
    const draft = readValue(`drafts.${id}`, { fallback: null });
    return typeof draft?.text === "string" ? draft.text : "";
  });
  const [saved, setSaved] = useState(false);
  const [storageError, setStorageError] = useState("");
  const isPlanner = id === "planner";
  const [tasks, setTasks] = useState(() => {
    const stored = readValue("planner.tasks", { fallback: [] });
    return Array.isArray(stored) ? stored : [];
  });
  const [task, setTask] = useState("");
  if (!tool) return null;

  function addTask(event) {
    event.preventDefault();
    const value = task.trim();
    if (!value) return;
    const next = [...tasks, { id: Date.now(), title: value, done: false }];
    setTasks(next); writeValue("planner.tasks", next); setTask("");
  }
  function toggleTask(id) {
    const next = tasks.map(item => item.id === id ? { ...item, done: !item.done } : item);
    setTasks(next); writeValue("planner.tasks", next);
  }
  function deleteTask(id) {
    const next = tasks.filter(item => item.id !== id);
    setTasks(next); writeValue("planner.tasks", next);
  }
  function saveDraft() {
    const ok = writeValue(`drafts.${id}`, { text, updatedAt: new Date().toISOString() });
    setSaved(ok);
    setStorageError(ok ? "" : "ذخیره‌سازی در این دستگاه در دسترس نیست.");
  }
  function deleteDraft() {
    const ok = writeValue(`drafts.${id}`, { text: "", updatedAt: new Date().toISOString() });
    if (ok) {
      setText("");
      setSaved(false);
      setStorageError("");
    } else {
      setStorageError("پاک‌کردن پیش‌نویس انجام نشد.");
    }
  }

  return <section className="tool-page">
    <button className="back-button" onClick={onBack}>→ بازگشت به خانه</button>
    <div className="tool-page-heading"><span className="tool-icon large">{tool.icon}</span><div><p className="eyebrow">ابزار هیوا</p><h1>{tool.title}</h1><p>{tool.desc}</p></div></div>
    {isPlanner ? <>
      <form className="task-form" onSubmit={addTask}><input value={task} onChange={e => setTask(e.target.value)} placeholder="کار جدید را بنویس..." aria-label="عنوان کار جدید" /><button type="submit">افزودن</button></form>
      <div className="task-summary"><strong>کارهای من</strong><span>{tasks.filter(x => x.done).length} از {tasks.length} انجام‌شده</span></div>
      <div className="task-list">{tasks.length === 0 ? <p className="empty-state">هنوز کاری ثبت نکرده‌ای. اولین کار را اضافه کن.</p> : tasks.map(item => <div className="task-row" key={item.id}><label><input type="checkbox" checked={item.done} onChange={() => toggleTask(item.id)} /><span className={item.done ? "done" : ""}>{item.title}</span></label><button className="delete-task" onClick={() => deleteTask(item.id)} aria-label="حذف کار">×</button></div>)}</div>
      <p className="local-hint">کارها فعلاً فقط روی همین دستگاه ذخیره می‌شوند.</p>
    </> : <>
      <div className="coming-card"><span className="coming-spark">✦</span><strong>اتصال هوش مصنوعی در مرحله بعد فعال می‌شود</strong><p>برای حفظ امنیت، کلید سرویس هوش مصنوعی داخل اپلیکیشن قرار نمی‌گیرد. ابتدا زیرساخت امن اتصال را آماده می‌کنیم.</p></div>
      <label className="field-label" htmlFor="tool-text">{id === "translator" ? "متن برای ترجمه" : id === "story" ? "ایده یا موضوع داستان" : "متن یا درخواست تو"}</label>
      <textarea id="tool-text" value={text} onChange={e => { setText(e.target.value); setSaved(false); }} placeholder={id === "translator" ? "متنی را که می‌خواهی ترجمه شود وارد کن..." : "اینجا بنویس..."} rows={6} />
      <div className="draft-actions">
        <button className="primary-button" onClick={saveDraft} disabled={!text.trim()}>ذخیره پیش‌نویس روی دستگاه</button>
        <button className="secondary-button" onClick={deleteDraft} disabled={!text}>پاک‌کردن متن</button>
      </div>
      {saved && <p className="saved-message" role="status">پیش‌نویس روی دستگاه ذخیره شد.</p>}
      {storageError && <p className="storage-error" role="alert">{storageError}</p>}
      <p className="local-hint">پیش‌نویس ذخیره‌شده با بازکردن دوباره این ابزار بازیابی می‌شود. تولید هوش مصنوعی در مرحله اتصال امن فعال خواهد شد.</p>
    </>}
  </section>;
}

export default function App() {
  const [active, setActive] = useState("home");
  const currentTitle = useMemo(() => tools.find(x => x.id === active)?.title || "خانه", [active]);
  return <div className="app-shell">
    <Header onHome={() => setActive("home")} />
    <main className="main-content">
      {active === "home" ? <Home onOpen={setActive} /> : <ToolPage key={active} id={active} onBack={() => setActive("home")} />}
    </main>
    <nav className="bottom-nav" aria-label="ناوبری اصلی">
      <button className={active === "home" ? "active" : ""} onClick={() => setActive("home")}><span>⌂</span>خانه</button>
      <button className={active === "planner" ? "active" : ""} onClick={() => setActive("planner")}><span>▦</span>برنامه‌ریز</button>
      <button className={active !== "home" && active !== "planner" ? "active" : ""} onClick={() => setActive("writer")}><span>✧</span>ابزارها</button>
    </nav>
    <footer className="app-footer"><span>{currentTitle}</span><span>هیوا · نسخه آزمایشی ۰.۱</span></footer>
  </div>;
}
