import test from "node:test";
import assert from "node:assert/strict";
import {getReminderOccurrences,localDateKey,validateReminder} from "../src/planner-reminders.js";
test("local date key uses local calendar date",()=>assert.equal(localDateKey(new Date(2026,11,25,0,30)),"2026-12-25"));
test("weekly reminder only returns selected weekdays and multiple times",()=>{
 const now=new Date(2026,11,25,8,0),task={date:"2026-12-25",reminder:{mode:"weekly",days:[5],times:["09:00","17:00"],startDate:"2026-12-25"}};
 const dates=getReminderOccurrences(task,now,1,50);
 assert.deepEqual(dates.map(d=>[d.getDay(),d.getHours()]),[[5,9],[5,17]]);
});
test("daily reminders stay in the local timezone and obey the scheduling cap",()=>{
 const now=new Date(2026,11,25,8),task={reminder:{mode:"daily",times:["09:00","17:00"],startDate:"2026-12-25"}};
 const dates=getReminderOccurrences(task,now,30,50);
 assert.equal(dates.length,50);assert.equal(dates[0].getHours(),9);assert.equal(dates[0].getDate(),25);
});
test("one-time reminder uses chosen reminder date and ignores past times",()=>{
 const now=new Date(2026,11,26,10),task={date:"2026-12-25",reminder:{mode:"once",times:["09:00","11:30"],startDate:"2026-12-26"}};
 const dates=getReminderOccurrences(task,now);
 assert.equal(dates.length,1);assert.equal(dates[0].getHours(),11);assert.equal(dates[0].getDate(),26);
});
test("invalid empty times and weekly day selection are rejected",()=>{
 assert.ok(validateReminder({mode:"daily",times:[]}));
 assert.ok(validateReminder({mode:"weekly",times:["09:00"],days:[]}));
 assert.equal(validateReminder({mode:"weekly",times:["09:00"],days:[1]}),"");
});
