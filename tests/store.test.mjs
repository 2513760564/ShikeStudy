import test from 'node:test'
import assert from 'node:assert/strict'
import {dayKey,KEY,calculateStats} from '../utils/model.js'
import {readState,saveTask,toggleTask,deleteTask,saveSession,deleteSession,saveNote,deleteNote,saveProfile,clearState,loadSample} from '../utils/store.js'
const storage=new Map()
globalThis.uni={getStorageSync:key=>storage.has(key)?structuredClone(storage.get(key)):undefined,setStorageSync:(key,value)=>storage.set(key,structuredClone(value))}
test('完整任务、学习记录、笔记及持久化流程',()=>{
 clearState()
 assert.throws(()=>saveTask({title:' '}))
 let state=saveTask({title:'数据结构',subject:'专业课',priority:'重要',due:dayKey(),description:'整理题目'})
 const id=state.tasks[0].id
 assert.ok(storage.has(KEY));assert.equal(readState().tasks[0].title,'数据结构')
 saveTask({title:'数据结构复习',subject:'专业课',priority:'普通',due:dayKey(),description:''},id)
 assert.equal(readState().tasks.length,1);assert.equal(readState().tasks[0].id,id)
 toggleTask(id);assert.equal(calculateStats(readState()).completion,100)
 saveSession({subject:'专业课',date:dayKey(),minutes:'25',taskId:id,memo:'复习'})
 assert.equal(calculateStats(readState()).todayMinutes,25)
 deleteTask(id);assert.equal(readState().sessions[0].taskId,'');assert.equal(readState().sessions.length,1)
 deleteSession(readState().sessions[0].id);assert.equal(calculateStats(readState()).todayMinutes,0)
 state=saveNote({title:'笔记',subject:'数学',content:'复习极限',image:''})
 const nid=state.notes[0].id
 saveNote({title:'笔记二',subject:'数学',content:'更新',image:''},nid)
 assert.equal(readState().notes[0].title,'笔记二')
 deleteNote(nid);assert.equal(readState().notes.length,0)
 saveProfile({name:'测试用户',goal:'90',vibration:false})
 assert.equal(readState().profile.goal,90)
 assert.throws(()=>saveProfile({name:'',goal:90}))
 loadSample();assert.equal(readState().tasks.length,3)
 clearState();assert.equal(readState().tasks.length,0)
})
