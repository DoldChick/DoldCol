<template>
  <div>
    <div style="width: fit-content; margin: 25px auto">
      <h3>收藏列表</h3>
    </div>
    <el-tabs v-model="activeName" @tab-click="tabsClick" :stretch="true">
      <el-tab-pane label="网站管理" name="first">
        <ul id="urllist" ref="listRef" num="0" class="drag-list">
          <li v-for="item in collectList" v-bind:key="item.id" class="drag-li">
            <span class="drag-area"></span>
            <ul class="mainUl">
              <li class="idLi">{{ item.id }}</li>
              <li class="ironLi">
                <img v-lazy="favIconUrlCom(item.favIconUrl)" :key="favIconUrlCom(item.favIconUrl)" class="urlIcon" />
              </li>
              <li class="mainLi">
                <ul class="mainLiUl">
                  <li style="width: 100%">
                    <ul class="mainLiUPUl">
                      <li class="mainLiUPUlLi">
                        <el-input v-model="item.name" placeholder="请输入网站名称" @blur="updatedCollectList()"></el-input>
                      </li>
                    </ul>
                  </li>
                  <li class="mainLiDownLi">
                    <el-input type="textarea" autosize resize="none" placeholder="请输入内容" v-model="item.url"
                      @blur="updatedCollectList()">
                    </el-input>
                  </li>
                </ul>
              </li>
              <li class="delLi">
                <el-button type="warning" plain class="delBnt" @click="delClick(item.id)">删除</el-button>
              </li>
            </ul>
          </li>
        </ul>
        <div style="height: 30px"></div>
      </el-tab-pane>

      <el-tab-pane label="排序" name="second">
        <div id="sortContainer" ref="gridRef" v-bind:style="{ width: widthNum + 'px' }">
          <div v-for="{ id, name, url, favIconUrl } in collectList" class="draggable-element" :key="id">
            <div class="adiv" v-bind="{ url }">
              <div class="icondiv">
                <img :src="favIconUrlCom(favIconUrl)" class="icon" />
              </div>
              <div class="title">
                {{ name }}
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import Sortable from "sortablejs";

import { ref, defineEmits, onMounted, onUnmounted } from "vue";

const emit = defineEmits(['refleshShow'])

/**
 * 收藏列表
 */
const collectList = ref(null);
/**
 * 当前激活的标签页名称
 */
const activeName = ref("first");
/**
 * 列数
 */
const rowNum = ref(2);
/**
 * 宽度
 */
const widthNum = ref(0);

// 方法

/**
 * 初始化collectList
 */
const getCol = () => {
  window.chrome.storage.local.get(["collects"], (result) => {
    if (result["collects"] != null) {
      collectList.value = JSON.parse(result["collects"]);
    }
  });
};
/**
 * 标签页点击事件
 * @param {Object} tab - 被点击的标签页
 * @param {Object} e - 事件对象
 */
const tabsClick = (tab, e) => {
  getCol();
  console.log(tab, e);
};
/**
 * 假如网站图标链接为空，则返回预设图标
 * @param {string} favIconUrl - 网站图标链接
 * @returns {string} - 返回图标链接
 */
const favIconUrlCom = (favIconUrl) => {
  // console.log("favIconUrl:" + JSON.stringify(favIconUrl));
  if (favIconUrl != "undefined" && favIconUrl != "" && favIconUrl != null && favIconUrl != "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7") {
    return favIconUrl;
  } else {
    var iconurl = window.chrome.runtime.getURL(
      "../../assets/icons/svg/webIconDefault.svg"
    );
    return iconurl;
  }
};
/**
 * 删除按钮点击事件
 * @param {number} id - 要删除的收藏项的id
 */
const delClick = (id) => {
  /**
   * 即将删除的收藏项
   */
  var deleteItem = collectList.value.find((item) => item.id === id);
  // 更新删除时间
  deleteItem.dealTime = new Date().getTime();
  addDeleteItemToLastDeleteList(deleteItem);
  // 删除指定id的收藏项
  collectList.value = collectList.value.filter((item) => item.id !== id);
  // 重新为剩余的收藏项分配id
  collectList.value.forEach((item, index, arr) => {
    arr[index].id = index;
  });
  //存储
  updatedCollectList();
};
/**
 * 将删除的收藏项添加到最近删除列表中
 * @param {Object} deleteItem - 要添加的收藏项对象
 */
const addDeleteItemToLastDeleteList = (deleteItem) => {
  window.chrome.storage.local.get(["lastDeleteList"], (result) => {
    /**
     * 最近删除列表
     */
    var lastDeleteList = null;
    if (result["lastDeleteList"] != null) {
      lastDeleteList = JSON.parse(result["lastDeleteList"]);
    } else {
      lastDeleteList = [];
    }
    var maxId = 0;
    if (lastDeleteList.length > 0) {
      maxId = Math.max(...lastDeleteList.map((item) => item.id));
    }
    deleteItem.id = maxId + 1;
    lastDeleteList = [deleteItem].concat(lastDeleteList);
    // 将最近删除列表存储到浏览器缓存中
    window.chrome.storage.local.set(
      { lastDeleteList: JSON.stringify(lastDeleteList) },
      () => {
        console.log("lastDeleteList 保存成功！");
      }
    );
  });
};
/**
 * 把collectList存储到Chrome.storage中
 */
const updatedCollectList = () => {
  window.chrome.storage.local.set(
    { collects: JSON.stringify(collectList.value) },
    () => {
      // console.log("collectList:" + JSON.stringify(collectList.value));
      console.log("collectList 保存成功！");
    }
  );
  // 刷新页面
  emit("refleshShow");
};


