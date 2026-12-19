<template>
  <view class="screen">
    <view class="heading page-title">个人与数据设置</view>

    <!-- 个人偏好 -->
    <view class="card">
      <view class="field">
        <text class="label">昵称</text>
        <input class="control" v-model="profile.name" maxlength="16" placeholder="你的昵称" />
      </view>
      <view class="field">
        <text class="label">每日学习目标（分钟）</text>
        <input class="control" type="number" v-model="profile.goal" maxlength="3" placeholder="15–720" />
      </view>
      <view class="row field">
        <view class="grow">
          <view class="label">完成反馈</view>
          <view class="sub">真机完成任务或记录学习时短振动</view>
        </view>
        <switch :checked="profile.vibration" color="#28745a" @change="profile.vibration = $event.detail.value" />
      </view>
      <button class="btn" @tap="save">保存设置</button>
    </view>

    <!-- 本地数据统计与管理 -->
    <view class="section-title">本地数据管理</view>
    <view class="card">
      <view class="row"><text class="muted">任务</text><text>{{ state.tasks.length }} 项</text></view>
      <view class="row sep"><text class="muted">学习记录</text><text>{{ state.sessions.length }} 条</text></view>
      <view class="row sep"><text class="muted">笔记</text><text>{{ state.notes.length }} 篇</text></view>
      <view class="sub storage-tip">数据仅保存在当前设备或当前浏览器，不会自动跨平台同步。</view>
      <button class="btn secondary" @tap="demo">载入示例数据</button>
      <button class="btn danger btn-gap" @tap="clear">清空应用数据</button>
    </view>

    <view class="sub footer">拾课 · 版本 1.0.0</view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { emptyState } from '../../utils/model.js'
import { readState, saveProfile, loadSample, clearState, confirmAction, failure, toast } from '../../utils/store.js'
import { removePhoto } from '../../utils/media.js'

const state = ref(emptyState())
const profile = reactive({ ...state.value.profile })

// 每次显示时同步本地数据，保证数据条数与实际一致
function refresh() {
  state.value = readState()
  Object.assign(profile, state.value.profile)
}
onShow(refresh)

function save() {
  try { state.value = saveProfile(profile); toast('设置已保存') }
  catch (e) { failure(e) }
}

// 替换数据前先记录旧图片路径，替换后清理，避免占用设备空间
function replaceData(fn) {
  const old = readState().notes.map(n => n.image)
  fn()
  old.forEach(removePhoto)
  refresh()
}

function demo() {
  confirmAction('载入示例数据', '将替换当前任务、学习记录、笔记和设置。示例仅供演示。', () => {
    replaceData(loadSample)
    toast('示例已载入')
  })
}

function clear() {
  confirmAction('清空应用数据', '这将永久删除本应用的任务、记录和笔记，并恢复默认设置。', () => {
    replaceData(clearState)
    toast('已清空')
  })
}
</script>

<style scoped>
.storage-tip { margin: 20rpx 0; }
.btn-gap { margin-top: 16rpx; }
.footer { text-align: center; margin-top: 32rpx; }
</style>
