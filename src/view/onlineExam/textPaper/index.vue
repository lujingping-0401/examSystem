<template>
  <div class="textPaper">
    <!-- 倒计时 -->
    <div class="countDown">
      <div class="text">
        <p>距离考试结束还有：</p>
        <span>{{ formattedTime }}</span>
      </div>
      <div>
        <el-button type="primary" :icon="Plus" @click="submit(1)">
          交卷
        </el-button>
        <el-button type="primary" plain style="margin-left: 22px" :icon="Download" :loading="isDownloading"
          :disabled="isDownloading" @click="downloadPaper">
          下载试卷
        </el-button>
      </div>
    </div>
    <!-- 答题 -->
    <div class="answer">
      <div class="left">
        <div class="answerCard">
          <div class="title">答题卡</div>
          <div class="items">
            <div class="item">未作答</div>
            <div class="item selecteActive">已作答</div>
            <div class="item active">当前题</div>
          </div>
        </div>
        <div class="judge">
          <div class="title">判断题</div>
          <div class="items">
            <div ref="item" class="item" v-for="(v, i) in judgeNumArr" :key="i" :class="{
              active: num - 1 == i,
              selecteActive: saveAns[i] !== false,
            }">
              {{ v }}
            </div>
          </div>
        </div>
        <div class="radio">
          <div class="title">单选题</div>
          <div class="items">
            <div class="item" v-for="(v, i) in radioNumArr" :key="i" :class="{
              active: num - 1 == i + radioOffset,
              selecteActive: saveAns[i + radioOffset] !== false,
            }">
              {{ v }}
            </div>
          </div>
        </div>
        <div class="checkBox">
          <div class="title">多选题</div>
          <div class="items">
            <div class="item" v-for="(v, i) in checkBoxNumArr" :key="i" :class="{
              active: num - 1 == i + checkBoxOffset,
              selecteActive: saveAns[i + checkBoxOffset] !== false,
            }">
              {{ v }}
            </div>
          </div>
        </div>
      </div>
      <div class="right">
        <!-- 题目标题 -->
        <div v-if="topicObj && topicObj.title" class="title">
          {{ num }}.{{ topicObj.title }}({{
            topicObj.subjectType == 1
              ? "单选题"
              : topicObj.subjectType == 2
                ? "多选题"
                : "判断题"
          }})
        </div>
        <!-- 加载中显示骨架屏 -->
        <div v-else-if="isLoadingQuestion" class="loading-container">
          <el-skeleton :rows="5" animated />
        </div>
        <!-- 默认显示加载提示 -->
        <div v-else class="title">题目加载中...</div>

        <!-- 选项区域 -->
        <div v-if="!isLoadingQuestion && topicObj && topicObj.title" class="options">
          <!-- 单选 -->
          <div v-if="topicObj.subjectType == 1">
            <div class="option" :class="{ selected: saveAns[num - 1] === index }" v-for="(item, index) in optionsAll"
              :key="index" @click="selectOption(index)" v-show="!item.includes(null)">
              <div class="ciecle" :class="{ circleActive: saveAns[num - 1] === index }"></div>
              {{ item }}
            </div>
          </div>
          <!-- 多选 -->
          <div v-else-if="topicObj.subjectType == 2">
            <div class="option" :class="{
              selected:
                typeof saveAns[num - 1] === 'string'
                  ? saveAns[num - 1].includes(index)
                  : false,
            }" v-for="(item, index) in optionsAll" :key="index" @click="selectFun(index, saveAns[num - 1])"
              v-show="item && item.trim()">
              <div class="ciecle" :class="{
                circleActive:
                  typeof saveAns[num - 1] === 'string'
                    ? saveAns[num - 1].includes(index)
                    : false,
              }"></div>
              {{ item }}
            </div>
          </div>
          <!-- 判断 -->
          <div v-else>
            <div class="option" :class="{ selected: saveAns[num - 1] === 0 }" @click="selectOption(0)">
              <div class="ciecle" :class="{ circleActive: saveAns[num - 1] === 0 }"></div>
              A 正确
            </div>
            <div class="option" :class="{ selected: saveAns[num - 1] === 1 }" @click="selectOption(1)">
              <div class="ciecle" :class="{ circleActive: saveAns[num - 1] === 1 }"></div>
              B 错误
            </div>
            <!-- <div
              v-if="isDisabled"
              style="margin: 0 0 20px 10px; font-size: 18px"
              :class="
                (selectedIndex === 0 ? 'A' : 'B') == topicObj.judgeTrue
                  ? 'rightJudeg'
                  : 'errorJudeg'
              "
            >
              <p style="margin-bottom: 8px">
                您的答案：{{ selectedIndex === 0 ? "正确" : "错误" }}
              </p>
              <p style="color: #000">
                正确答案：{{ topicObj.judgeTrue ? "正确" : "错误" }}
              </p>
            </div> -->
          </div>
        </div>
        <!-- 加载中显示选项骨架屏 -->
        <div v-else-if="isLoadingQuestion" class="options">
          <el-skeleton :rows="3" animated />
        </div>

        <!-- 切换题目按钮 -->
        <div v-if="!isLoadingQuestion" class="switchover">
          <el-button type="warning" :icon="Back" @click="lastFun" style="background-color: #ffba00"
            v-if="num != 1">上一题</el-button>
          <el-button @click="nextFun" type="primary" v-if="num != totalQuestions">
            下一题<el-icon class="el-icon--right">
              <Right />
            </el-icon>
          </el-button>
        </div>
      </div>
    </div>
    <div id="exam-paper">
      <h1 style="font-size: 40px; text-align: center; margin-bottom: 50px">
        {{ examName + "(满分100分)" }}
      </h1>
      <section v-for="(item, index) in examPaper" :key="item.id">
        <h3 v-if="index == 0" style="margin: 18px 0" class="whole-node">
          一、判断。(每题1分，共{{ isMinjing ? 20 : 10 }}分)
        </h3>
        <h3 v-if="index == radioOffset" style="margin: 18px 0" class="whole-node">
          二、单选题。(每题1分，共50分)
        </h3>
        <h3 v-if="index == checkBoxOffset" style="margin: 18px 0" class="whole-node">
          三、多选题。(每题{{ isMinjing ? 1 : 2 }}分，共{{ isMinjing ? 30 : 40 }}分)
        </h3>
        <p class="whole-node question-text">
          {{ index + 1 + "." + " " + formatTitleForPrint(item.title) }}（&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;）
        </p>
        <div v-if="item.subjectType === 1 || item.subjectType === 2" class="option-row">
          <span class="whole-node">A、{{ item.optionA }}</span>
          <span>B、{{ item.optionB }}</span>
          <span>C、{{ item.optionC }}</span>
          <span>D、{{ item.optionD }}</span>
          <span v-if="item.optionE">E、{{ item.optionE }}</span>
        </div>
        <div v-else-if="item.subjectType === 0" class="option-row">
          <span class="whole-node">A、正确</span>
          <span>B、错误</span>
        </div>
      </section>
    </div>
    <div class="exam-container">
      <!-- 自定义弹窗 -->
      <div v-if="showConfirmModal" class="modal-overlay">
        <div class="modal-content">
          <span class="close-btn" @click="!isSubmittingExam && closeModal()">&times;</span>
          <div class="tlt">提示</div>
          <p>
            <i class="warning-icon">⚠️</i> 您还有
            {{ sumNum }} 题未作答，确定要交卷吗？
          </p>
          <div class="modal-buttons">
            <button class="btn cancel-btn" :disabled="isSubmittingExam" @click="closeModal">取消</button>
            <button class="btn confirm-btn" :disabled="isSubmittingExam" @click="submitExam">
              {{ isSubmittingExam ? "正在交卷..." : "确定" }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div v-if="isDownloading" class="download-overlay">
      <div class="download-box">
        <el-icon class="loading-icon" :size="22">
          <Loading />
        </el-icon>
        <span>正在下载试卷，请稍候...</span>
      </div>
    </div>
  </div>
</template>


<script setup>
import { Plus, Download } from "@element-plus/icons-vue";
import { Loading } from "@element-plus/icons-vue";
import {
  ref,
  reactive,
  computed,
  onMounted,
  onUnmounted,
  nextTick,
  onBeforeUnmount,
} from "vue";
import { useRouter, useRoute } from "vue-router";
import { getSubjectList, getSubjects, getSubjectById } from "@/api/commonApi.js";
import { Back, Right } from "@element-plus/icons";
import { saveExamAnswer } from "@/api/unifiedTextApi.js";
import { saveMockAnswer } from "@/api/practiceTextApi.js";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import "@fontsource/noto-sans-sc/400.css";
import { store } from "@/store/index.js"; // 引入 Pinia store

// --- 防抖函数 ---
function debounce(func, delay) {
  let timeout;
  return function (...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), delay);
  };
}

