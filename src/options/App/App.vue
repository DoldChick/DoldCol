<template>
  <el-container class="appContainer">
    <el-header>
      <div id="headdiv">
        <div style="
            color: white;
            width: fit-content;
            position: relative;
            font-size: 26px;
          ">
          <span>老 机 de 收 藏</span>
          <span style="font-size: 14px">version: 1.1.2</span>
        </div>
      </div>
    </el-header>
    <el-container class="mainContainer">
      <el-aside width="200px" class="leftAside" v-bind:style="{ width: leftAsidewidth }">
        <el-menu default-active="1" class="el-menu-vertical-demo" @open="handleOpen" @close="handleClose">
          <router-link to="/mainpage">
            <el-menu-item index="1">
              <el-icon>
                <HomeFilled />
              </el-icon>
              <template v-slot:title>
                <span>首选项</span>
              </template>
            </el-menu-item>
          </router-link>
          <router-link to="/stylesetting">
            <el-menu-item index="2">
              <el-icon>
                <Operation />
              </el-icon>
              <template v-slot:title>
                <span>样式设置</span>
              </template>
            </el-menu-item>
          </router-link>
          <router-link to="/collectlist">
            <el-menu-item index="3">
              <el-icon>
                <StarFilled />
              </el-icon>
              <template v-slot:title>
                <span>收藏列表</span>
              </template>
            </el-menu-item>
          </router-link>
          <router-link to="/lastdelete">
            <el-menu-item index="4">
              <el-icon>
                <DeleteFilled />
              </el-icon>
              <template v-slot:title>
                <span>最近删除</span>
              </template>
            </el-menu-item>
          </router-link>
        </el-menu>
        <div class="show" @click="foldLeftAside()">
          <el-icon style="font-size: 30px">
            <MoreFilled />
          </el-icon>
        </div>
      </el-aside>
      <el-main>
        <router-view @refleshShow="refleshShow()" />
      </el-main>
      <el-aside style="width: auto">
        <div class="changeRightAsideDisplayDiv" @click="changeRightAsideDisplay()">
          <el-icon class="el-icon-arrow-left arrowLeftIcon" v-bind:style="{ display: arrowLeftIconDisplay }">
            <ArrowLeftBold />
          </el-icon>
          <el-icon class="el-icon-arrow-right arrowRightIcon" v-bind:style="{ display: arrowRightIconDisplay }">
            <ArrowRightBold />
          </el-icon>
        </div>
      </el-aside>
      <el-aside style="width: auto" class="rightAside" v-bind:style="{ display: rightAsideDisplay }">
        <div style="width: 100%; height: 100%; position: relative">
          <div id="hoverdiv" style="position: absolute; width: 100%; height: 100%; z-index: 99"></div>
          <div id="preshow" style="width: 100%">
            <h3>预览</h3>
            <div id="show">
              <popupdiv ref="popup"></popupdiv>
            </div>
          </div>
        </div>
      </el-aside>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, onMounted, onUnmounted, defineAsyncComponent } from "vue";
import $ from "jquery";

const popupdiv = defineAsyncComponent(() => import("../../popup/App/app.vue"));

const leftAsidewidth = ref("65px");
const arrowRightIconDisplay = ref("none");
const arrowLeftIconDisplay = ref("");
const rightAsideDisplay = ref("none");
const previewBtnDisplay = ref("");

// 方法

/**
 * 处理菜单打开事件
 * @param {string} key - 菜单项的key
 * @param {string} keyPath - 菜单项的路径
 * @returns {void}
 */
const handleOpen = (key, keyPath) => {
  // eslint-disable-next-line no-console
  console.log(key, keyPath);
};
/**
 * 处理菜单关闭事件
 * @param {string} key - 菜单项的key
 * @param {string} keyPath - 菜单项的路径
 * @returns {void}
 */
const handleClose = (key, keyPath) => {
  // eslint-disable-next-line no-console
  console.log(key, keyPath);
};
/**
 * 刷新展示页
 * @returns {void}
 */
const refleshShow = () => {
  popup.value.parentMsg(1);
};
/**
 * 折叠左侧栏
 * @returns {void}
 */
