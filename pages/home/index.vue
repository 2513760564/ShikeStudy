<template>
  <view class="screen">
    <!-- 顶部问候与设置入口 -->
    <view class="page-head">
      <view class="grow">
        <view class="muted">{{ today }}</view>
        <view class="heading">你好，{{ state.profile.name }}</view>
      </view>
      <button class="btn secondary sm" @tap="go('/pages/settings/index')">设置</button>
    </view>

    <!-- 今日学习进度 -->
    <view class="hero">
      <view class="sub">今日学习进度</view>
      <view class="row hero-main">
        <view><text class="hero-title">{{ stats.todayMinutes }}</text><text class="sub"> / {{ state.profile.goal }} 分钟</text></view>
        <text class="pill">{{ stats.goalPercent }}%</text>
      </view>
      <view class="track"><view class="fill" :style="{ width: stats.goalPercent + '%' }"></view></view>
      <view class="row hero-foot">
        <text class="sub">{{ stats.goalPercent >= 100 ? '今日目标已达成' : '记录每一次专注' }}</text>
        <button class="btn light sm" @tap="go('/pages/session-edit/index')">＋ 学习记录</button>
      </view>
    </view>

    <!-- 两个统计入口 -->
    <view class="row quick-row">
      <view class="card grow" @tap="tab('/pages/tasks/index')">
        <view class="muted">待完成任务</view>
        <view class="number">{{ stats.pending }}</view>
        <view class="sub">查看计划 ›</view>
      </view>
      <view class="card grow" @tap="tab('/pages/stats/index')">
        <view class="muted">近7天学习</view>
        <view class="number">{{ stats.weekMinutes }}<text class="muted"> 分</text></view>
        <view class="sub">查看看板 ›</view>
      </view>
    </view>

    <!-- 近期任务 -->
    <view class="row section-title">
      <text>近期任务</text>
      <text class="link" @tap="go('/pages/task-edit/index')">＋ 新建</text>
    </view>
    <TaskCard v-for="item in recent" :key="item.id" :task="item" @open="open" @toggle="toggle" />
    <EmptyState v-if="!recent.length" title="没有待完成任务" message="为下一次学习安排一个目标。" action="创建任务" @action="go('/pages/task-edit/index')" />

    <!-- 快速记录 -->
    <view class="row section-title"><text>快速记录</text></view>
    <view class="card row" @tap="go('/pages/note-edit/index')">
      <view><view class="title">复习笔记</view><view class="sub">整理要点，拍照留存学习资料</view></view>
      <text class="link">新建 ›</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { dayKey, calculateStats, filterTasks, emptyState } from '../../utils/model.js'
import { readState, toggleTask, failure, vibrate } from '../../utils/store.js'
import TaskCard from '../../components/TaskCard.vue'
import EmptyState from '../../components/EmptyState.vue'

const state = ref(emptyState())  // 本地数据副本
const today = ref(dayKey())       // 当天日期

onShow(() => { state.value = readState(); today.value = dayKey() })

const stats = computed(() => calculateStats(state.value, today.value))
const recent = computed(() => filterTasks(state.value.tasks, '待完成', '', today.value).slice(0, 3))

const go = url => uni.navigateTo({ url })
const tab = url => uni.switchTab({ url })
const open = id => go('/pages/task-detail/index?id=' + encodeURIComponent(id))

function toggle(id) {
  try { state.value = toggleTask(id); vibrate() } catch (e) { failure(e) }
}
</script>

<style scoped>
.hero-main { margin: 14rpx 0 20rpx; }
.hero-foot { margin-top: 26rpx; }
/* 两个统计卡片等高并列 */
.quick-row { align-items: stretch; }
</style>