const router = useRouter();
const route = useRoute();
const $Store = store(); // 实例化 store
import { ElMessageBox, ElMessage } from "element-plus";

// 假设的选项数据，包含文本和可能的其他属性
const topicObj = reactive({});
let examPaper = reactive([]);
let recordsNum = ref(0);

// 控制弹窗是否显示
const showConfirmModal = ref(false);
const isDownloading = ref(false);

// 试卷名称
let examName = ref("");

// 倒计时时间
let countDown = ref(parseInt(localStorage.getItem("times")));
let countDownInterval = ref(null);
let subject = reactive([]);
let num = ref(1);
let sumScore = ref(0);
let selectArr = ref([]);
let selectValue = ref("");
let changeValue = ref("");
let userInfo = ref(JSON.parse(localStorage.getItem("userInfo")));

let btnText = ref("");

// 选项答案
const optionsAll = reactive([]);
// 单选答案
let radioAns = ref("");
// 试卷ID
let examId = ref("");
// 用来存储当前选中的选项索引
const selectedIndex = ref("");
// 题目加载状态
const isLoadingQuestion = ref(false);
// 保存答案
const isMinjing = computed(() => userInfo.value && userInfo.value.userType == 3);
const totalQuestions = computed(() => isMinjing.value ? 100 : 80);
const radioOffset = computed(() => isMinjing.value ? 20 : 10);
const checkBoxOffset = computed(() => isMinjing.value ? 70 : 60);

const saveAns = ref([]);
for (let i = 1; i <= totalQuestions.value; i++) {
  saveAns.value.push(false);
}

// 题目缓存 - 存储已加载的题目，避免重复加载
const questionCache = new Map();

let savaExamObj = reactive({
  examId: examId.value,
  startTime: "",
  endTime: "",
  subjectAnswerVO: [],
});

let answerNum = ref("");

let judgeNumArr = reactive([]);
let checkBoxNumArr = reactive([]);
let radioNumArr = reactive([]);

for (let i = 1; i <= (isMinjing.value ? 20 : 10); i++) {
  judgeNumArr.push(i);
}
for (let i = 1; i <= (isMinjing.value ? 30 : 20); i++) {
  checkBoxNumArr.push(i);
}
for (let i = 1; i <= 50; i++) {
  radioNumArr.push(i);
}

// 选中项
let selectObj = reactive({
  judgeSelected: [],
  checkBoxSelected: [],
  radioSelected: [],
});

let isDisabled = ref(false);

// 使用计算属性来格式化时间
const formattedTime = computed(() => {
  let hours = Math.floor(countDown.value / 3600);
  let minutes = Math.floor((countDown.value % 3600) / 60);
  let seconds = countDown.value % 60;

  return `${minutes}分钟${seconds}秒`;
});

// 更新时间的函数
function updateTime() {
  countDownInterval.value = setInterval(() => {
    if (countDown.value > 0) {
      countDown.value--;
      localStorage.setItem("times", countDown.value);
    } else {
      clearInterval(countDownInterval.value);
      // 增加isSubmitted判断，防止重复触发
      if (!isSubmitted.value) {
        ElMessage({
          message: "考试时间到，系统已自动交卷！",
          type: "warning",
        });
        submit(route.query.type, "强制交卷");
      }
    }
  }, 1000);
}

