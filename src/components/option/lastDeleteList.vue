<template>
  <div>
    <div style="width: fit-content; margin: 25px auto">
      <h3>最近删除</h3>
    </div>
    <div
      style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; max-width: 400px; margin: auto">
      <el-popconfirm title="确定清空最近删除列表吗？" @confirm="clearLastDeleteList()">
        <template v-slot:reference>
          <el-button type="danger" plain class="delBnt">清空列表</el-button>
        </template>
      </el-popconfirm>
      <div style="display: flex; align-items: center; gap: 10px">
        <span>最近删除历史保留</span>
        <el-select v-model="lifetime" placeholder="请选择" @change="lifeTimeChange" style="width: 110px">
          <el-option v-for="item in lifeTimeOptions" :key="item.value" :label="item.label"
            :value="item.value"></el-option>
        </el-select>
      </div>
    </div>
    <ul class="deleteListList">
      <li class="deleteListLi" v-for="(item, index) in lastDeleteList" :key="index">
        <ul class="mainUl">
          <li class="ironLi">
            <img v-lazy="favIconUrlCom(item.favIconUrl)" :key="favIconUrlCom(item.favIconUrl)" class="urlIcon" />
          </li>
          <li class="mainLi">
            <ul class="mainLiUl">
              <li class="mainLiNameLi">
                {{ item.name }}
              </li>
              <li class="mainLiUrlLi">
                {{ item.url }}
              </li>
            </ul>
          </li>
          <li class="dealtimeLi">
            {{ Intl.DateTimeFormat('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: 'numeric',
              minute: 'numeric',
            }).format(new Date(item.dealTime)) }}
          </li>
          <li class="restoreLi">
            <el-button type="primary" plain class="restoreBnt" @click="restoreClick(item.id)">
              <el-icon>
                <Star />
              </el-icon>
            </el-button>
          </li>
          <li class="delLi">
            <el-popconfirm :title="delButInfo(item.name)" @confirm="delClick(item.id)">
              <template v-slot:reference>
                <el-button type="warning" plain class="delBnt">
                  <el-icon>
                    <Delete />
                  </el-icon>
                </el-button>
              </template>
            </el-popconfirm>
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>

<script>
// import { te } from 'element-plus/es/locale';
// import { T } from 'vue-router/dist/index-D2jnW06w';

