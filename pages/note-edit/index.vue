<template>
  <view class="screen">
    <view class="heading page-title">{{ id ? '编辑复习笔记' : '新建复习笔记' }}</view>

    <view v-if="missing" class="card empty">笔记不存在，请返回重新选择。</view>

    <view v-else class="card">
      <view class="field">
        <text class="label">笔记标题 *</text>
        <input v-model="form.title" class="control" maxlength="40" placeholder="例如：本周复习重点" />
      </view>

      <view class="field">
        <text class="label">学习分类</text>
        <picker :range="subjects" :value="subjects.indexOf(form.subject)" @change="form.subject = subjects[Number($event.detail.value)]">
          <view class="control row"><text>{{ form.subject }}</text><text class="muted">⌄</text></view>
        </picker>
      </view>

      <view class="field">
        <text class="label">笔记正文</text>
        <textarea v-model="form.content" class="control" maxlength="1500" placeholder="总结知识点、记录错题和复习计划" />
        <view class="muted counter">{{ form.content.length }} / 1500</view>
      </view>

      <!-- 图片附件：调用相册或相机（原生能力） -->
      <view class="field">
        <text class="label">图片附件（可选）</text>
        <image v-if="form.image" class="photo" :src="form.image" mode="aspectFit" @tap="preview" />
        <view class="actions">
          <button class="btn secondary" :disabled="busy" @tap="pick">{{ form.image ? '更换图片' : '相册 / 拍照' }}</button>
          <button v-if="form.image" class="btn danger" :disabled="busy" @tap="drop">移除</button>
        </view>
        <view class="sub hint">每篇笔记可保存一张图片。网页端请选择小于700KB的图片。</view>
      </view>

      <button class="btn" :disabled="busy" @tap="save">{{ busy ? '处理中…' : '保存笔记' }}</button>
      <button v-if="id" class="btn danger" style="margin-top: 16rpx" :disabled="busy" @tap="remove">删除笔记</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { SUBJECTS, validateNote } from '../../utils/model.js'
import { readState, saveNote, deleteNote, toast, failure, confirmAction } from '../../utils/store.js'
import { choosePhoto, persistPhoto, removePhoto } from '../../utils/media.js'

const subjects = SUBJECTS
const id = ref('')            // 有 id 表示编辑
const original = ref('')      // 原图片路径，替换或删除时清理
const staged = ref(false)     // 本次是否新选了图片（尚未持久化）
const missing = ref(false)
const busy = ref(false)       // 图片处理或保存中，禁用按钮
const form = reactive({ title: '', subject: SUBJECTS[0], content: '', image: '' })

onLoad(o => {
  id.value = String(o.id || '')
  if (id.value) {
    const n = readState().notes.find(n => n.id === id.value)
    if (n) { Object.assign(form, n); original.value = n.image || '' }
    else missing.value = true
  }
})

// 选择图片：临时路径先预览，保存时再持久化
async function pick() {
  if (busy.value) return
  busy.value = true
  try { form.image = await choosePhoto(); staged.value = true }
  catch (e) { failure(e) }
  finally { busy.value = false }
}

const preview = () => uni.previewImage({ urls: [form.image], current: form.image })
function drop() { form.image = ''; staged.value = false }
const back = () => uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/notes/index' }) })

// 保存：先持久化图片，再写入笔记；失败时回滚，避免残留无效文件
async function save() {
  if (busy.value || missing.value) return
  const error = validateNote(form)
  if (error) { toast(error); return }
  busy.value = true
  let saved = ''
  try {
    if (staged.value && form.image) saved = await persistPhoto(form.image)
    const image = saved || form.image
    saveNote({ ...form, image }, id.value)
    if (original.value && original.value !== image) removePhoto(original.value)
    toast('笔记已保存')
    back()
  } catch (e) {
    if (saved) removePhoto(saved)
    if (saved) { form.image = original.value; staged.value = false }
    failure(e)
    busy.value = false
  }
}

function remove() {
  confirmAction('删除笔记', '笔记正文和图片附件将被移除。', () => {
    deleteNote(id.value)
    removePhoto(original.value)
    toast('已删除')
    back()
  })
}
</script>

<style scoped>
.counter { text-align: right; margin-top: 8rpx; }
.hint { margin-top: 14rpx; }
.photo { width: 100%; height: 330rpx; border-radius: 18rpx; background: #eff3ef; margin-bottom: 16rpx; }
</style>