// 选中选项的方法
function selectOption(index) {
  saveAns.value[num.value - 1] = index;
  const newAnswer = {
    subjectId: subject[num.value - 1],
    answer: index,
  };

  savaExamObj.subjectAnswerVO = savaExamObj.subjectAnswerVO.filter(
    (item) => item.subjectId !== newAnswer.subjectId
  );
  savaExamObj.subjectAnswerVO.push(newAnswer);

  selectedIndex.value = index;
  answerNum.value = index;

  // 判断
  if (topicObj.subjectType == 0) {
    selectObj.judgeSelected.push(num.value - 1);
  } else if (topicObj.subjectType == 1)
    selectObj.radioSelected.push(num.value - (radioOffset.value + 1));
}

function selectFun(index, arr) {
  // ✅ 添加类型检查
  if (typeof arr === "number") {
    // 如果是数字（来自单选/判断题），转换为空数组
    selectArr.value = [];
  } else if (arr && typeof arr === "string") {
    selectArr.value = arr.split("").map(Number);
  } else {
    selectArr.value = [];
  }

  // 判断添加的这个选项是否被选中，如果被选中就取消选中
  if (selectArr.value.includes(index)) {
    selectArr.value = selectArr.value.filter((n) => n != index);
  } else {
    selectArr.value.push(index);
  }

  selectArr.value.sort((a, b) => a - b);
  changeValue.value = "";
  selectArr.value.forEach((item) => {
    changeValue.value += item;
  });

  saveAns.value[num.value - 1] = changeValue.value;

  const newAnswer = {
    subjectId: subject[num.value - 1],
    answer: saveAns.value[num.value - 1],
  };

  savaExamObj.subjectAnswerVO = savaExamObj.subjectAnswerVO.filter(
    (item) => item.subjectId !== newAnswer.subjectId
  );
  savaExamObj.subjectAnswerVO.push(newAnswer);

  selectObj.checkBoxSelected.push(num.value - (checkBoxOffset.value + 1));
}

// 上一题
const lastFun = async () => {
  if (num.value > 1) {
    num.value--;
    // 清空题目属性，触发加载状态
    for (const key in topicObj) {
      delete topicObj[key];
    }
    await getProblem(subject[num.value - 1]);
  }
};

const item = ref(null);
// 下一题 - 添加懒加载
const nextFunRaw = async () => {
  // 将单选0,1,2,3转成和答案一致的ABCDE
  if (topicObj.subjectType == 1 || topicObj.subjectType == 0) {
    if (selectedIndex.value === 0) selectedIndex.value = "A";
    else if (selectedIndex.value == 1) selectedIndex.value = "B";
    else if (selectedIndex.value == 2) selectedIndex.value = "C";
    else if (selectedIndex.value == 3) selectedIndex.value = "D";
    else if (selectedIndex.value == 4) selectedIndex.value = "E";
  }

  if (selectArr.value.length != 0) selectArr.value.sort((a, b) => a - b);

  if (selectedIndex.value !== false || selectArr.value.length != 0) {
    if (topicObj.subjectType == 0) {
      selectObj.judgeSelected.push(num.value - 1);
    } else if (topicObj.subjectType == 1)
      selectObj.radioSelected.push(num.value - (radioOffset.value + 1));
    else if (topicObj.subjectType == 2)
      selectObj.checkBoxSelected.push(num.value - (checkBoxOffset.value + 1));
  }

  selectArr.value = [];
  answerNum.value = "";

  if (num.value < totalQuestions.value) {
    num.value++;
    // 清空题目属性，触发加载状态
    for (const key in topicObj) {
      delete topicObj[key];
    }
    await getProblem(subject[num.value - 1]);
  } else {
    ElMessage({
      message: "已经是最后一题啦",
      type: "warning",
    });
  }
};

// 使用防抖包装 nextFun
const nextFun = debounce(nextFunRaw, 300); // 300毫秒的防抖延迟

