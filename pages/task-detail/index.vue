<template>
  <view class="screen">
    <template v-if="task">
      <!-- 任务概要 -->
      <view class="hero">
        <text class="pill">{{ task.done ? '已完成' : '待完成' }}</text>
        <view class="hero-title detail-title">{{ task.title }}</view>
        <view class="sub">{{ task.subject }} · {{ task.priority }} · 截止 {{ task.due }}</view>
      </view>

      <view class="card">
        <view class="title">任务说明</view>
        <view class="description">{{ task.description || '暂无补充说明' }}</view>
      </view>

      <view class="card">
        <view class="muted">关联学习时长</view>
        <view class="number">{{ minutes }}<text class="muted"> 分钟</text></view>
        <view class="sub">从本任务进入打卡可自动关联记录。</view>
        <button class="btn secondary" style="margin-top: 22rpx" @tap="record">记录本任务学习</button>
      </view>

      <view class="actions">
        <button class="btn" @tap="toggle">{{ task.done ? '恢复待完成' : '标记完成' }}</button>
        <button class="btn secondary" @tap="edit">编辑任务</button>
      </view>
      <button class="btn danger" style="margin-top: 16rpx" @tap="remove">删除任务</button>
    </template>

    <EmptyState v-else title="任务不存在" message="该任务可能已删除，或传入的 ID 无效。" action="返回计划" @action="back" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { emptyState } from '../../utils/model.js'
import { readState, toggleTask, deleteTask, confirmAction, failure, vibrate, toast } from '../../utils/store.js'
import EmptyState from '../../components/EmptyState.vue'

const id = ref('')               // 路由参数：任务 id
const state = ref(emptyState())

onLoad(o => { id.value = String(o.id || '') })
onShow(() => { state.value = readState() })

const task = computed(() => state.value.tasks.find(t => t.id === id.value))
const minutes = computed(() => state.value.sessions.filter(s => s.taskId === id.value).reduce((sum, s) => sum + s.minutes, 0))

const back = () => uni.switchTab({ url: '/pages/tasks/index' })
const edit = () => uni.navigateTo({ url: '/pages/task-edit/index?id=' + encodeURIComponent(id.value) })
const record = () => uni.navigateTo({ url: '/pages/session-edit/index?taskId=' + encodeURIComponent(id.value) })

function toggle() {
  try {
    state.value = toggleTask(id.value)
    vibrate()
    toast(task.value.done ? '已完成' : '已恢复')
  } catch (e) { failure(e) }
}

function remove() {
  confirmAction('删除任务', '学习时长记录会保留，但解除关联。', () => {
    deleteTask(id.value)
    toast('已删除')
    back()
  })
}
</script>

<style scoped>
.detail-title { margin: 22rpx 0; }
.description { white-space: pre-wrap; line-height: 1.7; color: #53675c; margin-top: 18rpx; overflow-wrap: break-word; }
</style>
