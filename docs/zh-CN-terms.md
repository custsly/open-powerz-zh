# 简体中文术语说明

本分支以 open-powerz v0.14.2 的功能为准。2026-12-15 查阅了 POWER-Z 官方的 KM003C 中文教程和充电头网的使用记录。术语参考 Windows 上位机的公开资料，未逐项运行 Windows 客户端比对。open-powerz 是独立的开源项目。

## 测量与记录

| 英文 | 本分支用语 | 说明 |
| --- | --- | --- |
| Meter | 测试仪（设备）/ 实时测量（选项卡） | 按界面位置区分设备名称与测量页面。 |
| Meter settings | 测试仪设置 | 这里的语言选项控制测试仪屏幕。应用界面语言单独设置。 |
| VBUS / IBUS | 电压（VBUS）/ 电流（IBUS） | 实时读数保留缩写，曲线图例和统计表用“电压”“电流”。PD 报文表头保留 VBUS、IBUS。 |
| Whole session | 所有时间 | 显示本次测量的完整时间范围。 |
| Sample rate / SPS | 采样率 / 每秒采样次数 | 与界面刷新率分开。 |
| Chart / Ruler | 曲线 / 游标测量 | “游标测量”为本分支译法，用两个游标划定测量区间。 |
| Charge / Energy | 容量（Ah）/ 能量（Wh） | 前者按电流积分，后者按功率积分。注意与充电功率（W）区分。 |
| Recorder / Records | 数据记录 / 离线记录 | 前者把实时读数保存在电脑上，后者由测试仪独立记录。 |
| E.D. | 能量占比（E.D.） | open-powerz 自定义指标，表示截至某个时刻的累计能量占本次测量总能量的百分比。 |

[POWER-Z KM 上位机 3.0 介绍](https://power-z.cn/zh-hans-cn/blogs/power-z-km003c/power-z-km上位机-大版本重构更新-看看有哪些新花样-下-)使用“采样速率”和“采样率”，本分支统一用“采样率”。容量、能量、曲线和数据记录也参照这份介绍。[厂商功能说明](https://power-z.cn/blogs/power-z-km003c/ten%20common%20functions)区分离线记录与上位机记录。另见充电头网的[上位机记录教程](https://www.chongdiantou.com/archives/209938.html)和 [POWER-Z Lab 2.4 使用记录](https://www.chongdiantou.com/archives/1766567125821.html)。

## 协议与设备

| 英文 | 本分支用语 | 参考 |
| --- | --- | --- |
| Trigger | 快充协议（选项卡）/ 协议诱骗（操作） | [上位机 2.3.0 诱骗功能介绍](https://www.power-z.cn/blogs/power-z-km003c/power-z-km003c-新增电脑端诱骗功能) |
| PD analyzer / PD capture | PD 协议分析 / PD 抓包 | [KM003C 常用功能](https://power-z.cn/blogs/power-z-km003c/ten%20common%20functions)、[PD 3.2 AVS 测试教程](https://power-z.cn/zh-hans-cn/blogs/power-z-km003c/e-marke-rtest) |
| PD message | PD 报文 | [PDO 报文读取说明](https://power-z.cn/blogs/power-z-km003c/km003c读取pdo报文的注意事项与操作规范) |
| Cable / E-Marker | 线缆 / 电子标记芯片 | [KM003C 常用功能](https://power-z.cn/blogs/power-z-km003c/ten%20common%20functions)中称“线材检测”。 |
| Startup logo | 开机画面 | [个性化开机画面设置](https://power-z.cn/zh-hans-cn/blogs/power-z-km003c/power-z-km003c个性化开机画面设置) |
| Firmware update | 固件升级 | [厂商固件更新说明](https://www.power-z.cn/blogs/新闻/power-z-km003c-2.0.7) |

PD 协议分析的按钮、表头和帮助使用中文。报文名称、事件、传输方向、摘要和解码字段直接显示原文。例如 `Source_Capabilities: Fixed 5.00 V 3.00 A`、`Header` 和 `Message Type` 在切换界面语言后保持不变。参见[模拟抓包示例](images/pd-zh-CN.png)。

PD 抓包用于观察通信。协议诱骗会向充电器发出请求，可能使 VBUS 电压上升。界面保留 PDO、RDO、SOP、PPS、AVS 等协议缩写和单位符号，方便与报文及测试仪读数对照。术语弹窗根据 [open-powerz 英文释义](../apps/desktop/src/lib/glossary.ts)翻译，协议和数据格式参见[项目协议文档](protocol.md)。
