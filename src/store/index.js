import { defineStore } from "pinia";
import { ref, watch } from "vue";

export const store = defineStore(
  "store",
  () => {
    //定义数据
    const storedActivePath =
      typeof localStorage !== "undefined"
        ? localStorage.getItem("activePath")
        : null;
    const activePath = ref(storedActivePath || "onlineExam");
    watch(
      activePath,
      (newVal) => {
        if (typeof localStorage === "undefined") return;
        if (newVal) {
          localStorage.setItem("activePath", newVal);
        }
      },
      { immediate: true }
    );
    const examDetailData = ref(null); // 存储考试详情
    const examPaperData = ref(null); // 存储试卷数据
    const practiceDetailData = ref(null); // 存储练习详情数据
    const editRowData = ref(null); // 存储编辑行数据
    const practiceTextData = ref(null); // 存储练习文本数据
    const startTextData = ref(null); // 存储开始文本数据

    //导出数据;
    return {
      activePath,
      examDetailData,
      examPaperData,
      practiceDetailData,
      editRowData,
      practiceTextData,
      startTextData,
    };
  },
  {
    //开启持久化(存到local)
    persist: false,
    //自定义存入缓存
    // persist: {
    //     key: 'aaa',
    //     storage: sessionStorage
    // }
  }
);
