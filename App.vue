<script>
import { readState } from './utils/store.js'
export default {
  onLaunch() {
    // 启动时读取一次本地数据，顺带校验缓存结构，避免历史脏数据导致页面渲染异常
    readState()
  }
}
</script>
<style>
/* ================= 全局主题 ================= */
page { background: #f4f6f3; color: #172d31; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 28rpx; }
view, text, input, textarea, button { box-sizing: border-box; }
button { margin: 0; padding: 0; line-height: inherit; font-size: inherit; border-radius: 18rpx; background: transparent; }
button::after { border: none; }

/* ================= 页面骨架 ================= */
.screen { padding: 28rpx 30rpx 60rpx; max-width: 900px; margin: 0 auto; }
.card { background: #fff; border-radius: 26rpx; padding: 28rpx; margin-bottom: 22rpx; border: 1px solid #e7ece7; }
.hero { background: #173e39; color: #fff; padding: 34rpx; border-radius: 30rpx; margin-bottom: 24rpx; }

/* 页面标题区：标题信息在左，主操作按钮在右并与标题底部对齐，避免按钮悬空感 */
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 20rpx; margin-bottom: 24rpx; }
.page-head .heading { line-height: 1.35; }
.page-head .sub { margin-top: 8rpx; }
.page-head .btn { flex-shrink: 0; white-space: nowrap; margin-bottom: 4rpx; }

/* 无右侧按钮的页面标题 */
.page-title { font-size: 38rpx; font-weight: 800; line-height: 1.35; margin-bottom: 22rpx; }
.page-sub { margin: 10rpx 0 24rpx; }

/* ================= 文字层级 ================= */
.hero-title { font-size: 46rpx; font-weight: 800; line-height: 1.3; }
.heading { font-size: 38rpx; line-height: 1.3; font-weight: 800; }
.sub { color: #62756e; font-size: 25rpx; line-height: 1.6; }
.hero .sub { color: #c8dfd2; }
.section-title { font-size: 32rpx; font-weight: 800; margin: 30rpx 0 16rpx; }
.title { font-size: 31rpx; font-weight: 700; overflow-wrap: break-word; }
.muted { color: #63766e; font-size: 24rpx; }
.number { font-size: 50rpx; font-weight: 800; line-height: 1.2; font-variant-numeric: tabular-nums; }
.link { color: #28745a; font-weight: 700; font-size: 26rpx; }

/* ================= 布局工具 ================= */
.row { display: flex; align-items: center; justify-content: space-between; gap: 16rpx; }
.wrap { flex-wrap: wrap; }
.grow { flex: 1; min-width: 0; }
.actions { display: flex; gap: 16rpx; }
.actions .btn { flex: 1; }
.sep { border-bottom: 1px solid #edf0ed; padding: 20rpx 0; }
.sep:last-child { border-bottom: 0; }
.empty { padding: 60rpx 25rpx; text-align: center; color: #6c8073; }
.empty .title { color: #24453b; margin-bottom: 10rpx; }

/* ================= 按钮：统一高度、圆角与字号 ================= */
/* 主按钮：占满所在容器宽度，用于表单提交等主要操作 */
.btn { display: flex; align-items: center; justify-content: center; min-height: 88rpx; padding: 0 30rpx; background: #28745a; color: #fff; border-radius: 18rpx; font-size: 29rpx; font-weight: 700; text-align: center; }
/* 小按钮：用于页面标题右侧、卡片内联操作，高度更紧凑 */
.btn.sm { min-height: 68rpx; padding: 0 26rpx; font-size: 26rpx; border-radius: 100rpx; }
.btn.secondary { background: #e4f0e7; color: #225541; }
.btn.light { background: #fff; color: #1d5a46; }
.btn.danger { background: #fff0ec; color: #b13b30; }
.btn[disabled] { opacity: .55; }
.btn:active { opacity: .88; }
/* 深色 hero 内的浅色按钮与胶囊标签 */
.hero .btn { box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, .16); }
.hero .pill { background: rgba(255, 255, 255, .18); color: #eaf6ee; }

.pill { background: #e6f1e9; color: #28745a; border-radius: 100rpx; padding: 8rpx 17rpx; font-size: 22rpx; display: inline-block; white-space: nowrap; }
.pill.warn { color: #955b0a; background: #fff2d6; }
.pill.gray { color: #67736c; background: #eef0ed; }

/* ================= 表单 ================= */
.field { margin-bottom: 27rpx; }
.label { display: block; font-weight: 700; font-size: 27rpx; margin-bottom: 12rpx; }
.control { background: #f4f7f4; border: 1px solid #dfe8de; border-radius: 16rpx; padding: 22rpx; width: 100%; min-height: 88rpx; color: #172d31; }
input.control { height: 88rpx; }
textarea.control { min-height: 228rpx; height: 228rpx; line-height: 1.6; }

/* ================= 筛选与进度 ================= */
.chips { display: flex; flex-wrap: wrap; gap: 12rpx; margin-bottom: 22rpx; }
.chip { padding: 15rpx 24rpx; background: #fff; border: 1px solid #e1e8df; border-radius: 100rpx; font-size: 25rpx; color: #60736a; }
.chip.active { background: #173e39; color: #fff; border-color: #173e39; }
.track { height: 15rpx; border-radius: 100rpx; background: #e8eee8; overflow: hidden; }
.fill { height: 100%; border-radius: 100rpx; background: #73af86; }
</style>