// 下载试卷
const download = async () => {
  const res = await getSubjectList({ ids: subject });
  if (res.code == 200) {
    console.log(res, "res");
  }

  console.log(subject, "下载试卷");

  return;
  // if (recordsNum.value < 79) {
  //   ElMessage({
  //     message: "正在加载中，请稍后再试。",
  //     type: "warning",
  //   });
  // } else {
  //A4纸张的宽度和高度
  const A4_WIDTH = 542.28;
  const A4_HEIGHT = 841.89;

  const margin = { top: 20, right: 10, bottom: 20, left: 10 };

  //获取DOM节点，这个节点包含的是你想要导出的PDF内容
  const printDom = document.getElementById("exam-paper");

  // 临时显示隐藏的元素
  const originalDisplay = printDom.style.display;
  printDom.style.display = "block";

  //计算页面的高度
  const pageHeight =
    (printDom.getBoundingClientRect().width / A4_WIDTH) * A4_HEIGHT;

  //获取DOM节点，是可能会被截断的DOM节点
  const wholeNodes = document.querySelectorAll(".whole-node");

  for (let i = 0; i < wholeNodes.length; i++) {
    //计算分页的页数
    const bottomPageNum = Math.ceil(
      (wholeNodes[i].offsetTop + wholeNodes[i].offsetHeight) / pageHeight
    );
    //这个条件判断是元素i距离上方或上层控件的位置+元素i本身的高度小于A4纸的高度，并且下一个元素距离上方或上层控件的位置+下一个元素本身的高度大于A4纸的高度意味着当前页面的内容则在中间插入一个空白块，空白的高度计算为：A4纸的高度减去减去元素i的offsetTop+offsetHeight需要分页处理。
    if (
      wholeNodes[i].offsetTop + wholeNodes[i].offsetHeight <
      pageHeight * bottomPageNum &&
      wholeNodes[i + 1] &&
      wholeNodes[i + 1].offsetTop + wholeNodes[i + 1].offsetHeight >
      pageHeight * bottomPageNum
    ) {
      const divParent = wholeNodes[i].parentNode;
      const newBlock = document.createElement("div");
      newBlock.className = "emptyDiv";
      newBlock.style.background = "#fff";

      //计算空白区域的高度，以便正确地填充在当前页面和下一页面之间。_H 是当前节点到底部的距离，32px 是一个额外的空间，作为安全边距或分页缓冲
      const _H =
        bottomPageNum * pageHeight -
        wholeNodes[i].offsetTop -
        wholeNodes[i].offsetHeight;

      newBlock.style.height = `${_H + 32}px`;

      const next = wholeNodes[i].nextSibling;

      if (next) {
        divParent.insertBefore(newBlock, wholeNodes[i]);
      } else {
        divParent.appendChild(newBlock);
      }
    }
  }

  //使用 html2canvas 库将 printDom 元素的内容渲染成一个图像（canvas）
  const canvas = await html2canvas(printDom, {
    useCORS: true,
    logging: false,
    scale: 1,
  });

  //使用 html2canvas 再次渲染 printDom，并在渲染完成后执行 then() 回调，删除刚刚创建的空白占位元素。
  html2canvas(printDom, {
    height: printDom.getBoundingClientRect().height,

    width: printDom.getBoundingClientRect().width,

    allowTaint: true,
    logging: false,
  }).then(() => {
    const emptyDivs = document.querySelectorAll(".emptyDiv");

    for (let i = 0; i < emptyDivs.length; i++) {
      emptyDivs[i].parentNode.removeChild(emptyDivs[i]);
    }
  });

  //获取渲染的 canvas 宽度和高度，并将其乘以 2，因为 canvas 的渲染通常是基于设备像素比例进行缩放的，我们需要还原为实际的物理像素。
  const contentWidth = parseInt(canvas.style.width) * 2;
  const contentHeight = parseInt(canvas.style.height) * 2;
  const imgWidth = 592.28;
  const imgHeight = (592.28 / contentWidth) * contentHeight;
  const pageData = canvas.toDataURL("image/jpeg", 1.0);
  const PDF = new jsPDF("p", "pt", "a4");
  let leftHeight = contentHeight;

  //初始化 leftHeight 为内容的总高度，position 用于控制每一页图像的位置。
  let position = 0;

  //判断 leftHeight 是否小于等于页面的高度 pageHeight。如果小于等于，直接将图像添加到 PDF 中。如果大于，则分多页添加图像，每页添加 841.89 的高度，直到所有内容都被添加到 PDF 中。position 用于控制图像在每页中的垂直位置。
  if (leftHeight <= pageHeight) {
    PDF.addImage(pageData, "JPEG", 0, 0, imgWidth, imgHeight);
  } else {
    while (leftHeight > 0) {
      PDF.addImage(pageData, "JPEG", 0, position, imgWidth, imgHeight);

      leftHeight -= (contentWidth / 592.28) * 841.89;

      position -= 841.89;

      if (leftHeight > 0) {
        PDF.addPage();
      }
    }
  }

  PDF.save(`试卷.pdf`);
  // }
};

