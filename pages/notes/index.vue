<template>
  <view class="screen">
    <!-- 标题与新建入口：按钮与标题信息底部对齐 -->
    <view class="page-head">
      <view class="grow">
        <view class="heading">复习笔记</view>
        <view class="sub">{{ state.notes.length }} 篇学习记录</view>
      </view>
      <button class="btn sm" @tap="add">＋ 新建</button>
    </view>

    <!-- 搜索与分类筛选 -->
    <input class="control search" v-model="query" placeholder="搜索笔记标题或内容" maxlength="60" />
    <view class="chips">
      <view v-for="s in filters" :key="s" class="chip" :class="{ active: subject === s }" @tap="subject = s">{{ s }}</view>
    </view>

    <!-- 笔记列表：有图片显示缩略图，无图片显示进入箭头 -->
    <view v-for="n in visible" :key="n.id" class="card" @tap="edit(n.id)">
      <view class="row">
        <view class="grow">
          <text class="pill">{{ n.subject }}</text>
          <view class="title note-title">{{ n.title }}</view>
          <view class="preview">{{ n.content || '图片笔记' }}</view>
          <view class="muted">{{ date(n.updated) }}</view>
        </view>
        <image v-if="n.image" class="thumb" :src="n.image" mode="aspectFill" @tap.stop="preview(n.image)" />
        <text v-else class="link">›</text>
      </view>
    </view>

    <EmptyState v-if="!visible.length" title="没有匹配笔记" message="记录复习要点，附上照片复习。" action="新建笔记" @action="add" />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { emptyState, dayKey, SUBJECTS } from '../../utils/model.js'
import { readState } from '../../utils/store.js'
import EmptyState from '../../components/EmptyState.vue'

const state = ref(emptyState())  // 本地数据副本
const subject = ref('全部')       // 分类筛选
const query = ref('')             // 搜索关键字
const filters = ['全部', ...SUBJECTS]

onShow(() => { state.value = readState() })

const visible = computed(() => state.value.notes
  .filter(n => (subject.value === '全部' || n.subject === subject.value) &&
    (n.title + ' ' + n.content).toLowerCase().includes(query.value.trim().toLowerCase()))
  .sort((a, b) => b.updated - a.updated))

const date = t => dayKey(t)
const add = () => uni.navigateTo({ url: '/pages/note-edit/index' })
const edit = id => uni.navigateTo({ url: '/pages/note-edit/index?id=' + encodeURIComponent(id) })
const preview = url => uni.previewImage({ urls: [url], current: url })
</script>

<style scoped>
.search { margin-bottom: 22rpx; background: #fff; }
.note-title { margin-top: 14rpx; }
.preview { color: #53675c; line-height: 1.6; margin: 12rpx 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: break-word; }
.thumb { width: 150rpx; height: 150rpx; border-radius: 18rpx; background: #edf3ed; flex-shrink: 0; }
</style>