const foldLeftAside = () => {
  if (leftAsidewidth.value == "200px") {
    leftAsidewidth.value = "65px";
  } else {
    leftAsidewidth.value = "200px";
  }
};
/**
 * 切换右侧栏的显示状态
 * @returns {void}
 */
const changeRightAsideDisplay = () => {
  if (rightAsideDisplay.value == "none") {
    rightAsideDisplay.value = "";
    previewBtnDisplay.value = "none";
    arrowRightIconDisplay.value = "";
    arrowLeftIconDisplay.value = "none";
  } else {
    rightAsideDisplay.value = "none";
    previewBtnDisplay.value = "";
    arrowRightIconDisplay.value = "none";
    arrowLeftIconDisplay.value = "";
  }
};
// 模板ref
const popup = ref(null);
let resizeObserver = null;
onMounted(() => {
  window.refleshShow = refleshShow;
  const mainContainerMain = $('.el-main')[0]
  if (!mainContainerMain) return
  resizeObserver = new ResizeObserver((entries) => {
    const w = entries[0].contentRect.width
    if (w < 300 && leftAsidewidth.value === "200px") {
      foldLeftAside();
      if (rightAsideDisplay.value == "") {
        rightAsideDisplay.value = "none";
        previewBtnDisplay.value = "";
        arrowRightIconDisplay.value = "none";
        arrowLeftIconDisplay.value = "";
      }
    }
  })
  resizeObserver.observe(mainContainerMain)
});

onUnmounted(() => {
  resizeObserver?.disconnect()
});

</script>

<style>
a {
  text-decoration: none;
}

h3 {
  font-size: 30px;
  margin: 5px;
  color: rgb(38, 146, 199);
  text-align: center;
}

.appContainer {
  width: 100%;
  height: 100%;
}

#headdiv {
  width: 100%;
  background-color: rgb(6, 154, 85);
  color: #333;
  line-height: 60px;
  position: absolute;
  left: 0px;
  z-index: 99;
  padding: 0px 0px 0px 30px;
  margin: auto;
}

#headdiv span {
  margin: 0px;
  line-height: 35px;
  padding: 0px 6px;
}

.mainContainer {
  position: relative;
  display: flex;
  height: calc(100% - 60px);
}

.el-aside {
  color: #333;
  height: 100%;
}

.leftAside,
.el-menu-item,
.rightAside {
  background-color: rgb(255, 255, 255);
  position: relative;
}

.leftAside {
  border-style: solid;
  border: 0px;
  border-right: 1px solid rgb(230, 230, 230);
  overflow: hidden;
  position: relative;
}

.leftAside::-webkit-scrollbar {
  width: 0px;
  height: 0px;
}

.leftside a {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
}

.el-col {
  width: 100%;
}

.el-menu {
  border: 0px;
}

.el-menu-item {
  width: 100%;
}

.leftAside span {
  margin-left: 20px;
}

.leftAside .show {
  width: 100%;
  height: 60px;
  position: absolute;
  bottom: 0px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.leftAside .show:hover {
  cursor: pointer;
  background-color: rgb(236, 245, 255);
}

.leftAside .show:hover .view {
  color: #000000;
}

.leftAside .show .view {
  margin-top: 17px;
  color: #00000055;
  font-size: 30px;
}

.mainContainer .el-main {
  width: 100%;
  padding: 0px;
  background-color: rgb(247, 247, 247);
}

.changeRightAsideDisplayDiv {
  width: auto;
  height: 100%;
  text-align: center;
  display: flex;
  align-items: center;
  background-color: #00000005;
  box-shadow: inset 0px 0px 3px #0000002e;
}

.changeRightAsideDisplayDiv:hover {
  cursor: pointer;
  background-color: #00000015;
}

.changeRightAsideDisplayDiv .arrowRightIcon,
.changeRightAsideDisplayDiv .arrowLeftIcon {
  color: #00000055;
  left: 0px;
  font-size: 18px;
  padding: 8px;
  z-index: 100;
}

.rightAside {
  min-width: 110px;
  height: 100%;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: row;
  align-items: center;
}

#show {
  margin: auto 10px;
  width: fit-content;
  box-shadow: 0 0 3px #000000;
  border-radius: 3px;
  overflow: hidden;
  padding: 3px;
}
</style>