export default {
  name: "app",
  data() {
    return {
      lastDeleteList: null,
      lifetime: -1,
      lifeTimeOptions: [
        { value: 7, label: "7天" },
        { value: 15, label: "15天" },
        { value: 30, label: "30天" },
        { value: -1, label: "永久保留" },
      ],
    };
  },
  created() {
    this.getLifeTime();
    this.getLastDeleteList();
  },
  methods: {
    /**
     * 获取最近删除历史保留时间
     * @returns {number} 最近删除历史保留时间
     */
    getLifeTime() {
      window.chrome.storage.local.get(["lastDeletelifeTime"], (result) => {
        if (result["lastDeletelifeTime"] != null) {
          this.lifetime = result["lastDeletelifeTime"];
        }
      });
    },
    /**
     * 获取最近删除列表
     */
    getLastDeleteList() {
      window.chrome.storage.local.get(["lastDeleteList"], (result) => {
        if (result["lastDeleteList"] != null) {
          this.lastDeleteList = JSON.parse(result["lastDeleteList"]);
        }
        this.deleteOvertimeLastDeleteList();
      });
    },
    /**
     * 更新最近删除列表
     */
    updatedLastDeleteList() {
      window.chrome.storage.local.set(
        { lastDeleteList: JSON.stringify(this.lastDeleteList) },
        () => {
          console.log("lastDeleteList 保存成功！");
        }
      );
    },
    /**
     * 清空最近删除列表
     */
    clearLastDeleteList() {
      window.chrome.storage.local.set({ lastDeleteList: JSON.stringify([]) }, () => {
        this.lastDeleteList = [];
        console.log("lastDeleteList 清空成功！");
      });
    },
    /**
     * 最近删除历史保留时间改变
     * @param {number} value - 选择的保留时间
     */
    lifeTimeChange(value) {
      window.chrome.storage.local.set({ lastDeletelifeTime: value }, () => {
        console.log("lastDeletelifeTime 保存成功！");
      });
      this.$message({
        message: '最近删除历史将在下一次打开页面时清除',
        type: 'warning'
      });
    },
    /**
     * 删除超过保留时间的最近删除列表
     */
    deleteOvertimeLastDeleteList() {
      const now = new Date().getTime();
      if (this.lifetime === -1) {
        return; // 永久保留
      } else {
        this.lastDeleteList = this.lastDeleteList.filter((item) => {
          const deleteTime = item.dealTime;
          const diffDays = (now - deleteTime) / (1000 * 60 * 60 * 24);
          return diffDays <= this.lifetime;
        });
      }
      console.log("lastDeleteList 删除超过保留时间的列表成功！");
      this.updatedLastDeleteList();
    },
    /**
     * 假如网站图标链接为空，则返回预设图标
     * @param {string} favIconUrl - 网站图标链接
     * @returns {string} - 返回图标链接
     */
    favIconUrlCom(favIconUrl) {
      // console.log("favIconUrl:" + JSON.stringify(favIconUrl));
      if (favIconUrl != "undefined" && favIconUrl != "" && favIconUrl != null) {
        return favIconUrl;
      } else {
        var iconurl = window.chrome.runtime.getURL(
          "../../assets/icons/svg/webIconDefault.svg"
        );
        return iconurl;
      }
    },
    /**
     * 恢复按钮点击事件
     * @param {number} id - 要恢复的收藏项的id
     */
    restoreClick(id) {
      // 获取要恢复的收藏项
      const restoreItem = this.lastDeleteList.find((item) => item.id === id);
      this.addRestoreItemToCollectList(restoreItem);

      // 删除指定id的收藏项
      this.lastDeleteList = this.lastDeleteList.filter((item) => item.id !== id);
      // 重新为剩余的收藏项分配id
      this.lastDeleteList.forEach((item, index, arr) => {
        arr[index].id = index;
      });
      //存储
      this.updatedLastDeleteList();
    },
    /**
     * 删除按钮提示信息
     * @param name 
     */
    delButInfo(name) {
      return "是否删除”" + name + "“？";
    },
    /**
     * 删除按钮点击事件
     * @param {number} id - 要删除的收藏项的id
     */
    delClick(id) {
      // 删除指定id的收藏项
      this.lastDeleteList = this.lastDeleteList.filter((item) => item.id !== id);
      var lastDeleteListLength = this.lastDeleteList.length;
      // 重新为剩余的收藏项分配id
      this.lastDeleteList.forEach((item, index, arr) => {
        arr[index].id = lastDeleteListLength - index;
      });
      //存储
      this.updatedLastDeleteList();
    },
    /**
     * 添加恢复的收藏项到收藏列表
     * @param {Object} restoreItem - 要添加的收藏项对象
     */
    addRestoreItemToCollectList(restoreItem) {
      window.chrome.storage.local.get(["collects"], (result) => {
        /**
         * 收藏列表
         */
        var collectList = null;
        if (result["collects"] != null) {
          collectList = JSON.parse(result["collects"]);
        } else {
          collectList = [];
        }
        var maxId = 0;
        if (collectList.length > 0) {
          maxId = Math.max(...collectList.map((item) => item.id));
        }
        restoreItem.id = maxId + 1;
        collectList.push(restoreItem);
        // 将收藏列表存储到浏览器缓存中
        window.chrome.storage.local.set(
          { collects: JSON.stringify(collectList) },
          () => {
            console.log("collectList 保存成功！");
          }
        );
        // 发送消息给popup页面，通知其刷新收藏列表
        this.$emit("refleshShow");
      });
    }
  },
};
</script>

<style>
.deleteListList {
  width: 100%;
  list-style: none;
  padding: 0px;
  margin: 0px;
}

.deleteListList ul {
  list-style: none;
  padding: 0px;
}

.deleteListList li {
  padding: 0px;
}

.deleteListLi {
  width: 100%;
  margin: 5px 0px;
}

.deleteListLi:hover {
  background-color: #f0f0f0;
}

.deleteListLi .mainUl {
  width: 100%;
  display: flex;
}

.deleteListList .ironLi {
  width: 40px;
  height: auto;
  display: flex;
  text-align: center;
  align-items: center;
  margin: 0px;
}

.deleteListList .urlIcon {
  width: 20px;
  height: 20px;
  margin: auto;
}

.deleteListList .mainLi {
  flex: 1;
  min-width: 0px;
  display: flex;
  align-items: center;
}

.mainLi .mainLiUl {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.mainLiUl .mainLiNameLi {
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mainLiUl .mainLiUrlLi {
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.deleteListList .dealtimeLi {
  display: flex;
  align-items: center;
}

.deleteListList .delLi {
  margin: 0px;
}
</style>
