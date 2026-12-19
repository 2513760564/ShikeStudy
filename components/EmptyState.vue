<template>
  <view class="card empty">
    <view class="title">{{ title }}</view>
    <view class="sub">{{ message }}</view>
    <button v-if="action" class="btn secondary empty-action" @tap="$emit('action')">{{ action }}</button>
  </view>
</template>

<script setup>
defineProps({ title: String, message: String, action: String })
defineEmits(['action'])
</script>

<style scoped>
/* 空状态按钮居中且不撑满整行 */
.empty-action { margin: 26rpx auto 0; max-width: 420rpx; }
</style>
