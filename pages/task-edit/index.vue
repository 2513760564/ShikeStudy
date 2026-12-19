<template>
  <view class="screen">
    <view class="heading page-title">{{ id ? '编辑任务' : '创建学习任务' }}</view>

    <view v-if="missing" class="card empty">任务不存在，请返回计划重新选择。</view>

    <view v-else class="card">
      <view class="field">
        <text class="label">任务名称 *</text>
        <input class="control" v-model="form.title" maxlength="40" placeholder="例如：复习数据结构" />
      </view>

      <view class="field">
        <text class="label">学习分类</text>
        <picker :range="subjects" :value="subjects.indexOf(form.subject)" @change="form.subject = subjects[Number($event.detail.value)]">
          <view class="control row"><text>{{ form.subject }}</text><text class="muted">⌄</text></view>
        </picker>
      </view>

      <view class="field">
        <text class="label">优先级</text>
        <view class="chips" style="margin-bottom: 0">
          <view v-for="p in priorities" :key="p" class="chip" :class="{ active: form.priority === p }" @tap="form.priority = p">{{ p }}</view>
        </view>
      </view>

      <view class="field">
        <text class="label">截止日期</text>
        <picker mode="date" :value="form.due" @change="form.due = $event.detail.value">
          <view class="control row"><text>{{ form.due }}</text><text class="muted">⌄</text></view>
        </picker>
      </view>

      <view class="field">
        <text class="label">任务说明</text>
        <textarea class="control" v-model="form.description" maxlength="500" placeholder="写下完成标准或复习重点" />
        <view class="muted counter">{{ form.description.length }} / 500</view>
      </view>

      <button class="btn" :disabled="saving" @tap="save">保存任务</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { SUBJECTS, PRIORITIES, dayKey } from '../../utils/model.js'
import { readState, saveTask, failure, toast } from '../../utils/store.js'

const subjects = SUBJECTS
const priorities = PRIORITIES
const id = ref('')            // 有 id 表示编辑，否则为新建
const missing = ref(false)    // 传入的 id 找不到对应任务
const saving = ref(false)     // 防止重复提交
const form = reactive({ title: '', subject: SUBJECTS[0], priority: '普通', due: dayKey(), description: '' })

// 接收路由参数 id，编辑时回填原任务数据
onLoad(o => {
  id.value = String(o.id || '')
  if (id.value) {
    const item = readState().tasks.find(t => t.id === id.value)
    if (item) Object.assign(form, item)
    else missing.value = true
  }
})

function save() {
  if (saving.value || missing.value) return
  try {
    saving.value = true
    saveTask(form, id.value)
    toast('任务已保存')
    uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/tasks/index' }) })
  } catch (e) {
    failure(e)
    saving.value = false
  }
}
</script>

<style scoped>
.counter { text-align: right; margin-top: 8rpx; }
</style>
