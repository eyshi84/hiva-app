export const localDateKey=(date=new Date())=>{const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,"0"),d=String(date.getDate()).padStart(2,"0");return `${y}-${m}-${d}`;};
export function validateReminder(reminder={}){
 const times=Array.isArray(reminder.times)?reminder.times:[];
 if(!times.length)return "حداقل یک ساعت برای یادآوری انتخاب کن.";
 if(times.some(t=>!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(t)))return "یکی از ساعت‌ها معتبر نیست.";
 if(reminder.mode==="weekly"&&(!Array.isArray(reminder.days)||reminder.days.length===0))return "حداقل یک روز هفته را انتخاب کن.";
 if(reminder.mode==="once"&&!/^\\d{4}-\\d{2}-\\d{2}$/.test(reminder.startDate||""))return "تاریخ یادآوری را مشخص کن.";
 return "";
}
export function getReminderOccurrences(task,now=new Date(),horizonDays=30,limit=50){
 const r=task.reminder||{},times=Array.isArray(r.times)?r.times:[],mode=r.mode||"once";
 if(!times.length)return [];
 const dateKey=mode==="once"?(task.date||r.startDate||localDateKey(now)):(r.startDate||task.date||localDateKey(now));
 const [sy,sm,sd]=dateKey.split("-").map(Number),start=new Date(sy,sm-1,sd,0,0,0,0);
 const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const first=start>today?start:today;
 const out=[];
 if(mode==="once"){
  for(const time of times){const [h,m]=time.split(":").map(Number),at=new Date(sy,sm-1,sd,h,m);if(at>now)out.push(at);}
  return out.slice(0,limit);
 }
 const end=new Date(today);end.setDate(end.getDate()+horizonDays);
 for(const d=new Date(first);d<=end&&out.length<limit;d.setDate(d.getDate()+1)){
  if(mode==="weekly"&&!(r.days||[]).includes(d.getDay()))continue;
  for(const time of times){const [h,m]=time.split(":").map(Number),at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m);if(at>now&&out.length<limit)out.push(at);}
 }
 return out;
}
