// 业务纯函数：不依赖 uni API，可直接用 Node 测试。
export const SUBJECTS = ['专业课', '英语', '数学', '通识', '其他']
export const PRIORITIES = ['普通', '重要', '紧急']
export const KEY = 'shike-study-v1'
export function dayKey(value = new Date()) {
  const d = new Date(value)
  const pad = n => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate())
}
export function shiftDay(key, offset) {
  const [y,m,d] = key.split('-').map(Number)
  return dayKey(new Date(y,m-1,d+offset))
}
export function validDay(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key || '')) return false
  return shiftDay(key,0) === key
}
export const newId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,9)
export function emptyState() {
  return { version: 1, tasks: [], sessions: [], notes: [], profile: { name: '同学', goal: 60, vibration: true } }
}
export function normalizeState(value) {
  const base = emptyState()
  if (!value || typeof value !== 'object' || value.version !== 1) return base
  const profile = value.profile || {}
  return {
    version: 1,
    tasks: Array.isArray(value.tasks) ? value.tasks.filter(x => x && x.id && typeof x.title === 'string') : [],
    sessions: Array.isArray(value.sessions) ? value.sessions.filter(x => x && x.id && validDay(x.date) && Number.isFinite(x.minutes) && x.minutes > 0) : [],
    notes: Array.isArray(value.notes) ? value.notes.filter(x => x && x.id && typeof x.title === 'string') : [],
    profile: { name: typeof profile.name === 'string' && profile.name.trim() ? profile.name : base.profile.name,
      goal: Number.isInteger(profile.goal) && profile.goal >= 15 && profile.goal <= 720 ? profile.goal : base.profile.goal,
      vibration: profile.vibration !== false }
  }
}
export function validateTask(t) {
  if (!String(t.title || '').trim()) return '请输入任务名称'
  if (String(t.title).trim().length > 40) return '任务名称最多40字'
  if (!SUBJECTS.includes(t.subject)) return '请选择学习分类'
  if (!PRIORITIES.includes(t.priority)) return '请选择优先级'
  if (!validDay(t.due)) return '请选择有效截止日期'
  if (String(t.description || '').length > 500) return '任务说明最多500字'
  return ''
}
export function validateSession(s) {
  if (!SUBJECTS.includes(s.subject)) return '请选择学习分类'
  if (!validDay(s.date) || s.date > dayKey()) return '请选择有效且不晚于今天的日期'
  if (!/^\d+$/.test(String(s.minutes)) || !Number.isInteger(Number(s.minutes)) || Number(s.minutes) < 1 || Number(s.minutes) > 720) return '时长应为1–720的整数分钟'
  if (String(s.memo || '').length > 150) return '备注最多150字'
  return ''
}
export function validateNote(n) {
  if (!String(n.title || '').trim()) return '请输入笔记标题'
  if (String(n.title).trim().length > 40) return '标题最多40字'
  if (!SUBJECTS.includes(n.subject)) return '请选择学习分类'
  if (!String(n.content || '').trim() && !n.image) return '请输入笔记正文或添加图片'
  if (String(n.content || '').length > 1500) return '正文最多1500字'
  return ''
}
export function filterTasks(tasks, status = '全部', query = '', today = dayKey()) {
  const word = query.trim().toLowerCase()
  return tasks.filter(t => {
    const ok = status === '全部' || (status === '待完成' && !t.done) || (status === '已完成' && t.done) || (status === '已逾期' && !t.done && t.due < today)
    return ok && (!word || (t.title+' '+t.subject+' '+(t.description || '')).toLowerCase().includes(word))
  }).sort((a,b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due) || PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority))
}
export function calculateStats(state, today = dayKey()) {
  const days = Array.from({length:7}, (_,i) => shiftDay(today,i-6))
  const daily = days.map(date => ({ date, minutes: state.sessions.filter(s => s.date === date).reduce((sum,s) => sum+s.minutes,0) }))
  const categories = SUBJECTS.map(name => ({ name, minutes: state.sessions.filter(s => s.subject === name && days.includes(s.date)).reduce((sum,s) => sum+s.minutes,0) }))
  const completed = state.tasks.filter(t => t.done).length
  const total = state.tasks.length
  const todayMinutes = daily[6].minutes
  const weekMinutes = daily.reduce((sum,d) => sum+d.minutes,0)
  const dates = new Set(state.sessions.map(s => s.date))
  let streak = 0
  let cursor = dates.has(today) ? today : shiftDay(today,-1)
  while (dates.has(cursor)) { streak++; cursor = shiftDay(cursor,-1) }
  return { total, completed, pending: total-completed, completion: total ? Math.round(completed*100/total) : 0,
    todayMinutes, weekMinutes, activeDays: daily.filter(d => d.minutes > 0).length, daily, categories, streak,
    goalPercent: Math.min(100, Math.round(todayMinutes*100/state.profile.goal)) }
}
// 本周目标对比：以“每日目标 × 7”为本周目标，与最近7天实际时长比较（独立设计的功能）
export function weekGoal(state, today = dayKey()) {
  const target = state.profile.goal * 7
  const minutes = state.sessions.filter(s => s.date >= shiftDay(today, -6) && s.date <= today).reduce((sum, s) => sum + s.minutes, 0)
  return { target, minutes, percent: Math.min(100, Math.round(minutes * 100 / target)), remaining: Math.max(0, target - minutes) }
}
export function sampleState(today = dayKey()) {
  const state = emptyState()
  state.tasks = [
    {id:newId(),title:'复习数据结构第三章',subject:'专业课',priority:'重要',due:today,description:'整理栈与队列的比较表，完成课后练习。',done:false},
    {id:newId(),title:'阅读英语课堂笔记',subject:'英语',priority:'普通',due:shiftDay(today,1),description:'标记生词并整理例句。',done:false},
    {id:newId(),title:'整理高等数学错题',subject:'数学',priority:'普通',due:shiftDay(today,-1),description:'回顾函数极限的计算方法。',done:true}
  ]
  state.sessions = [0,-1,-2,-4].map((offset,i)=>({id:newId(),subject:SUBJECTS[i%3],date:shiftDay(today,offset),minutes:[35,50,25,40][i],memo:'示例学习记录',taskId:''}))
  state.notes = [{id:newId(),title:'栈与队列复习提纲',subject:'专业课',content:'栈遵循后进先出，队列遵循先进先出。复习时尝试用自己的例子解释两者。',image:'',updated:Date.now()}]
  return state
}
