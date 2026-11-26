<template>
  <div class="main_app">
    <div id="top">
      <div class="topdiv">
        <img src="assets/logo.png" />
      </div>
      <div id="tool">
        <div id="adddiv" class="topdiv" v-on:click="addCol()">
          <el-icon icon-class="add">
            <CirclePlus />
          </el-icon>
        </div>
        <div id="settingdiv" class="topdiv">
          <a href="options.html" target="_blank">
            <el-icon icon-class="setting">
              <Setting />
            </el-icon>
          </a>
        </div>
      </div>
    </div>
    <div class="tablediv">
      <el-row v-for="col in colNum" :key="col">
        <el-col v-for="row in lengthOfCol(col - 1)" :key="colListindex(col, row)">
          <div class="adiv" @click="aclick(collectList[colListindex(col, row)]?.url)">
            <div class="icondiv">
              <img v-lazy="favIconUrlCom(
                collectList[colListindex(col, row)]?.favIconUrl
              )" class="icon" />
            </div>
            <div class="title">
              {{ collectList[colListindex(col, row)]?.name }}
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineExpose } from "vue";

/**
 * 收藏列表
 */
const collectList = ref([]);
/**
 * 列数
 */
const rowNum = ref(2);

/**
 * 获取collectList在rowNum条件下的行数
 * @returns {number} 行数
 */
const colNum = computed(() => {
  if (!collectList.value) return 1;
  return Math.floor(collectList.value.length / rowNum.value) + 1;
});
// 方法

//接收父级信号
const parentMsg = (msg) => {
  console.log("popupdiv收到父级信号:" + msg);
  refleshPage();
};

/**
 * 根据行数获取该行的长度（最后一行返回不足一行的长度值）
 * @param {number} index - 行数
 * @returns {number} 该行的长度
 */
const lengthOfCol = (index) => {
  var num = index * rowNum.value;
  if (collectList.value == null) return 0;
  if (num + rowNum.value > collectList.value.length) {
    return collectList.value.length - num;
  } else {
    return rowNum.value;
  }
};
/**
 * 根据行数和列数获得对应collectList的下标
 * @param {number} col - 行数
 * @param {number} row - 列数
 * @returns {number} 对应的下标
 */
const colListindex = (col, row) => {
  return (col - 1) * rowNum.value + (row - 1);
};
/**
 * 假如网站图标链接为空，则返回预设图标
 * @param {string} favIconUrl - 网站图标链接
 * @returns {string} 返回图标链接
 */
const favIconUrlCom = (favIconUrl) => {
  if (favIconUrl != "undefined" && favIconUrl != "" && favIconUrl != null && favIconUrl != "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7") {
    console.log("favIconUrl:" + favIconUrl);
    return favIconUrl;
  } else {
    var iconurl = window.chrome.runtime.getURL(
      "../../assets/icons/svg/webIconDefault.svg"
    );
    return iconurl;
  }
};
/**
 * 添加收藏
 * @returns {void}
 */
const addCol = async () => {
  const [tab] = await window.chrome.tabs.query({ active: true, currentWindow: true });
  var url = tab.url;
  var name = tab.title;
  var favIconUrl = tab.favIconUrl;
  //是新标签页就不添加
  if (
    url == "chrome://newtab/" ||
    url.indexOf("ledcgngcacbolnhkhbkhhiomddkjclfn") != -1
  ) {
    return;
  }
  /**
   * maxid - 用于获取collectList中最大的id值
   */
  var maxId = -1;
  // 如果collectList不为空，判断链接已存在
  if (collectList.value != null) {
    if (collectList.value.find((item) => item.url === url)) {
      console.log("当前页面已在收藏列表里!URL:" + url);
      return;
    }
    maxId = Math.max(...collectList.value.map((item) => parseInt(item.id)));
  }
  collectList.value.push({
    id: maxId + 1,
    url: url,
    name: name,
    favIconUrl: favIconUrl,
    dealTime: new Date().getTime(),
  });
  console.log(collectList.value);
  //存储
  window.chrome.storage.local.set(
    { collects: JSON.stringify(collectList.value) },
    () => {
      console.log("collectList:" + JSON.stringify(collectList.value));
      console.log("collectList 保存成功！");
    }
  );
};
/**
 * 从存储中获取网址列表
 * @returns {void}
 */
