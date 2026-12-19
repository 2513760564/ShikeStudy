import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyState,dayKey,shiftDay,validDay,validateTask,validateSession,validateNote,calculateStats,filterTasks,sampleState,normalizeState,weekGoal } from '../utils/model.js'
test('日期跨月、闰年及非法日期',()=>{
 assert.equal(shiftDay('2024-03-01',-1),'2024-02-29')
 assert.equal(validDay('2026-02-29'),false)
 assert.equal(validDay('2026-12-19'),true)
})
test('任务、记录、笔记表单边界校验',()=>{
 const t={title:'复习',subject:'数学',priority:'重要',due:dayKey(),description:''}
 assert.equal(validateTask(t),'');assert.ok(validateTask({...t,title:'  '}))
 const s={subject:'数学',date:dayKey(),minutes:'25',memo:''}
 assert.equal(validateSession(s),'');for(const n of ['0','-1','1.5','721','abc',''])assert.ok(validateSession({...s,minutes:n}))
 assert.ok(validateSession({...s,date:shiftDay(dayKey(),1)}))
 assert.ok(validateNote({title:'笔记',subject:'数学',content:''}))
 assert.equal(validateNote({title:'笔记',subject:'数学',content:'错题复习'}),'')
})
test('零数据看板与统计联动',()=>{
 const empty=emptyState();assert.equal(calculateStats(empty,'2026-12-19').completion,0);assert.equal(calculateStats(empty,'2026-12-19').weekMinutes,0)
 const data=sampleState('2026-12-19'),stats=calculateStats(data,'2026-12-19')
 assert.equal(stats.weekMinutes,150);assert.equal(stats.todayMinutes,35);assert.equal(stats.completed,1);assert.equal(stats.completion,33);assert.equal(stats.activeDays,4);assert.equal(stats.streak,3)
 assert.equal(stats.categories.reduce((s,c)=>s+c.minutes,0),150)
 assert.equal(filterTasks(data.tasks,'已完成').length,1)
 assert.equal(filterTasks(data.tasks,'全部','英语').length,1)
 assert.equal(filterTasks(data.tasks,'已逾期','','2026-12-19').length,0)
})
test('坏缓存恢复默认值',()=>{
 assert.deepEqual(normalizeState(null),emptyState())
 assert.equal(normalizeState({version:1,profile:{goal:-1},tasks:null}).profile.goal,60)
})
test('本周目标对比：目标、进度与剩余时长',()=>{
 const data=sampleState('2026-12-19')
 const goal=weekGoal(data,'2026-12-19')
 assert.equal(goal.target,420)
 assert.equal(goal.minutes,150)
 assert.equal(goal.percent,36)
 assert.equal(goal.remaining,270)
 const done=emptyState();done.profile.goal=15
 done.sessions=[{id:'a',subject:'数学',date:'2026-12-19',minutes:120,memo:'',taskId:''}]
 assert.equal(weekGoal(done,'2026-12-19').percent,100)
 assert.equal(weekGoal(done,'2026-12-19').remaining,0)
})
