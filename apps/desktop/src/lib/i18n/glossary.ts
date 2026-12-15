import { web } from "./web";

// Section names and explanations from the shared glossary.
// Keep protocol identifiers and measurement units unchanged.
export const glossary: Record<string, string> = {
  ...web,
  "About {0}": "关于{0}",
  "glossary.Settings": "测试仪设置",
  "glossary.Firmware": "固件升级",
  "glossary.E.D.": "能量占比（E.D.）",
  "Meter readout": "实时读数",
  "Live voltage, current and power on the meter's VBUS line, with the data and CC lines.":
    "实时显示测试仪 VBUS 上的电压、电流和功率，以及数据线和 CC 线的电压。",
  "Minimum, average and maximum of each reading, with charge and energy, since the last reset.":
    "显示上次重置以来各项读数的最小值、平均值和最大值，以及累计容量和能量。",
  Chart: "曲线",
  "Voltage, current and power over time. Alt-drag or the wheel zooms; double-click fits the session.":
    "显示电压、电流和功率随时间的变化。按住 Alt 键拖动或滚动滚轮可缩放，双击可查看本次测量的完整曲线。",
  "Two cursors on the chart: the time, charge, energy and averages between them.":
    "在曲线上放置两个游标，查看区间时长、累计容量、能量和各项平均值。",
  "Lines where the run reached each step, such as every 10%, of its total charge or energy.":
    "每累计一定比例的容量或能量，就在曲线上标出对应时刻。例如，步长设为 10% 时，标记会出现在总量的 10%、20% 等位置。",
  "This app's own measure: the energy so far as a percentage of the whole session's.":
    "本软件自定义的能量占比，表示截至当前时刻的累计能量占本次测量总能量的百分比。",
  "open-powerz defines E.D., not a charging spec; an E.D. in other tools may mean something else.":
    "E.D. 由 open-powerz 自行定义，充电规范中没有这项指标。其他软件中的同名指标可能含义不同。",
  "A second plot under the main one, with its own series, on the same time range.":
    "位于主图下方，与主图共用时间范围，可单独选择要显示的曲线。",
  "Captures and decodes the USB Power Delivery messages sent on the CC line.":
    "抓取并解码 CC 线上传输的 USB PD 报文。",
  "Recordings the meter made on its own, which you can read back, export or delete.":
    "查看、导出或删除测试仪独立采集并保存在机内的记录。",
  "Asks the charger for a fast-charge voltage. VBUS can rise above 5 V.":
    "向充电器请求快充电压，VBUS 电压可能升至 5 V 以上。",
  "Only trigger with nothing on the meter's output that cannot take the higher voltage.":
    "请先确认测试仪输出端连接的所有设备都能承受升高后的电压，再进行诱骗。",
  "Asks the cable's e-marker for its maker, current and voltage rating, speed and EPR support.":
    "读取线缆 E-Marker 芯片中的厂商、额定电流、额定电压和传输速率等信息，查看是否支持 EPR。",
  "Sends a raw command line to the meter exactly as typed, such as a PD message for the CC line.":
    "将输入的原始命令逐字发送给测试仪，例如通过 CC 线发送 PD 报文。",
  "A wrong message can make a charger or device misbehave; use it only if you know the protocol.":
    "错误的报文可能导致充电器或设备工作异常。请仅在熟悉协议时使用此功能。",
  "Rewrites the meter's firmware with a new image file.":
    "用新的固件镜像文件覆盖测试仪当前的固件。",
  "Do not unplug the meter while it runs. If an update stops, the meter stays in its boot loader and you can run it again.":
    "升级期间请勿拔下测试仪。若升级中断，测试仪会停留在引导模式，可重新执行升级。",
  "Writes display and sampling settings to the meter, then reads them back to check.":
    "将显示和采样设置写入测试仪，再回读核对。",
  Recorder: "数据记录",
  "Saves the live readings to a CSV file on this computer while it runs.":
    "记录期间将实时读数保存到本机的 CSV 文件。",
  Connections: "连接方式",
  "The ways this page reaches the meter, what each one gives, and which browsers can connect.":
    "了解此页面连接测试仪的方式，以及各连接方式支持的功能和浏览器。",
  "The USB-C power line; its voltage is what the charger delivers.":
    "USB-C 供电线，其电压就是充电器的输出电压。",
  "The current on VBUS through the meter; negative when it flows back from output to input.":
    "流经测试仪 VBUS 的电流。电流从输出端流向输入端时，读数为负。",
  "Samples per second: the meter's sampling rate, 2, 10, 50 or 1000 SPS.":
    "每秒采样次数。测试仪支持的采样率为 2、10、50 或 1000 SPS。",
  "USB Power Delivery: the protocol a charger and device use to agree on power.":
    "USB 供电协议（USB Power Delivery），用于充电器与用电设备之间的供电协商。",
  "Programmable Power Supply: a PD mode where the device asks for a voltage in 20 mV steps and a current limit.":
    "可编程电源（PPS）。在此 PD 模式下，设备可按 20 mV 的步进请求电压，并指定电流上限。",
  "Extended Power Range: PD above 20 V (28, 36, 48 V fixed or AVS), up to 240 W, on 5 A EPR cables only.":
    "扩展功率范围（EPR）。PD 电压可超过 20 V，支持 28、36、48 V 固定档位或 AVS 调压，功率最高 240 W，需使用 5 A EPR 线缆。",
  "Who a PD message is for: the port partner (SOP), the cable plug near the VCONN source (SOP') or the far plug (SOP'').":
    "标识 PD 报文的接收方。SOP 指对端设备，SOP' 指靠近 VCONN 供电端的线缆插头，SOP'' 指另一端插头。",
  "This app's own energy share: the energy since the session began, in percent of its total.":
    "本软件定义的能量占比，即从测量开始到当前时刻的累计能量占本次测量总能量的百分比。",
  "Ampere-hours: the charge through the meter since the last reset, summed by this app from IBUS.":
    "安时，表示上次重置以来流经测试仪的累计容量，由本软件对 IBUS 电流按时间积分得出。",
  "Watt-hours: the energy through the meter since the last reset, summed by this app from power.":
    "瓦时，表示上次重置以来流经测试仪的累计能量，由本软件对功率按时间积分得出。",
  "The USB 2.0 data pair. Chargers also use its voltages to signal fast-charge modes.":
    "USB 2.0 的一对数据线。充电器也会通过这两根线上的电压信号协商快充模式。",
  "The two USB-C configuration channels: they set the plug's orientation and carry PD.":
    "USB-C 的两个配置通道，用于识别插头方向和传输 PD 报文。",
  "Adjustable Voltage Supply: a PD mode where the device asks for a voltage in 100 mV steps (SPR 9-20 V, EPR 15-48 V).":
    "可调电压电源（AVS）。在此 PD 模式下，设备可按 100 mV 的步进请求电压，SPR 范围为 9–20 V，EPR 范围为 15–48 V。",
  "Standard Power Range: PD at up to 20 V and 100 W; more than 3 A needs a 5 A e-marked cable.":
    "标准功率范围（SPR）。PD 电压最高 20 V，功率最高 100 W。电流超过 3 A 时，需使用带 E-Marker 芯片的 5 A 线缆。",
  "Power sent on the spare CC pin to run the chip inside an e-marked cable.":
    "通过空闲的 CC 引脚为线缆内的 E-Marker 芯片供电。",
  "Qualcomm Quick Charge: D+ / D− voltages set VBUS; QC 2.0 picks 5, 9, 12 or 20 V, QC 3.0 moves in 200 mV steps.":
    "高通快充（Quick Charge），通过 D+ / D− 电压信号调节 VBUS 电压。QC 2.0 提供 5、9、12、20 V 档位，QC 3.0 的调压步进为 200 mV。",
  "Universal Fast Charging Specification: a Chinese industry fast-charge standard that talks over the data lines.":
    "融合快充协议（UFCS），中国快充行业标准，通过数据线通信。",
  "Phone makers' fast-charge modes (Samsung AFC, Huawei FCP and SCP), signalled on D+ / D−.":
    "三星的 AFC 和华为的 FCP、SCP 快充协议，均通过 D+ / D− 传输信号。",
  "vivo's fast-charge mode, signalled on the data lines (D+ / D−).":
    "vivo 的快充协议，通过数据线（D+ / D−）传输信号。",
  "Transsion's fast-charge mode (Tecno, Infinix, itel phones), signalled on the data lines (D+ / D−).":
    "传音旗下 Tecno、Infinix、itel 手机使用的快充协议，通过数据线（D+ / D−）传输信号。",
  "Spreadtrum (Unisoc) fast-charge mode, signalled on the data lines (D+ / D−).":
    "展讯（现紫光展锐）的快充协议，通过数据线（D+ / D−）传输信号。",
  "USB Battery Charging 1.2: how a port shows on D+ / D− that it can give up to 1.5 A, more than plain USB.":
    "USB 电池充电规范 1.2。端口通过 D+ / D− 表明可提供最高 1.5 A 的电流，高于普通 USB 端口。",
  "The time between the ruler's two cursors, and the charge and energy that flowed in it.":
    "两个游标之间的时间差，以及该时段内流经测试仪的容量和能量。",
  "A chip in a USB-C cable that reports its maker, current and voltage rating and speed over PD (SOP').":
    "USB-C 线缆中的电子标记芯片，通过 PD 报文（SOP'）报告线缆厂商、额定电流、额定电压和传输速率。",
  "USB vendor ID and product ID: the numbers that name a device's (or a cable's) vendor and product.":
    "USB 厂商 ID 和产品 ID，用于标识设备或线缆的厂商和产品。",
  "Browser features that let a web page talk to a USB device; Chrome and Edge have them, most other browsers do not.":
    "允许网页与 USB 设备通信的浏览器接口。Chrome 和 Edge 支持这些接口，其他大多数浏览器暂不支持。",
};
