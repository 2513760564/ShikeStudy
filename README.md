# 拾课 · 学习计划与复习管理助手
UniApp / Vue 3 原创学习参考工程（HBuilderX 工程结构）。这是独立于 uni-lab1 / 实验七的示例工程。请先理解、结合自身学习场景完成独立修改，再向教师确认允许的辅助方式；课程要求个人独立完成，不应把参考工程直接冒充个人独立成果。项目开发报告和真实演示视频均尚未完成。

## 1. 选题与需求
题目：基于 UniApp 跨平台框架的“拾课”学习计划与复习管理助手设计与实现。
目标用户：需要将课程任务、学习时间、复习资料统一管理的学生。
业务流程：新建计划 → 执行任务 → 记录学习（可关联任务）→ 整理图文笔记 → 查看统计 → 调整每日学习目标。
五个模块：学习计划（增删改查、筛选、切换状态）、学习打卡（日期/学科/时长/关联任务、删除与筛选）、复习笔记（增删改查、搜索分类、拍照/相册）、统计看板（近7天每日时长、分类占比、任务完成率、连续学习、本周目标对比）、个人与数据管理（昵称、目标、振动、示例数据、清空）。
一共10个页面（主页 + 9个子页面）。使用本地存储，支持离线访问已保存数据，无服务器、无注册、无真实账号数据上传。各平台独立缓存，不提供云同步。示例数据需要在设置中主动载入，且明确是示例；载入会替换现有数据。


## 2. 文件结构与关键技术
- App.vue：全局主题、启动入口；main.js：Vue3 createSSRApp
- pages.json：10页路由与5项原生TabBar；manifest.json：运行平台与权限
- pages/home/index.vue：主页与今日目标
- pages/tasks/index.vue：任务列表、搜索和筛选
- pages/task-detail/index.vue：接收 id、显示详情、状态/删除/记录学习
- pages/task-edit/index.vue：新建与修改
- pages/checkin/index.vue：学习记录列表与筛选
- pages/session-edit/index.vue：接收 taskId、录入并绑定学习时长
- pages/notes/index.vue：笔记搜索、分类、图片预览
- pages/note-edit/index.vue：笔记增改删及图片持久化
- pages/stats/index.vue：实时汇总与纯CSS图表，含“本周目标对比”独立设计功能
- pages/settings/index.vue：偏好、示例数据、清空
- components/：共享 TaskCard 与 EmptyState
- utils/model.js：日期、安全校验、检索、统计、示例数据
- utils/store.js：uni.getStorageSync / uni.setStorageSync 及业务CRUD
- utils/media.js：条件编译选择媒体、持久化图片及删除附件
- static/tabs/：原创 PNG 导航图标；tests/：Node 自动测试
- 数据键：shike-study-v1；tasks、sessions、notes、profile
- H5 选图使用 data URL 持久化，单图需小于700KB；App/微信采用本地保存路径。清除浏览器或应用缓存会删除数据。
- 数据传递：navigateTo 将任务 id 或 taskId 放在路由参数中，目标页 onLoad 接收，onShow 重新读取本地数据；列表组件 props 和 emit 实现交互。
- 原生能力：App 的 uni.chooseImage（相册/拍照）、uni.saveFile 和 uni.vibrateShort；微信使用 uni.chooseMedia 与文件系统保存；H5 不保证设备振动，不能据此判定手机原生能力。

官方文档：
- HBuilderX 快速开始：https://uniapp.dcloud.net.cn/quickstart-hx.html
- Vue3迁移与入口：https://uniapp.dcloud.net.cn/tutorial/migration-to-vue3.html
- 页面路由：https://uniapp.dcloud.net.cn/collocation/pages.html
- 本地存储：https://uniapp.dcloud.net.cn/api/storage/storage.html
- 图片：https://uniapp.dcloud.net.cn/api/media/image.html
- 文件：https://uniapp.dcloud.net.cn/api/file/file.html