// 下载试卷 (导出为 Word 格式，紧凑排版)
const downloadPaper = async () => {
  if (isDownloading.value) return;
  isDownloading.value = true;

  try {
    const res = await getSubjectList({ ids: subject });
    if (res.code !== 200 || !Array.isArray(res.data)) {
      ElMessage({
        message: "下载试卷失败，请稍后重试",
        type: "error",
      });
      return;
    }

    const subjectMap = new Map(res.data.map((item) => [item.id, item]));
    const orderedPaper = subject
      .map((id) => subjectMap.get(id))
      .filter((item) => !!item);

    if (!orderedPaper.length) {
      ElMessage({
        message: "无法获取试卷内容",
        type: "warning",
      });
      return;
    }

    // 动态按题型分组
    const judges = orderedPaper.filter((item) => item.subjectType === 0);
    const radios = orderedPaper.filter((item) => item.subjectType === 1);
    const checkBoxes = orderedPaper.filter((item) => item.subjectType === 2);

    let htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${examName.value || "试卷"}</title>
<!--[if gte mso 9]>
<xml>
<w:WordDocument>
<w:View>Print</w:View>
<w:Zoom>100</w:Zoom>
<w:DoNotOptimizeForBrowser/>
</w:WordDocument>
</xml>
<![endif]-->
<style>
@page {
  size: A4;
  margin: 1.5cm 2.0cm 1.5cm 2.0cm;
}
body, div, p, table, tr, td, span {
  margin: 0;
  padding: 0;
}
body {
  font-family: "SimSun", "Microsoft YaHei", "Times New Roman", serif;
  font-size: 10.5pt; /* 五号字 */
  line-height: 1.1;
  color: #000000;
}
.exam-title {
  font-size: 15pt; /* 三号字 */
  font-weight: bold;
  text-align: center;
  margin-bottom: 4pt;
}
.exam-subinfo {
  font-size: 10.5pt;
  text-align: center;
  margin-bottom: 10pt;
}
.section-title {
  font-size: 11pt; /* 小四 */
  font-weight: bold;
  margin-top: 8pt;
  margin-bottom: 4pt;
}
.question {
  margin-bottom: 3pt;
}
.question-title {
  margin-bottom: 2pt;
  line-height: 1.1;
}
.blank-line {
  text-decoration: underline;
  margin-left: 4pt;
}
.options-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 3pt;
}
.options-table td {
  padding: 1pt 4pt;
  font-size: 10.5pt;
  border: none !important;
  vertical-align: top;
}
</style>
</head>
<body>
  <div class="exam-title">${examName.value || "模拟考试"}</div>
  <div class="exam-subinfo">姓名：___________&emsp;班级：___________&emsp;学号：___________&emsp;得分：___________</div>
`;

    let sectionIndex = 1;
    const chineseNumbers = ["一", "二", "三"];

    const formatTitle = (title) => {
      if (!title) return "";
      return title
        .replace(/\s*[Xx×]\s*[（(]\s*[)）]?\s*/g, " ")
        .replace(/\s*[（(]\s*[)）]\s*/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    };

    const renderQuestionList = (questions, titlePrefix) => {
      let content = `<div class="section-title">${titlePrefix}</div>`;
      questions.forEach((item, index) => {
        content += `<div class="question">`;
        content += `<div class="question-title">${index + 1}. ${formatTitle(item.title)}（&nbsp;&nbsp;&nbsp;&nbsp;）</div>`;

        // 渲染选项表格
        content += `<table class="options-table">`;
        if (item.subjectType === 0) {
          // 判断题选项横向排列
          content += `<tr><td style="width: 50%;">A．正确</td><td style="width: 50%;">B．错误</td></tr>`;
        } else {
          const opts = [];
          if (item.optionA) opts.push(`A．${item.optionA}`);
          if (item.optionB) opts.push(`B．${item.optionB}`);
          if (item.optionC) opts.push(`C．${item.optionC}`);
          if (item.optionD) opts.push(`D．${item.optionD}`);
          if (item.optionE) opts.push(`E．${item.optionE}`);

          let maxLen = 0;
          opts.forEach(opt => {
            if (opt.length > maxLen) maxLen = opt.length;
          });

          if (maxLen <= 8) {
            // 选项较短，横向一行排开（四列）
            content += `<tr>`;
            opts.forEach(opt => {
              content += `<td style="width: ${Math.floor(100 / opts.length)}%;">${opt}</td>`;
            });
            content += `</tr>`;
          } else if (maxLen <= 18) {
            // 选项中等长度，分两列排版（AB一排，CD一排）
            content += `<tr>`;
            content += `<td style="width: 50%;">${opts[0] || ""}</td>`;
            content += `<td style="width: 50%;">${opts[1] || ""}</td>`;
            content += `</tr>`;
            if (opts.length > 2) {
              content += `<tr>`;
              content += `<td style="width: 50%;">${opts[2] || ""}</td>`;
              content += `<td style="width: 50%;">${opts[3] || ""}</td>`;
              content += `</tr>`;
            }
            if (opts.length > 4) {
              content += `<tr>`;
              content += `<td style="width: 50%;">${opts[4] || ""}</td>`;
              content += `<td style="width: 50%;">&nbsp;</td>`;
              content += `</tr>`;
            }
          } else {
            // 选项很长，每行排一个
            opts.forEach(opt => {
              content += `<tr><td>${opt}</td></tr>`;
            });
          }
        }
        content += `</table>`;
        content += `</div>`;
      });
      return content;
    };

    if (judges.length > 0) {
      htmlContent += renderQuestionList(judges, `${chineseNumbers[sectionIndex - 1]}、判断题（共 ${judges.length} 题，每题 1 分）`);
      sectionIndex++;
    }
    if (radios.length > 0) {
      htmlContent += renderQuestionList(radios, `${chineseNumbers[sectionIndex - 1]}、单选题（共 ${radios.length} 题，每题 1 分）`);
      sectionIndex++;
    }
    if (checkBoxes.length > 0) {
      htmlContent += renderQuestionList(checkBoxes, `${chineseNumbers[sectionIndex - 1]}、多选题（共 ${checkBoxes.length} 题，每题 ${isMinjing.value ? 1 : 2} 分）`);
      sectionIndex++;
    }

    htmlContent += `
</body>
</html>
`;

    const blob = new Blob([htmlContent], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${examName.value || "试卷"}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    ElMessage({
      message: "下载成功！",
      type: "success",
    });
  } catch (error) {
    console.error("download paper failed", error);
    ElMessage({
      message: "下载试卷失败，请检查网络后重试",
      type: "error",
    });
  } finally {
    isDownloading.value = false;
  }
};

// 打印时去掉题干中用于占位的标记（如 X( )）
const formatTitleForPrint = (title = "") => {
  return title
    .replace(/\s*[Xx×]\s*[（(]\s*[)）]?\s*/g, " ")
    .replace(/\s*[（(]\s*[)）]\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// 转换函数
function convertAnswer(answer) {
  // 如果不是数字类型或字符串形式的数字，直接返回原值
  if (isNaN(answer)) {
    return answer;
  }

  // 统一转为字符串
  const str = answer.toString();

  // 遍历每个字符并转换
  return str
    .split("")
    .map((digit) => {
      const num = parseInt(digit, 10);
      if (num >= 0 && num <= 4) {
        return String.fromCharCode(65 + num); // 0→A, 1→B, ..., 4→E
      } else {
        return digit; // 超出范围的数字保持不变
      }
    })
    .join("");
}

// 弹窗取消按钮
const closeModal = () => {
  showConfirmModal.value = false;
  ElMessage({
    message: "交卷已取消，您可以继续作答！",
    type: "info",
  });
};

const isSubmittingExam = ref(false);

// 弹窗确定按钮
const submitExam = async () => {
  // 增加防重提交判断
  if (isSubmitted.value || isSubmittingExam.value) return;
  isSubmittingExam.value = true;

  try {
    let date = new Date();
    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, "0"); // 月份是从0开始的
    let day = String(date.getDate()).padStart(2, "0");
    let hours = String(date.getHours()).padStart(2, "0");
    let minutes = String(date.getMinutes()).padStart(2, "0");
    let seconds = String(date.getSeconds()).padStart(2, "0");

    let obj = {
      sumScore: sumScore.value,
      newTime: `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
      type: route.query.type,
      examName: examName.value, // 改为从响应式变量读取，而不是从 route.query
    };

    // 处理数据
    savaExamObj.subjectAnswerVO = savaExamObj.subjectAnswerVO.map((item) => ({
      ...item,
      answer: convertAnswer(item.answer),
    }));

    savaExamObj.examId = examId.value;
    savaExamObj.startTime = route.query.startTime;
    savaExamObj.endTime = new Date().toISOString();

    // 清除倒计时，防止影响下次考试
    localStorage.removeItem("times");

    if (route.query.type == 1) {
      const res = await saveExamAnswer(savaExamObj);
      if (res.code == 200) {
        obj.score = res.data.score;
        showConfirmModal.value = false;
        // 使用 Pinia store 传递数据
        $Store.examDetailData = obj;
        isSubmitted.value = true; // 提交成功后才更新提交标记
        ElMessage({
          message: "试卷提交成功，即将进入试卷详情!",
          type: "success",
        });
        router.push("/eaxmDetail");
      } else {
        ElMessage({
          message: res.msg || "试卷已经提交过了，不能重复提交！",
          type: "warning",
        });
        router.push("/myGrade");
      }
    } else {
      const res2 = await saveMockAnswer(savaExamObj);
      if (res2.code == 200) {
        showConfirmModal.value = false;
        obj.name = res2.data.updatedBy;
        obj.examTime = res2.data.examTime;
        obj.score = res2.data.score;
        obj.answerId = res2.data.answerId;

        // 使用 Pinia store 传递数据
        $Store.examDetailData = obj;
        isSubmitted.value = true; // 提交成功后才更新提交标记
        ElMessage({
          message: "试卷提交成功，即将进入试卷详情!",
          type: "success",
        });
        router.push("/eaxmDetail");
      } else {
        ElMessage({
          message: res2.msg || "试卷已经提交过了，不能重复提交！",
          type: "warning",
        });
        router.push("/practiceText");
      }
    }
  } catch (error) {
    console.error("Submit exam failed:", error);
    ElMessage({
      message: "提交试卷时发生错误，请稍后重试！",
      type: "error",
    });
  } finally {
    isSubmittingExam.value = false;
  }
};

