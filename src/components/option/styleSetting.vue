<template>
  <div>
    <div style="width: fit-content; margin: 25px auto">
      <h3>样式设置</h3>
    </div>
    <div style="text-align: center">
      <span>列数：</span>
      <el-input-number v-model="rowNum" @change="rowNumChange" :min="1" :max="5" label="描述文字"></el-input-number>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, defineEmits } from 'vue'

const emit = defineEmits(['refleshShow'])

const rowNum = ref(2)

/**
 * 初始化组件时，从chrome.storage.local中获取rowNum的值
 * @returns {void}
 */
onMounted(() => {
  window.chrome.storage.local.get(['rowNum'], (result) => {
    if (result.rowNum != null) {
      rowNum.value = JSON.parse(result.rowNum)
    }
  })
})

// 方法

/**
 * 处理行数变化事件
 * @returns {void}
 */
const rowNumChange = () => {
  window.chrome.storage.local.set({ rowNum: JSON.stringify(rowNum.value) }, () => {
    // console.log("rowNum 保存成功！");
  })
  emit('refleshShow')
}
</script>


<style></style>
