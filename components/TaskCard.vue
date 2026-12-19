<template>
  <view class="card task" @tap="$emit('open', task.id)">
    <view class="row">
      <!-- 左侧状态圈：点击直接切换完成状态 -->
      <view class="check" :class="{ done: task.done }" @tap.stop="$emit('toggle', task.id)">
        <text v-if="task.done">✓</text>
      </view>
      <view class="grow">
        <view class="title" :class="{ strike: task.done }">{{ task.title }}</view>
        <view class="muted meta">{{ task.subject }} · 截止 {{ task.due }}</view>
      </view>
      <text class="pill" :class="task.done ? 'gray' : task.due < today ? 'warn' : ''">
        {{ task.done ? '已完成' : task.due < today ? '已逾期' : task.priority }}
      </text>
    </view>
  </view>
</template>

<script setup>
import { dayKey } from '../utils/model.js'
defineProps({ task: { type: Object, required: true } })
defineEmits(['open', 'toggle'])
const today = dayKey()
</script>

<style scoped>
.task { padding: 24rpx; }
/* 状态圈与右侧标签保持垂直居中，文字区自适应剩余宽度 */
.check {
  color: #28745a; border: 2px solid #9bbbab; width: 56rpx; height: 56rpx; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 34rpx;
}
.check.done { background: #28745a; color: #fff; border-color: #28745a; }
.strike { text-decoration: line-through; color: #78847b; }
.meta { margin-top: 10rpx; }
</style>
