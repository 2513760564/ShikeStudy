<template>
  <view class="screen">
    <view class="heading">学习看板</view>
    <view class="sub page-sub">{{ start }} 至 {{ today }} · 最近7天</view>

    <!-- 近7天累计 -->
    <view class="hero">
      <view class="sub">学习累计时长</view>
      <view class="hero-title week-total">{{ stats.weekMinutes }} <text class="sub">分钟</text></view>
      <view class="row hero-stats">
        <view class="hero-stat"><view class="sub">活跃天数</view><view class="number">{{ stats.activeDays }}<text class="sub"> / 7</text></view></view>
        <view class="hero-stat"><view class="sub">连续学习</view><view class="number">{{ stats.streak }}<text class="sub"> 天</text></view></view>
      </view>
    </view>

    <!-- 本周目标对比（独立设计功能） -->
    <view class="card">
      <view class="row"><view class="title">本周目标对比</view><text class="muted">每日 {{ state.profile.goal }} 分钟</text></view>
      <view class="goal-line">
        <text class="number">{{ goal.minutes }}</text><text class="muted">/ {{ goal.target }} 分钟</text>
      </view>
      <view class="track"><view class="fill" :style="{ width: goal.percent + '%' }"></view></view>
      <view class="row goal-foot">
        <text class="sub">本周完成 {{ goal.percent }}%</text>
        <text class="sub">{{ goal.remaining ? '还差 ' + goal.remaining + ' 分钟' : '目标已达成' }}</text>
      </view>
    </view>

    <!-- 每日学习时长柱状图 -->
    <view class="card">
      <view class="row"><view class="title">每日学习时长</view><text class="muted">单位：分钟</text></view>
      <view class="chart">
        <view v-for="d in stats.daily" :key="d.date" class="bar-col">
          <view class="bar-area">
            <view class="bar" :class="{ current: d.date === today }" :style="{ height: barHeight(d.minutes) + '%' }"></view>
            <text class="bar-number">{{ d.minutes }}</text>
          </view>
          <text class="day">{{ d.date.slice(5) }}</text>
        </view>
      </view>
      <view v-if="!stats.weekMinutes" class="sub" style="text-align: center">暂无数据，添加学习记录后自动更新。</view>
    </view>

    <!-- 任务完成率 -->
    <view class="card">
      <view class="row"><view class="title">任务完成率</view><text class="number">{{ stats.completion }}<text class="muted">%</text></text></view>
      <view class="track" style="margin: 18rpx 0"><view class="fill" :style="{ width: stats.completion + '%' }"></view></view>
      <view class="row"><text class="sub">已完成 {{ stats.completed }} 项</text><text class="sub">共 {{ stats.total }} 项</text></view>
    </view>

    <!-- 分类分布 -->
    <view class="card">
      <view class="title">分类学习分布</view>
      <view v-for="c in stats.categories" :key="c.name" class="sep">
        <view class="row"><text>{{ c.name }}</text><text class="muted">{{ c.minutes }} 分钟 · {{ share(c.minutes) }}%</text></view>
        <view class="track" style="margin-top: 14rpx"><view class="fill" :style="{ width: share(c.minutes) + '%' }"></view></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { emptyState, calculateStats, dayKey, shiftDay, weekGoal } from '../../utils/model.js'
import { readState } from '../../utils/store.js'

const state = ref(emptyState())
const today = ref(dayKey())

onShow(() => { state.value = readState(); today.value = dayKey() })

const stats = computed(() => calculateStats(state.value, today.value))
const goal = computed(() => weekGoal(state.value, today.value))
const start = computed(() => shiftDay(today.value, -6))

// 柱状图按本周最大值缩放，最少保留 3% 高度以便观察到非零数据
const max = computed(() => Math.max(1, ...stats.value.daily.map(d => d.minutes)))
const barHeight = m => m ? Math.max(3, Math.round(m / max.value * 100)) : 0
const share = m => stats.value.weekMinutes ? Math.round(m / stats.value.weekMinutes * 100) : 0
</script>

<style scoped>
.week-total { font-size: 64rpx; margin-top: 8rpx; }
.hero-stats { margin-top: 26rpx; }
.hero-stat { flex: 1; }
.goal-line { display: flex; align-items: baseline; gap: 12rpx; margin: 16rpx 0 12rpx; }
.goal-foot { margin-top: 14rpx; }

.chart { display: flex; margin-top: 28rpx; height: 270rpx; align-items: stretch; }
.bar-col { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; }
.bar-area { height: 220rpx; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; position: relative; padding-top: 32rpx; padding-bottom: 30rpx; }
.bar { width: 48%; max-width: 58rpx; background: #9cc9aa; border-radius: 10rpx 10rpx 0 0; flex-shrink: 0; min-height: 0; }
.bar.current { background: #28745a; }
.bar-number { font-size: 22rpx; color: #425c4c; position: absolute; bottom: 3rpx; }
.day { font-size: 21rpx; color: #77867b; }
</style>