/**
 * 获取列表的引用
 */
const listRef = ref(null)
const gridRef = ref(null)
/**
 * 初始化拖拽实例
 */
let sortInstance = null
let gridSortInstance = null
/**
 * 初始化拖拽实例
 */
let resizeObs = null
/**
 * 拿到宽度后自动关闭监听，只执行一次
 * @param {HTMLElement} el - 要获取宽度的元素
 */
const onceGetWidth = (el) => {
  const w = el.offsetWidth
  console.log('当前宽度：', w)
  if (w > 0) {
    widthNum.value = w * rowNum.value
    console.log('最终widthNum：', widthNum.value)
    // 拿到有效宽度，停止监听
    resizeObs?.disconnect()
  }
}

onMounted(() => {
  getCol();

  // 初始化ResizeObserver
  resizeObs = new ResizeObserver(entries => {
    for (const entry of entries) {
      onceGetWidth(entry.target)
    }
  })

  // 先尝试找 .draggable-element
  const tryObserve = () => {
    const target = document.querySelector('.draggable-element')
    if (target) {
      resizeObs.observe(target)
    } else {
      // 还没渲染出来，延迟重试一次
      setTimeout(tryObserve, 100)
    }
  }
  tryObserve()

  //初始化widthNum
  window.chrome.storage.local.get(["rowNum"], (result) => {
    if (result.rowNum != null) {
      rowNum.value = JSON.parse(result.rowNum);
    } else {
      window.chrome.storage.local.set({ rowNum: JSON.stringify(rowNum.value) });
    }
  });

  // 拖拽初始化
  if (!listRef.value) return
  sortInstance = new Sortable(listRef.value, {
    animation: 180,
    draggable: '.drag-li', // 可拖拽元素
    handle: '.drag-area', // 拖拽把手：只有点这个区域才能拖动（和你页面里drag-area对应）
    // 禁止在输入框、按钮上触发拖拽（非常重要，不然输入的时候会拖列表）
    // filter: 'input, textarea, button, .el-input',
    // preventOnFilter: true,
    ghostClass: 'sort-ghost', // 拖拽占位样式class
    onEnd(evt) {
      const { oldIndex, newIndex } = evt
      if (oldIndex === newIndex) return
      // 数组换位
      const moveItem = collectList.value.splice(oldIndex, 1)[0]
      collectList.value.splice(newIndex, 0, moveItem)
      // 拖拽完成自动保存
      updatedCollectList()
    }
  })
  gridSortInstance = new Sortable(gridRef.value, {
    animation: 160,
    draggable: '.draggable-element', // 可拖拽子项
    ghostClass: 'sort-ghost',
    chosenClass: 'sort-chosen',
    dragClass: 'sort-drag',
    // 横向布局（和你截图里并排效果一致）
    direction: 'horizontal',
    // 超出自动换行
    swapThreshold: 0.6,
    fallbackOnBody: true,
    onEnd(evt) {
      const { oldIndex, newIndex } = evt
      if (oldIndex === newIndex) return
      // 数组换位
      const item = collectList.value.splice(oldIndex, 1)[0]
      collectList.value.splice(newIndex, 0, item)
      // 拖拽完成保存
      updatedCollectList()
    }
  })
})

onUnmounted(() => {
  sortInstance?.destroy()
  gridSortInstance?.destroy()
})

</script>

<style>
.drag-list .drag-area {
  display: inline-block;
  background: rgb(158, 211, 179);
  min-width: 40px;
  max-width: 40px;
  min-height: 40px;
  max-height: 40px;
  margin: auto 15px;
  cursor: grab;
}

.drag-list .drag-area:active {
  cursor: grabbing;
}

#urllist {
  max-width: 1100px;
  margin: auto;
  padding: 0px;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}

#urllist ul {
  list-style: none;
  margin: 0px;
  padding: 0px;
}

#urllist li {
  width: fit-content;
  margin: 0px;
  padding: 0px;
}

#urllist .drag-list {
  height: 80px;
}

#urllist .drag-li {
  width: 100%;
  height: auto;
  padding: 5px 0px;
  display: inline-flex;
}

#urllist .mainUl {
  display: inline-flex;
  width: 100%;
  box-shadow: 0 0 8px #9ed3b3;
  border-radius: 8px;
  margin-right: 8px;
}

#urllist .idLi {
  display: none;
}

#urllist .ironLi {
  display: inline;
  width: 40px;
  height: auto;
  text-align: center;
  align-items: center;
  margin: auto;
}

#urllist .mainLi {
  display: flex;
  width: 100%;
}

#urllist .mainLi .mainLiUl {
  width: 100%;
}

#urllist .mainLi .mainLiUPUl {
  display: flex;
  width: 100%;
}

#urllist .mainLi .mainLiUPUl .mainLiUPUlLi {
  width: 100%;
}

#urllist .mainLi .mainLiDownLi {
  width: 100%;
}

#urllist .delLi {
  display: flex;
  height: 100%;
  align-items: center;
  margin: auto 8px;
}

#urllist .iconAside {
  width: 64px;
  height: 64px;
}

#urllist .urlIcon {
  width: 16px;
  height: 16px;
  margin: 0px;
}

#sortContainer {
  margin: 10px auto;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  box-shadow: 0 0 3px #000000;
  border-radius: 3px;
}

#sortContainer .draggable-element {
  display: inline-flex;
}
</style>
