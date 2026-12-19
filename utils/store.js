import { KEY, emptyState, normalizeState, newId, validateTask, validateSession, validateNote, sampleState } from './model.js'
// 每次写入先读取最新数据；持久化失败时抛出错误，不显示虚假成功。
export function readState() {
  try { return normalizeState(uni.getStorageSync(KEY)) }
  catch (e) { console.warn('读取学习数据失败',e); return emptyState() }
}
export function saveState(state) {
  uni.setStorageSync(KEY,state)
  return state
}
function update(fn) {
  const state = readState()
  fn(state)
  return saveState(state)
}
export function saveTask(input,id='') {
  const error=validateTask(input); if (error) throw new Error(error)
  const item={title:input.title.trim(),subject:input.subject,priority:input.priority,due:input.due,description:(input.description || '').trim()}
  return update(s=>{
    const index=s.tasks.findIndex(t=>t.id===id)
    if(id && index<0) throw new Error('任务不存在')
    if(index>=0) s.tasks[index]={...s.tasks[index],...item}
    else s.tasks.unshift({...item,id:newId(),done:false})
  })
}
export function toggleTask(id) {
  return update(s=>{const t=s.tasks.find(x=>x.id===id);if(!t) throw new Error('任务不存在');t.done=!t.done})
}
export function deleteTask(id) { return update(s=>{s.tasks=s.tasks.filter(t=>t.id!==id);s.sessions=s.sessions.map(x=>x.taskId===id?{...x,taskId:''}:x)}) }
export function saveSession(input) {
  const error=validateSession(input); if(error) throw new Error(error)
  return update(s=>s.sessions.unshift({id:newId(),subject:input.subject,date:input.date,minutes:Number(input.minutes),memo:(input.memo||'').trim(),taskId:s.tasks.some(t=>t.id===input.taskId)?input.taskId:''}))
}
export function deleteSession(id) { return update(s=>{s.sessions=s.sessions.filter(x=>x.id!==id)}) }
export function saveNote(input,id='') {
  const error=validateNote(input); if(error) throw new Error(error)
  return update(s=>{
    const item={title:input.title.trim(),subject:input.subject,content:(input.content||'').trim(),image:input.image||'',updated:Date.now()}
    const index=s.notes.findIndex(n=>n.id===id)
    if(id && index<0) throw new Error('笔记不存在')
    if(index>=0) s.notes[index]={...s.notes[index],...item}
    else s.notes.unshift({...item,id:newId()})
  })
}
export function deleteNote(id) { return update(s=>{s.notes=s.notes.filter(n=>n.id!==id)}) }
export function saveProfile(p) {
  const name=String(p.name||'').trim(), goal=Number(p.goal)
  if(!name || name.length>16) throw new Error('昵称应为1–16字')
  if(!Number.isInteger(goal)||goal<15||goal>720) throw new Error('每日目标应为15–720整数分钟')
  return update(s=>{s.profile={name,goal,vibration:!!p.vibration}})
}
export function loadSample() { return saveState(sampleState()) }
export function clearState() { return saveState(emptyState()) }
export function toast(title) { uni.showToast({title,icon:'none',duration:2000}) }
export function failure(e) { toast(e && e.message ? e.message : '保存失败，请检查设备存储空间') }
export function confirmAction(title,content,fn) {
  uni.showModal({title,content,success:r=>{if(r.confirm){try{fn()}catch(e){failure(e)}}}})
}
export function vibrate() {
  if (!readState().profile.vibration) return
  // #ifndef H5
  uni.vibrateShort({fail:()=>{}})
  // #endif
}
