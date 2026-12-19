<template>
  <view class="screen">
    <!-- 标题与新建入口：按钮与标题信息底部对齐，避免大按钮悬浮 -->
    <view class="page-head">
      <view class="grow">
        <view class="heading">我的学习计划</view>
        <view class="sub">{{ doneCount }} / {{ state.tasks.length }} 项完成</view>
      </view>
      <button class="btn sm" @tap="add">＋ 新建</button>
    </view>

    <!-- 搜索与状态筛选 -->
    <input class="control search" v-model="query" placeholder="搜索任务名称、分类或说明" maxlength="60" />
    <view class="chips">
      <view v-for="s in statuses" :key="s" class="chip" :class="{ active: status === s }" @tap="status = s">{{ s }}</view>
    </view>

    <!-- 任务列表 -->
    <TaskCard v-for="t in visible" :key="t.id" :task="t" @open="open" @toggle="toggle" />
    <EmptyState v-if="!visible.length" title="没有匹配任务" message="调整筛选条件，或新建一项学习任务。" action="新建任务" @action="add" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { emptyState, filterTasks, dayKey } from '../../utils/model.js'
import { readState, toggleTask, failure, vibrate } from '../../utils/store.js'
import TaskCard from '../../components/TaskCard.vue'
import EmptyState from '../../components/EmptyState.vue'

const state = ref(emptyState())   // 页面展示用的本地数据副本
const today = ref(dayKey())       // 当天日期，用于逾期判断
const query = ref('')             // 搜索关键字
const status = ref('全部')        // 状态筛选
const statuses = ['全部', '待完成', '已完成', '已逾期']

// 每次回到页面重新读取本地数据，保证在其他页面修改后列表同步
onShow(() => { state.value = readState(); today.value = dayKey() })

const doneCount = computed(() => state.value.tasks.filter(t => t.done).length)
const visible = computed(() => filterTasks(state.value.tasks, status.value, query.value, today.value))

const add = () => uni.navigateTo({ url: '/pages/task-edit/index' })
const open = id => uni.navigateTo({ url: '/pages/task-detail/index?id=' + encodeURIComponent(id) })

function toggle(id) {
  try { state.value = toggleTask(id); vibrate() } catch (e) { failure(e) }
}
</script>

<style scoped>
/* 搜索框独立白底，与筛选胶囊、任务卡片形成清晰层次 */
.search { margin-bottom: 22rpx; background: #fff; }
</style>
