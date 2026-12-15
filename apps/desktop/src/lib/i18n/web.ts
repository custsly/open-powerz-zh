import {
  DESKTOP_ONLY_TEXT,
  HID_BASIC_NOTE,
  RELEASES_URL,
  desktopOnlyError,
  hidOnlyBasicText,
} from "../web/features";

// Browser connection, feature availability and device picker help.
export const web: Record<string, string> = {
  "WebUSB gives the full feature set: live readings, PD capture, rates, records and the logo.":
    "WebUSB 支持实时读数、PD 抓包、调整采样率、管理离线记录和设置开机画面等全部测量功能。",
  "HID (Connect over HID…) gives basic readings only, and it works even when another program holds the meter.":
    "选择“通过 HID 连接…”可读取基本数据。即使其他程序正在占用测试仪，仍可使用此方式。",
  "Web Serial is used only for settings changes and the protocol trigger. Chrome asks once for the meter's serial port.":
    "Web Serial 仅用于更改测试仪设置和协议诱骗。Chrome 会提示你选择一次测试仪的串口。",
  "Chrome or Edge can connect to the meter. Safari and Firefox show the demo only.":
    "Chrome 和 Edge 可连接测试仪。Safari 和 Firefox 仅支持演示模式。",
  "Current connection: none yet.": "当前尚未连接。",
  "Current connection: the demo meter.": "当前连接的是模拟设备。",
  "Current connection: HID.": "当前通过 HID 连接。",
  "Current connection: WebUSB.": "当前通过 WebUSB 连接。",
  "Get the desktop app": "下载桌面版",
  "This browser is not supported": "当前浏览器不支持连接测试仪",
  "Connecting a meter needs": "连接测试仪需要",
  "WebUSB or WebHID": "WebUSB 或 WebHID",
  ": open this page in Chrome or Edge, or get the ": "。请用 Chrome 或 Edge 打开本页面，或下载",
  "desktop app": "桌面版",
  ".": "。",
  "The demo meter still works here: pick it in the device list to try the app.":
    "你仍可以在设备列表中选择模拟设备，体验本软件。",
  [DESKTOP_ONLY_TEXT]: "仅限桌面版",
  [desktopOnlyError().message]: `仅限桌面版。请从 ${RELEASES_URL} 下载桌面版。`,
  [HID_BASIC_NOTE]: "HID 仅支持基本读数",
  [hidOnlyBasicText("Rate change")]: "HID 仅支持基本读数，无法更改采样率。",
  [hidOnlyBasicText("Changing the rate")]: "HID 仅支持基本读数，无法更改采样率。",
  [hidOnlyBasicText("Changing the meter's settings")]: "HID 仅支持基本读数，无法更改测试仪设置。",
  [hidOnlyBasicText("The startup logo")]: "HID 仅支持基本读数，无法操作开机画面。",
  [hidOnlyBasicText("Reading the settings")]: "HID 仅支持基本读数，无法读取测试仪设置。",
  [hidOnlyBasicText("Reading the offline records")]: "HID 仅支持基本读数，无法读取离线记录。",
  [hidOnlyBasicText("Deleting offline records")]: "HID 仅支持基本读数，无法删除离线记录。",
  [hidOnlyBasicText("PD capture")]: "HID 仅支持基本读数，无法进行 PD 抓包。",
  "Free the meter's USB interface and connect over WebUSB for this.":
    "请先释放测试仪的 USB 接口，再通过 WebUSB 连接。",

  "The meter is disconnected.": "测试仪已断开连接。",
  "Plug it in and connect again.": "请插入测试仪并重新连接。",
  "This is not a POWER-Z meter.": "所选设备并非 POWER-Z 测试仪。",
  "Pick the KM003C or KM002C.": "请选择 KM003C 或 KM002C。",
  "The meter has no vendor bulk interface.": "测试仪没有厂商专用的 USB 批量传输接口。",
  "Another program is using the meter.": "其他程序正在使用测试仪。",
  "Close other apps that use the meter and connect again.":
    "请关闭占用测试仪的其他应用后重新连接。",
  "The meter could not be opened.": "无法打开测试仪。",
  "This meter is no longer available. Pick it again.": "此测试仪已不可用，请重新选择。",
  "Pick “Connect over HID…” in the device menu for basic readings, or close the other app and connect again.":
    "在设备菜单中选择“通过 HID 连接…”可获取基本读数。也可以关闭占用测试仪的应用后重新连接。",
  "Over HID the meter only answers basic readings (ADC snapshots).":
    "通过 HID 连接时，测试仪仅提供基本读数（ADC 采样快照）。",
  "This browser has no Web Serial: changing settings needs Chrome or Edge on a desktop computer.":
    "当前浏览器不支持 Web Serial。请使用电脑上的 Chrome 或 Edge 更改测试仪设置。",
  "The browser did not open the serial port picker, so nothing was sent. Try again.":
    "浏览器未打开串口选择窗口，未发送任何数据。请重试。",
  "No serial port was chosen, so nothing was sent.": "未选择串口，未发送任何数据。",
  "The meter's serial port sent more data than expected.": "测试仪串口返回的数据量超出预期。",
  "This browser has no Web Serial: protocol triggering needs Chrome or Edge on a desktop computer.":
    "当前浏览器不支持 Web Serial。请使用电脑上的 Chrome 或 Edge 进行协议诱骗。",
  "Protocol triggering needs the page to finish setting itself up.":
    "页面初始化完成后才能进行协议诱骗。",
  "Reload the page once, then try again.": "请刷新页面后再试。",
  "The trigger engine stopped, so the trigger session ended.": "协议诱骗引擎已停止，会话已结束。",
  "Close the trigger panel, then open it again.": "请关闭“快充协议”面板，再重新打开。",
  "The trigger session did not open in time.": "开启协议诱骗会话超时。",
  "Unplug the meter, plug it back in, then try again.": "请重新插拔测试仪后重试。",
  "The trigger session did not close in time.": "关闭协议诱骗会话超时。",
  "Unplug the charger if in doubt, then power-cycle the meter.":
    "若有疑问，请先断开充电器，再将测试仪断电重启。",
  "the serial port went away": "串口已断开",
  "the serial port does not take bytes": "串口无法接收数据",
  "A function cannot be sent to the worker.": "无法将函数发送至工作线程。",
  "No backup folder was chosen, so nothing was deleted.": "未选择备份文件夹，未删除任何记录。",
  "Pick a folder for the backup, then delete again.": "请选择备份文件夹，再重新执行删除操作。",
  "your browser's downloads": "浏览器的下载目录",
  "No recording is running.": "当前没有正在进行的数据记录。",
  "There is no finished recording to save.": "没有已完成的记录可供保存。",
  "The recording read was cancelled.": "已取消读取记录。",
  "This file is not a recording.": "此文件不是数据记录文件。",
  "The .db reader is not available in this browser.": "当前浏览器不支持读取 .db 文件。",
  "The .db writer is not available in this browser.": "当前浏览器不支持写入 .db 文件。",
  "Could not import the vendor PD log.": "无法导入原厂 PD 日志。",
  "Could not open the PD capture.": "无法打开 PD 抓包文件。",
  "no SQLite reader in this browser": "当前浏览器无法读取 SQLite 数据库",
  "Could not import the vendor PD log: could not read the vendor PD log: no SQLite reader in this browser":
    "无法导入原厂 PD 日志。当前浏览器无法读取 SQLite 数据库。",
  "Pick a smaller picture.": "请选择体积更小的图片文件。",
  "That logo file is no longer open in this page. Choose it again.":
    "此页面已关闭开机画面文件，请重新选择。",
};

