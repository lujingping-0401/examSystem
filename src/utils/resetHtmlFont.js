// 根据设备宽度计算 html的font-size
function resetHtmlFont() {
    document.documentElement.style.fontSize = screen.width / 10 + 'px'
}
resetHtmlFont()
// 如果窗口大小变化了，则重新计算基础font-Size
window.onresize = resetHtmlFont