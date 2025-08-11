// WDP云渲染基础配置
export const wdpConfig = {
    id: "player",
    // 生产环境
    url: "https://dtp-api.51aes.com",
    // test04环境
    // url:"http://dtp-api-test04.51vr.local",
    // 离线部署本地环境
    // url: "http://127.0.0.1:8890/service",

    // 案例order
    // order: "53a7ee82465f16570f6c041f117d9aa2",
    // order: "f8718eb4751bda90233bb234f330bdac",
    order: "e6af27cfeef00f58b44135e6bb14da3b",

    resolution: [parseInt(window.innerWidth), parseInt(window.innerHeight)],
    debugMode: "normal",
    keyboard: {
        normal: false,  //[可选] 键盘事件(wasd方向)开启关闭
        func: false //[可选] 浏览器F1~F12功能键开启关闭
    }
};