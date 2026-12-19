<template>
  <view class="screen">
    <view class="heading page-title">记录本次学习</view>

    <view class="card">
      <view v-if="task" class="pill" style="margin-bottom: 24rpx">关联：{{ task.title }}</view>

      <view class="field">
        <text class="label">学习分类</text>
        <picker :range="subjects" :value="subjects.indexOf(form.subject)" @change="form.subject = subjects[Number($event.detail.value)]">
          <view class="control row"><text>{{ form.subject }}</text><text class="muted">⌄</text></view>
        </picker>
      </view>

      <view class="field">
        <text class="label">学习日期</text>
        <picker mode="date" :value="form.date" :end="today" @change="form.date = $event.detail.value">
          <view class="control row"><text>{{ form.date }}</text><text class="muted">⌄</text></view>
        </picker>
      </view>

      <view class="field">
        <text class="label">实际学习时长（分钟）*</text>
        <input class="control" type="number" v-model="form.minutes" placeholder="1–720" maxlength="3" />
        <!-- 常用时长快捷选择 -->
        <view class="chips quick-chips">
          <view v-for="n in quickMinutes" :key="n" class="chip" :class="{ active: Number(form.minutes) === n }" @tap="form.minutes = String(n)">{{ n }} 分钟</view>
        </view>
      </view>

      <view class="field">
        <text class="label">本次学习内容</text>
        <textarea class="control" maxlength="150" v-model="form.memo" placeholder="记录完成的章节、练习或发现的问题" />
      </view>

      <button class="btn" :disabled="saving" @tap="save">保存学习记录</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { SUBJECTS, dayKey } from '../../utils/model.js'
import { readState, saveSession, failure, toast, vibrate } from '../../utils/store.js'

const subjects = SUBJECTS
const today = dayKey()
const quickMinutes = [15, 25, 45, 60, 90]
const task = ref(null)        // 从任务详情进入时自动关联的任务
const saving = ref(false)     // 防止重复提交
const form = reactive({ subject: SUBJECTS[0], date: today, minutes: '', memo: '', taskId: '' })

// 接收路由参数 taskId：带出分类并自动关联任务
onLoad(o => {
  if (o.taskId) {
    task.value = readState().tasks.find(t => t.id === String(o.taskId)) || null
    if (task.value) {
      form.taskId = task.value.id
      form.subject = task.value.subject
    }
  }
})

function save() {
  if (saving.value) return
  try {
    saving.value = true
    saveSession(form)
    vibrate()
    toast('学习记录已保存')
    uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/checkin/index' }) })
  } catch (e) {
    failure(e)
    saving.value = false
  }
}
</script>

<style scoped>
.quick-chips { margin-top: 15rpx; margin-bottom: 0; }
</style>