let sumNum = ref(0);

// 交卷
const submit = async (type = 0, hintText) => {
  sumNum.value = 0;
  saveAns.value.forEach((item) => {
    if (item === false) sumNum.value++;
  });
  if (hintText == "强制交卷") sumNum.value = 0;

  let date = new Date();
  let year = date.getFullYear();
  let month = String(date.getMonth() + 1).padStart(2, "0"); // 月份是从0开始的
  let day = String(date.getDate()).padStart(2, "0");
  let hours = String(date.getHours()).padStart(2, "0");
  let minutes = String(date.getMinutes()).padStart(2, "0");
  let seconds = String(date.getSeconds()).padStart(2, "0");

  let obj = {
    sumScore: sumScore.value,
    newTime: `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`,
    type: route.query.type,
    examName: examName.value, // 改为从响应式变量读取，而不是从 route.query
  };

  // 处理数据
  savaExamObj.subjectAnswerVO = savaExamObj.subjectAnswerVO.map((item) => ({
    ...item,
    answer: convertAnswer(item.answer),
  }));

  if (sumNum.value == 0) {
    // 增加防重提交判断
    if (isSubmitted.value) return;
    isSubmitted.value = true;
    // 如果全部做完就执行这个
    savaExamObj.examId = examId.value;
    savaExamObj.startTime = route.query.startTime;
    savaExamObj.endTime = new Date().toISOString();

    if (route.query.type == 1) {
      const res = await saveExamAnswer(savaExamObj);
      if (res.code == 200) {
        obj.score = res.data.score;

        showConfirmModal.value = false;
        // 使用 Pinia store 传递数据
        $Store.examDetailData = obj;

        router.push("/eaxmDetail");
        ElMessage({
          message: "试卷提交成功，即将进入试卷详情!",
          type: "success",
        });
      } else {
        router.push("/myGrade");
        ElMessage({
          message: "试卷已经提交过了，不能重复提交！",
          type: "warning",
        });
      }
    } else {
      const res2 = await saveMockAnswer(savaExamObj);
      if (res2.code == 200) {
        showConfirmModal.value = false;
        obj.name = res2.data.updatedBy;
        obj.examTime = res2.data.examTime;
        obj.score = res2.data.score;
        obj.answerId = res2.data.answerId;

        // 使用 Pinia store 传递数据
        $Store.examDetailData = obj;
        router.push("/eaxmDetail");
        ElMessage({
          message: "试卷提交成功，即将进入试卷详情!",
          type: "success",
        });
      } else {
        router.push("/practiceText");
        ElMessage({
          message: "试卷已经提交过了，不能重复提交！",
          type: "warning",
        });
      }
    }
  } else {
    // 如果还有题没有做就判断是统一考试还是模拟考试
    if (type) {
      // 打开弹窗
      showConfirmModal.value = true;
    } else {
      showConfirmModal.value = true;
    }
  }
};

onUnmounted(() => {
  savaExamObj.startTime = route.query.startTime;
  clearInterval(countDownInterval.value);
});