// Keep the full filename, address and protocol values in browser diagnostics.
const patterns: readonly (readonly [RegExp, string])[] = [
  [
    /^(.+) is larger than 16 MB, which no startup logo needs\.$/,
    "文件 $1 超过开机画面的 16 MB 大小限制。",
  ],
  [
    /^No reply with the request's id after (\d+) re-reads\.$/,
    "重读 $1 次后，仍未收到与请求 ID 匹配的响应。",
  ],
  [/^The memory read at (0x[\da-f]+) ended early\.$/i, "读取存储地址 $1 时提前中断。"],
  [/^PD record (\d+) is no longer in the capture\.$/, "当前抓包中已无第 $1 条 PD 记录。"],
  [
    /^The meter streams at 2, 10, 50 or 1000 SPS, not ([-\d.]+)\.$/,
    "测试仪仅支持 2、10、50 或 1000 SPS 的采样率，不支持 $1 SPS。",
  ],
  [
    /^The rate stays at (\d+) samples\/s or less while the trigger panel is open\.$/,
    "打开快充协议面板期间，采样率不能高于 $1 SPS。",
  ],
  [/^(\w+) is not available in the browser yet\.$/, "网页版暂不支持 $1。"],
  [/^The trigger engine has no (\w+)\.$/, "协议诱骗引擎不支持 $1。"],
];

export function localizeWebError(message: string): string | undefined {
  if (Object.hasOwn(web, message)) return web[message];
  for (const [pattern, replacement] of patterns) {
    if (pattern.test(message)) return message.replace(pattern, replacement);
  }
  return undefined;
}