const getCol = () => {
  window.chrome.storage.local.get(["collects"], (result) => {
    if (result["collects"] != null) {
      collectList.value = JSON.parse(result["collects"]);
    }
  });
};
/**
 * 从存储中获取行数
 * @returns {void}
 */
const getrowNum = () => {
  window.chrome.storage.local.get(["rowNum"], (result) => {
    if (result.rowNum != null) {
      rowNum.value = JSON.parse(result.rowNum);
      console.log("rowNum:" + rowNum.value);
    }
  });
};
/**
 * 刷新页面
 * @returns {void}
 */
const refleshPage = () => {
  getCol();
  getrowNum();
};
/**
 * 点击收藏项，打开对应网址
 * @param {string} url - 要打开的网址
 * @returns {void}
 */
const aclick = async (url) => {
  const [tab] = await window.chrome.tabs.query({ active: true, currentWindow: true });
  window.chrome.tabs.create({ url });
  if (tab.url == null || tab.url == "chrome://newtab/") {
    window.chrome.tabs.remove(tab.id);
  }
};

defineExpose({
  parentMsg
})

//初始化
getCol();
getrowNum();
</script>

<style>
.main_app {
  width: fit-content;
  height: fit-content;
  min-width: 100px;
  min-height: 100px;
  max-height: 600px;
  background-color: rgb(242, 243, 245);
  margin: 0%;
}

#top {
  height: 30px;
  width: 100%;
  background-color: #ffffff;
}

.topdiv {
  width: 30px;
  height: 30px;
  float: left;
  display: flex;
  font-size: 26px;
  align-items: center;
  color: #4ba557;
}

.topdiv :hover {
  cursor: pointer;
  color: #52e966;
}

.topdiv a {
  height: 100%;
  width: 100%;
  color: #4ba557;
  display: contents
}

#tool {
  width: fit-content;
  float: right;
  display: flex;
  height: 100%;
}

#asetting:hover {
  background-color: rgb(255, 255, 255);
}

.icon {
  width: 75%;
  height: 75%;
  margin: 12.5%;
  fill: rgb(172, 172, 172);
}

.icon:hover {
  width: 75%;
  height: 75%;
  margin: 12.5%;
  fill: rgb(88, 88, 88);
}

img {
  width: 75%;
  height: 75%;
  margin: 12.5%;
}

.tablediv .el-row {
  width: max-content;
  display: flex;
}

.tablediv .el-col {
  display: contents;
  padding: 1px;
}

a {
  text-decoration: none;
  -webkit-tap-highlight-color: rgba(255, 255, 255, 0);
  /* -webkit-user-select: none; */
  -moz-user-focus: none;
  /* -moz-user-select: none; */
}

a:hover,
.adiv:hover {
  background-color: rgb(229, 229, 229);
}

.adiv {
  width: 100px;
  height: fit-content;
  word-wrap: break-word;
  color: black;
  border-radius: 100px;
  border-style: dotted;
  border-color: darkgrey;
  text-align: center;
  background-color: white;
  position: relative;
}

.adiv:hover {
  cursor: pointer;
}

.adiv .title {
  z-index: 1;
  padding: 15px 10px;
  font-family: JetBrains Mono, youyuan, system-ui;
  font-weight: lighter;
  font-size: 0.9em;
}

.adiv .icondiv {
  width: 16px;
  height: 16px;
  position: absolute;
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 100px;
  box-shadow: 0 0 3px black;
}

.adiv .icon {
  width: 12px;
  height: 12px;
  display: block;
  margin: 0 auto;
}
</style>
