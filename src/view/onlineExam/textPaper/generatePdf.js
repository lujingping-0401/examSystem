const puppeteer = require('puppeteer');

(async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    // 假设你的HTML内容是动态生成的，可以通过前端发送请求给后端服务
    // 这里为了演示，直接写入HTML内容
    const htmlContent = `
     <div id="exam-paper">
      <section v-for="(item, index) in examPaper" :key="item.id">
        <h3 v-if="index == 0" style="margin-bottom: 14px">一、判断。</h3>
        <h3 v-if="index == 10" style="margin-bottom: 14px">二、单选题。</h3>
        <h3 v-if="index == 60" style="margin-bottom: 14px">三、多选题。</h3>
        <p style="margin: 12px 0; font-size: 20px">
          {{
            index +
            1 +
            "." +
            " " +
            item.title +
            " (" +
            "&emsp;&emsp;&emsp;" +
            ")"
          }}
        </p>
        <div v-if="item.subjectType === 1 || item.subjectType === 2">
          <span>A、{{ item.optionA }}</span>
          <span>B、{{ item.optionB }}</span>
          <span>C、{{ item.optionC }}</span>
          <span>D、{{ item.optionD }}</span>
          <span v-if="item.optionE">E、{{ item.optionE }}</span>
        </div>
        <div v-else-if="item.subjectType === 0">
          <span>A、正确</span>
          <span>B、正确</span>
        </div>
      </section>
    </div>
  `;

    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    // 设置PDF格式并保存
    await page.pdf({
        path: '试卷.pdf',
        format: 'A4',
        printBackground: true,
    });
    
    await browser.close();
})();