// 获取所有题目
const getProblem = async (data) => {
  // 开始加载
  isLoadingQuestion.value = true;

  try {
    let rawQuestion = null;
    // 先检查缓存中是否已有该题
    if (questionCache.has(data)) {
      console.log(`📦 从缓存加载题目 ${data}`);
      rawQuestion = questionCache.get(data);
    } else {
      // 从服务器加载题目
      const res = await getSubjectById({ id: data });
      if (res && res.data) {
        rawQuestion = Array.isArray(res.data) ? res.data[0] : res.data;
        // 存入缓存
        questionCache.set(data, rawQuestion);
        console.log(`✅ 已加载题目 ${data} 并缓存`);
      } else {
        console.error("Failed to load question with id:", data);
        ElMessage({ message: "加载题目失败！", type: "error" });
      }
    }

    if (rawQuestion) {
      // 响应式更新 topicObj，保留响应式代理不变
      for (const key in topicObj) {
        delete topicObj[key];
      }
      Object.assign(topicObj, rawQuestion);
    }
  } catch (error) {
    console.error("Error fetching question:", error);
    ElMessage({ message: "加载题目时发生网络错误！", type: "error" });
  } finally {
    // 加载完成
    isLoadingQuestion.value = false;
  }

  // 整理选项，直接在 getProblem 中处理 optionsAll
  optionsAll.splice(0, optionsAll.length);
  if (topicObj.optionA && topicObj.optionA.trim())
    optionsAll.push("A " + topicObj.optionA);
  if (topicObj.optionB && topicObj.optionB.trim())
    optionsAll.push("B " + topicObj.optionB);
  if (topicObj.optionC && topicObj.optionC.trim())
    optionsAll.push("C " + topicObj.optionC);
  if (topicObj.optionD && topicObj.optionD.trim())
    optionsAll.push("D " + topicObj.optionD);
  if (topicObj.optionE && topicObj.optionE.trim())
    optionsAll.push("E " + topicObj.optionE);

  // 恢复选项状态
  const currentAnswer = saveAns.value[num.value - 1];
  selectedIndex.value = currentAnswer;
  selectValue.value = currentAnswer;

  let selectBox = [];
  if (
    selectValue.value &&
    selectValue.value !== false &&
    typeof selectValue.value === "string" &&
    topicObj.subjectType == 2
  ) {
    selectBox = selectValue.value.split("").map((item) => {
      if (item === "A" || item === 0 || item === "0") return 0;
      if (item === "B" || item === 1 || item === "1") return 1;
      if (item === "C" || item === 2 || item === "2") return 2;
      if (item === "D" || item === 3 || item === "3") return 3;
      if (item === "E" || item === 4 || item === "4") return 4;
      return Number(item);
    });
  }
  selectArr.value = selectBox;

  if (selectedIndex.value !== false) {
    isDisabled.value = true;
    if (selectedIndex.value === 0) radioAns.value = "A";
    else if (selectedIndex.value === 1) radioAns.value = "B";
    else if (selectedIndex.value === 2) radioAns.value = "C";
    else if (selectedIndex.value === 3) radioAns.value = "D";
    else if (selectedIndex.value === 4) radioAns.value = "E";
  } else {
    isDisabled.value = false;
  }

  // 触发预加载下一题
  preloadNextQuestion();
};

/**
 * 预加载下一题 - 在后台异步加载
 * 当用户在看第N题时，自动预加载第N+1题
 */
const preloadNextQuestion = async () => {
  try {
    const nextIndex = num.value; // 下一题的索引
    if (nextIndex < subject.length) {
      const nextQuestionId = subject[nextIndex];

      // 如果缓存中没有下一题，就预加载
      if (!questionCache.has(nextQuestionId)) {
        console.log(`🔄 预加载题目 ${nextQuestionId}...`);
        const res = await getSubjectById({ id: nextQuestionId });
        if (res && res.data) {
          const questionData = Array.isArray(res.data) ? res.data[0] : res.data;
          questionCache.set(nextQuestionId, questionData);
          console.log(`✅ 预加载成功：题目 ${nextQuestionId}`);
        }
      }
    }
  } catch (error) {
    // 预加载失败不影响主流程，静默处理
    console.log(`⚠️ 预加载失败:`, error);
  }
};

const isSubmitted = ref(false); // 确保只提交一次

// 添加 beforeunload 事件监听器
const handleBeforeUnload = (event) => {
  if (!isSubmitted.value) {
    submit(route.query.type, "强制交卷");
  }
};

// 监听键盘事件以阻止刷新及支持 Enter 键切换下一题
const handleKeydown = (event) => {
  if (event.key === "Enter" && !isSubmitted.value) {
    event.preventDefault();
    nextFun();
  }
  if (
    (event.key === "r" && (event.ctrlKey || event.metaKey)) ||
    event.key === "F5"
  ) {
    if (!isSubmitted.value) {
      event.preventDefault(); // 尝试阻止默认行为
      alert("请先提交您的答案！");
    }
  }
};

// 浏览器窗口失去焦点时自动交卷
// const handleBlur = () => {
//   ElMessage({
//     message: "禁止随意切换/关闭/刷新页面，将自动交卷！",
//     type: "warning",
//   });
//   submit(route.query.type, "强制交卷");
// };

// 在组建挂载后开始倒计时
onMounted(async () => {
  // window.addEventListener("beforeunload", handleBeforeUnload);
  window.addEventListener("keydown", handleKeydown);
  // window.addEventListener("blur", handleBlur);

  // 验证倒计时的合法性 - 解决浏览器兼容性问题
  if (isNaN(countDown.value) || countDown.value <= 0) {
    ElMessage({
      message: "考试时间异常，请重新进入考试！",
      type: "error",
    });
    localStorage.removeItem("times");
    // router.push({ name: "onlineExam" });
    return;
  }

  // 从 Pinia Store 获取试卷数据，而不是从 URL query 获取
  const examData = $Store.examPaperData;

  if (!examData) {
    ElMessage({
      message: "试卷数据加载失败，请重新进入考试！",
      type: "error",
    });
    // router.push({ name: "onlineExam" });
    return;
  }

  let newStr = examData.subjectIds.slice(1, -1);
  subject = reactive(newStr.split(",").map((str) => Number(str.trim())));
  examId.value = examData.id;

  examName.value = examData.examName;

  // 只加载第一题，后续题目按需加载（懒加载）
  num.value = 1;
  await getProblem(subject[0]);
  updateTime();
  // 点击某题
  clickTopic();

  // 移除了批量加载所有题目的循环，改为按需加载
});

onBeforeUnmount(() => {
  // window.removeEventListener("beforeunload", handleBeforeUnload);
  window.removeEventListener("keydown", handleKeydown);
  // window.removeEventListener("blur", handleBlur);
});

// 可以点击某题时进行跳转
function clickTopic() {
  let judgeItem = document.querySelectorAll(".judge .items .item");
  let radioItem = document.querySelectorAll(".radio .items .item");
  let checkBoxItem = document.querySelectorAll(".checkBox .items .item");
  let allItems = [].concat(...judgeItem, ...radioItem, ...checkBoxItem);

  allItems.forEach((item, index) => {
    item.addEventListener("click", async () => {
      num.value = index + 1;
      // 清空题目属性，触发加载状态
      for (const key in topicObj) {
        delete topicObj[key];
      }
      await getProblem(subject[index]);
    });
  });
}
</script>

