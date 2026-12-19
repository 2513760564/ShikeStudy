<template>
  <view class="screen">
    <view class="page-title">学习打卡</view>

    <!-- 今日累计与快捷录入 -->
    <view class="hero">
      <view class="sub">今日累计</view>
      <view class="row hero-main">
        <view><text class="hero-title">{{ stats.todayMinutes }}</text><text class="sub"> 分钟</text></view>
        <text class="pill">目标 {{ state.profile.goal }} 分</text>
      </view>
      <view class="track"><view class="fill" :style="{ width: stats.goalPercent + '%' }"></view></view>
      <button class="btn light" style="margin-top: 26rpx" @tap="add">＋ 新增学习记录</button>
    </view>

    <!-- 连续天数与活跃天数 -->
    <view class="row quick-row">
      <view class="card grow"><view class="muted">连续学习</view><view class="number">{{ stats.streak }}<text class="muted"> 天</text></view></view>
      <view class="card grow"><view class="muted">近7天活跃</view><view class="number">{{ stats.activeDays }}<text class="muted"> / 7天</text></view></view>
    </view>

    <!-- 历史记录 -->
    <view class="section-title">历史记录</view>
    <view class="chips">
      <view v-for="s in filters" :key="s" class="chip" :class="{ active: filter === s }" @tap="filter = s">{{ s }}</view>
    </view>
    <view v-for="s in visible" :key="s.id" class="card">
      <view class="row">
        <view class="grow">
          <view class="title">{{ s.subject }} <text class="pill">{{ s.minutes }} 分钟</text></view>
          <view class="sub">{{ s.date }}</view>
        </view>
        <text class="link" @tap="remove(s.id)">删除</text>
      </view>
      <view v-if="s.memo" class="memo">{{ s.memo }}</view>
      <view v-if="s.taskId && taskName(s.taskId)" class="muted task-link">关联任务：{{ taskName(s.taskId) }}</view>
    </view>

    <EmptyState v-if="!visible.length" title="暂无学习记录" message="记录实际学习时间，形成自己的学习轨迹。" action="添加记录" @action="add" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { emptyState, calculateStats, dayKey, shiftDay } from '../../utils/model.js'
import { readState, deleteSession, confirmAction, toast } from '../../utils/store.js'
import EmptyState from '../../components/EmptyState.vue'

const state = ref(emptyState())
const today = ref(dayKey())
const filters = ['全部', '今日', '近7天']
const filter = ref('全部')

onShow(() => { state.value = readState(); today.value = dayKey() })

const stats = computed(() => calculateStats(state.value, today.value))
const visible = computed(() => state.value.sessions
  .filter(s => filter.value === '全部' ||
    (filter.value === '今日' && s.date === today.value) ||
    (filter.value === '近7天' && s.date >= shiftDay(today.value, -6) && s.date <= today.value))
  .sort((a, b) => b.date.localeCompare(a.date)))

const taskName = id => state.value.tasks.find(t => t.id === id)?.title
const add = () => uni.navigateTo({ url: '/pages/session-edit/index' })

function remove(id) {
  confirmAction('删除学习记录', '统计看板将同步更新。', () => { state.value = deleteSession(id); toast('已删除') })
}
</script>

<style scoped>
.hero-main { margin: 12rpx 0; }
.quick-row { align-items: stretch; }
.memo { margin-top: 15rpx; white-space: pre-wrap; color: #53675c; overflow-wrap: break-word; }
.task-link { margin-top: 12rpx; }
</style>