<style lang="scss" scoped>
.textPaper {
  height: 100vh;
  background-color: #fdfdfd;
  padding: 14px 20px;
  overflow-y: scroll;

  .countDown {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #fff;
    height: 64px;
    padding: 0 28px;
    box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.4);
    border-radius: 4px;

    .text {
      display: flex;
      align-items: center;

      p {
        font-size: 18px;
      }

      span {
        color: red;
      }
    }

    .el-button {
      width: 90px;
      height: 36px;
    }
  }

  .answer {
    display: flex;
    min-height: 500px;
    margin-top: 20px;
    margin-bottom: 100px;

    .left {
      width: 350px;
      background-color: #fff;
      box-shadow: 0 0 3px 0 rgba(0, 0, 0, 0.4);
      border-radius: 4px;
      margin-right: 30px;
      padding: 20px;

      .title {
        background: #efefef;
        height: 38px;
        line-height: 38px;
        text-align: center;
        margin: 6px 0 16px 0;
      }

      .items {
        display: flex;
        flex-wrap: wrap;

        .item {
          background-color: #f5f4f7;
          padding: 4px 8px;
          margin: 0 7px 10px 0;
          border-radius: 4px;
          color: #999;
          border: 1px solid #ccc;
          cursor: pointer;
        }
      }
    }

    .right {
      flex: 1;
      background-color: #fff;
      box-shadow: 0 0 3px 0 rgba(0, 0, 0, 0.4);
      border-radius: 4px;
      padding: 28px 20px;

      .title {
        margin-bottom: 28px;
        font-size: 18px;
        line-height: 28px;
      }

      .options {
        .option {
          width: 608px;
          background-color: #fff;
          min-height: 52px;
          box-shadow: 0 0 3px 0 rgba(0, 0, 0, 0.2);
          margin: 0 0 32px 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 16px;
        }

        .selected {
          border: 1px solid #0a93fe;
          color: #0a93fe;
        }

        .ciecle {
          width: 14px;
          height: 14px;
          border: 1px solid #ccc;
          border-radius: 50%;
          margin-right: 8px;
        }

        .circleActive {
          background-color: #1890ff;
          border: none;
        }
      }

      .switchover {
        margin-left: 10px;
      }

      .loading-container {
        margin-bottom: 28px;
        padding: 16px;
      }
    }
  }

  .selecteActive {
    background-color: #e7fbef !important;
    color: #88d09f !important;
    border: 1px solid #88d09f !important;
  }

  .errorActive {
    color: #ee2b2b !important;
    border: 1px solid #ee2b2b !important;
  }

  .active {
    background-color: #fef9e6 !important;
    color: #e7bb6a !important;
    border: 1px solid #e7bb6a !important;
  }

  .exam-container {
    position: relative;
  }

  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
  }

  .tlt {
    text-align: left;
    font-size: 20px;
  }

  .modal-content {
    background-color: #fff;
    padding: 12px;
    border-radius: 8px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
    text-align: center;
    width: 400px;
  }

  .close-btn {
    float: right;
    font-size: 24px;
    cursor: pointer;
    color: #999;
  }

  .warning-icon {
    color: orange;
    margin-right: 8px;
  }

  .modal-buttons {
    margin-top: 34px;
    float: right;
  }

  .btn {
    padding: 6px 20px;
    margin: 0 6px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .confirm-btn {
    background-color: #409eff;
    color: white;
  }

  .cancel-btn {
    background-color: #fff;
    border: 1px solid #ccc;
  }
}

.dialog-footer button:first-child {
  margin-right: 10px;
}

.errorJudeg {
  color: red;
}

.rightJudeg {
  color: #13ce66;
}

.download-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  pointer-events: all;
}

.download-box {
  background: #fff;
  padding: 16px 24px;
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

/* 样式美化 */
#exam-paper {
  display: none;
  padding: 12px 20px;
  font-size: 13px;
  max-width: 780px;
  margin: 0 auto;
  line-height: 1.35;
  background: #fff;
  font-family: "Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif;

  span {
    display: inline-block;
    margin: 0 8px 0 4px;
    font-size: 13px;
    font-weight: 400;
  }

  h3 {
    font-size: 15px;
    margin: 12px 0 6px;
    font-weight: bold;
  }

  h1 {
    font-size: 22px;
    margin-bottom: 12px !important;
    font-weight: bold;
  }

  .blank-line {
    display: inline-block;
    min-width: 60px;
    border-bottom: 1px solid #000;
    vertical-align: baseline;
    margin-left: 6px;
  }

  p {
    font-size: 13px;
  }

  .question-text {
    margin: 6px 0 4px;
    line-height: 1.3;
  }

  .option-row {
    margin: 0 0 4px 0;
    display: block;
  }

  .option-row span {
    margin-right: 16px;
  }
}

#exam-paper section {
  page-break-inside: avoid;
  break-inside: avoid;
  margin: 10px 0 6px;
  padding: 3px 0;
}

@media print {

  /* 保留上下页边距，防止内容贴边 */
  @page {
    margin: 15mm 15mm;
  }

  #exam-paper {
    display: block !important;
    padding: 0 0 16px 0;
    /* 保证底部留 16px 空隙 */
  }

  /* 每道题整块显示，不够放整行则自动换页 */
  #exam-paper section {
    page-break-inside: avoid;
    break-inside: avoid;
    margin: 8mm 0 4mm;
    padding: 0;
  }

  /* 页面底部额外留白 16px */
  #exam-paper::after {
    content: "";
    display: block;
    height: 16px;
  }

  #exam-paper h1 {
    margin-top: 0;
  }
}

/* 打印样式补丁：更大底部空隙 + 防截断 */
@media print {
  @page {
    margin: 22mm 16mm calc(22mm + 28px);
  }

  #exam-paper {
    padding: 0 0 28px 0 !important;
  }

  #exam-paper section {
    page-break-inside: avoid;
    break-inside: avoid;
    page-break-after: auto;
  }

  #exam-paper::after {
    content: "";
    display: block;
    height: 28px;
  }

  html,
  body {
    padding-bottom: 28px !important;
  }
}
</style>
