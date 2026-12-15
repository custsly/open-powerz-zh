import { localizeWebError } from "./web";

/** UI messages and hints emitted by the desktop backend. Keep commands and links intact. */
export const errors: Record<string, string> = {
  "both device-info blocks are empty": "引导程序和应用固件的设备信息块均为空。",
  "The meter was unplugged.": "测试仪已拔出。",
  "The firmware update would end a running session.": "升级固件将结束正在运行的会话。",
  "Agree to end it, or keep it running and cancel the update.":
    "可同意结束该会话，或取消升级以保持会话运行。",
  "Something went wrong inside the app.": "应用内部出错。",
  "Close other apps that use the meter, then replug it.":
    "请关闭其他正在使用测试仪的应用，然后重新插拔测试仪。",
  "Close other apps that use the meter, then replug it and try again.":
    "请关闭其他正在使用测试仪的应用，然后重新插拔测试仪并重试。",
  "The system did not allow the app to open the meter.": "系统拒绝了应用访问测试仪的请求。",
  "Close other apps that use the meter (such as the vendor software), then replug it.":
    "请关闭其他正在使用测试仪的应用（如厂商软件），然后重新插拔测试仪。",
  "The meter is busy or in use by another program or driver.":
    "测试仪繁忙，或已被其他程序或驱动占用。",
  "The meter did not answer in time.": "测试仪响应超时。",
  "Check the cable, then replug the meter and try again.": "请检查线缆，然后重新插拔测试仪并重试。",
  "The meter sent a reply the app did not understand.": "应用无法识别测试仪的响应。",
  "Replug the meter and try again; updating its firmware may help.":
    "请重新插拔测试仪后重试。升级测试仪固件或许能解决此问题。",
  "Plug the meter back in.": "请重新连接测试仪。",
  "No meter was found.": "未找到测试仪。",
  "Plug the meter in and try again.": "请连接测试仪后重试。",
  "This action is not available over the current connection.": "当前连接方式不支持此操作。",
  "The meter takes settings changes only over its serial (CDC) port, which could not be used.":
    "只能通过测试仪的串口（CDC）更改设置，当前无法使用该串口。",
  "Close any other program using the meter's serial port and try again.":
    "请关闭其他正在使用测试仪串口的程序后重试。",
  "Talking to the meter failed.": "与测试仪通信失败。",
  "Replug the meter and try again.": "请重新插拔测试仪后重试。",
  "The meter's serial port is in use by another program.": "测试仪的串口正被其他程序占用。",
  "Close that program, then try again.": "请关闭占用串口的程序后重试。",
  "The meter refused to start the PD capture.": "测试仪拒绝启动 PD 抓包。",
  "The meter has not saved its settings since the last change.": "上次更改后，测试仪尚未保存设置。",
  "The logo was written, but the settings could not be read again.":
    "已写入开机画面，但无法重新读取设置。",
  "The meter refused the request.": "测试仪拒绝了请求。",
  "Updating the meter's firmware may help.": "升级测试仪固件或许能解决此问题。",
  "The app refused a request that is not safe.": "应用已拒绝执行不安全的请求。",
  "The meter did not accept the app's sign-in.": "测试仪拒绝了应用的认证请求。",
  "Deleting that would leave more records than one table write can hold.":
    "删除后剩余记录数仍会超出单次写入记录表的上限。",
  "Delete more records at once, or all of them.": "请一次删除更多记录，或删除全部记录。",
  "Read the list again; nothing was retried.": "请重新读取记录列表。应用未自动重试。",
  "Two reads of the meter's settings differ, so nothing was written.":
    "两次读取的测试仪设置不一致，未写入任何内容。",
  "Check the cable, then apply again.": "请检查线缆，然后重新应用设置。",
  "Read the settings again; nothing was retried.": "请重新读取设置。应用未自动重试。",
  "Replug the meter so the app reads it again, then retry.":
    "请重新插拔测试仪，待应用重新读取后再试。",
  "The startup duration was not changed, so the meter keeps its old screen. Try again.":
    "开机画面显示时长未更改，测试仪将沿用原来的开机画面。请重试。",
  "Try the upload again; nothing was retried.": "请重新上传。应用未自动重试。",
  "Try Remove again; nothing was retried.": "请再次点击“移除”。应用未自动重试。",
  "The meter's bootloader was left mid-download.": "测试仪在引导模式下的固件下载未完成。",
  "Unplug the meter, then hold Back while plugging it back in.":
    "请拔下测试仪，然后按住返回键重新插入。",
  "This meter is in bootloader mode. Restart it into the application firmware to connect.":
    "测试仪处于引导模式。请重启并进入应用固件后再连接。",
  "This meter is on an old (2.1-style) bootloader, which the desktop app cannot connect to or update. Unplug the meter and plug it back in (no buttons) to return to the application firmware. An experimental update, tested on one real meter with bootloader 2.1 (a retry after a failed run and a start from the application are not yet verified), is available from the CLI: `powerz firmware flash FILE --i-understand --experimental-old-bootloader`.":
    "测试仪使用旧版引导程序（2.1 系列），桌面版无法连接或升级。请拔下测试仪，不按任何按键重新插入，即可返回应用固件。命令行提供实验性升级方式，已在一台引导程序为 2.1 的实机上测试。升级失败后重试和从应用固件开始升级均未经验证。命令为 `powerz firmware flash FILE --i-understand --experimental-old-bootloader`。",
  "A firmware update is running. Wait for it to finish before using the meter.":
    "正在升级固件。请等待升级完成后再使用测试仪。",
  "A session on this meter is still closing. Wait a moment, then start the update again.":
    "测试仪会话仍在关闭中。请稍后重新开始升级。",
  "A recording is starting on this meter. Wait a moment, then start the update again.":
    "测试仪正在启动数据记录。请稍后重新开始升级。",
  "The update stopped and did not report how it ended.": "升级已停止，未返回最终结果。",
  "No meter is connected.": "未连接测试仪。",
  "No firmware update is running.": "当前没有正在进行的固件升级。",
  "That meter is no longer attached.": "该测试仪已断开。",
  "This meter is already connected. Disconnect it first.": "该测试仪已连接，请先断开连接。",
  "The rate stays at 50 samples/s or less while the trigger panel is open.":
    "打开协议诱骗面板期间，采样率不能高于 50 SPS。",
  "Connect a meter first.": "请先连接测试仪。",
  "A trigger session is already open.": "已有一个协议诱骗会话处于开启状态。",
  "The serial stream uses the meter's serial port; reconnect with the USB queue source to trigger.":
    "串口数据流正在使用测试仪的串口。要进行协议诱骗，请选择 USB 队列数据源重新连接。",
  "No trigger session is open.": "尚未开启协议诱骗会话。",
  "Hold the Back button while plugging the meter in to start it in bootloader mode, then run the update again.":
    "插入测试仪时按住返回键，进入引导模式后重新升级。",
  "the update was not confirmed": "未确认升级",
  "The update was stopped before anything was erased. The meter may be waiting in its bootloader.":
    "升级已在擦除前停止，测试仪可能仍处于引导模式。",
  "Close the trigger session to capture PD traffic.": "请先关闭协议诱骗会话再进行 PD 抓包。",
  "That PD record is not in the opened capture.": "已打开的抓包文件中没有这条 PD 记录。",
  "No folder found to write the record backup to.": "找不到可用于备份记录的文件夹。",
  "The open dialog did not return a file on disk; pick a file on this computer.":
    "打开文件窗口未返回本地文件。请选择这台电脑上的文件。",
  "No recording file is open.": "尚未打开记录文件。",
  "The save dialog did not return a file on disk; pick a folder on this computer.":
    "保存窗口未返回本地文件。请选择这台电脑上的文件夹。",
  "No folder found to write the recording to.": "找不到可用于保存记录的文件夹。",
  "Pick the recording folder again.": "请重新选择记录文件夹。",
  "Only a recording in the app's own folder can be moved.":
    "仅可移动保存在应用专用文件夹内的记录。",
  "The folder dialog did not return a folder on disk; pick one on this computer.":
    "文件夹选择窗口未返回本地文件夹。请选择这台电脑上的文件夹。",
  "Chart images are saved as PNG, SVG or PDF.": "曲线图片可保存为 PNG、SVG 或 PDF 文件。",
  "give exactly one of a logo file and a built-in logo":
    "请选择一个图片文件或一张内置开机画面，不能同时选择。",
  "No logo write is waiting for a settings save.": "当前没有等待保存设置的开机画面写入任务。",
  "Auto-stop needs a current above 0 A.": "自动停止的电流阈值必须大于 0 A。",
  "Auto-stop needs a time above 0 seconds.": "自动停止的持续时间必须大于 0 秒。",
  "The row limit must be at least 1 row.": "最大记录行数不能小于 1。",
  "That is not a file name the app can use.": "应用无法使用此文件名。",
  "The recording folder is not a folder.": "记录保存路径并非文件夹。",
  "The folder for the file does not exist.": "文件所在的文件夹不存在。",
  "The app is not allowed to write the file there.": "应用没有向该位置写入文件的权限。",
  "The disk is full.": "磁盘空间已满。",
  "The file could not be written.": "无法写入文件。",
  "Pick another place to save the file.": "请另选文件保存位置。",
  "The file could not be opened.": "无法打开文件。",
  "This file is still being written by another program. Close that program first.":
    "其他程序仍在写入此文件。请先关闭该程序。",
  "A recording is already running.": "正在记录数据。",
  "Not available with the serial stream; reconnect with the USB queue source.":
    "串口数据流模式下不可用。请使用 USB 队列数据源重新连接。",
  "That PD record is not in the capture.": "抓包数据中没有这条 PD 记录。",
  "No setting was changed.": "未更改任何设置。",
  "That record is not on the meter.": "测试仪中没有这条记录。",
  "That record has no samples.": "这条记录没有采样数据。",
  "The typed confirmation does not match; nothing was deleted.":
    "输入的确认内容不匹配，未删除任何记录。",
  "Changing the rate needs authentication, which the meter refused.":
    "更改采样率需要认证，测试仪拒绝了认证请求。",
  "Stop the recording to change the rate.": "请先停止记录再更改采样率。",
  "That file is being recorded to; pick another name for the export.":
    "正在向该文件写入记录。请使用其他文件名导出。",
  "The meter is not connected.": "未连接测试仪。",
  "Nothing is being recorded.": "当前没有正在进行的数据记录。",
  "The meter is busy. Try again.": "测试仪繁忙，请重试。",
  "On the meter: Settings → startup logo duration → pick a value → save. Don't unplug the meter first.":
    "请在测试仪上依次选择“设置” → “开机画面显示时长” → 选择时长 → 保存。保存前请勿拔下测试仪。",
  "This file holds no readable row.": "文件中没有可读取的数据行。",
  "This file is empty.": "文件为空。",
  "This file's header is not a recorder header.": "文件表头与记录格式不符。",
  "This file is not a text file, so it is not a recording.":
    "文件不是文本格式，无法作为数据记录读取。",
  "The file could not be read.": "无法读取文件。",
  "This file is not a database that can be opened.": "此文件不是可打开的数据库。",
  "This database is not a recording.": "此数据库不包含有效的数据记录。",
  "This database holds too many tables to be a recording.": "数据库包含的表过多，不符合记录格式。",
  "The database could not be read.": "无法读取数据库。",
  "The charger went away. Press Detect.": "充电器已断开，请点击“协议检测”。",
  "This request cannot be remembered.": "此请求无法保存为免确认操作。",
  "A message that can raise VBUS above 5 V needs your confirmation.":
    "此报文可能将 VBUS 升至 5 V 以上，需要确认。",
  "A line that can raise VBUS above 5 V needs your confirmation.":
    "此命令可能将 VBUS 升至 5 V 以上，需要确认。",
  "Reading the cable needs an open PD session. Press a PD offer first.":
    "读取线缆信息需要开启 PD 会话。请先选择一个 PD 档位。",
  "the file is empty, a pdcap header was expected": "文件为空，缺少 pdcap 文件头",
  "the line is not UTF-8 text": "该行不是 UTF-8 文本",
  "`raw` is not hex bytes": "`raw` 不是十六进制字节串",
  "`raw` is not one whole PD record": "`raw` 不是一条完整的 PD 记录",
  "RGBA buffer length does not match its size": "RGBA 缓冲区长度与图像尺寸不匹配",
  "unrecognised logo data": "无法识别开机画面数据",
  "the meter's mode is unknown, so no jump is chosen; nothing was sent":
    "测试仪运行模式未知，未执行模式切换，未发送任何数据",
  "The meter is now in its old (2.1-style) bootloader, supported only experimentally, from the CLI; nothing was sent to it. While it stays there, the update can be retried with the experimental path, tested on one real meter with bootloader 2.1 (a retry after a failed run and a start from the application are not yet verified): `powerz firmware flash FILE --i-understand --experimental-old-bootloader`. Unplug the meter and plug it back in (no buttons) to return to the application firmware. See https://github.com/nesquikm/open-powerz/blob/main/docs/how-to/update-firmware.md#old-bootloader":
    "测试仪已切换到旧版引导程序（2.1 系列），目前仅命令行提供实验性支持。未向其发送任何数据。停留在此模式时，可以通过实验性方式重新尝试升级。此方式仅在一台引导程序为 2.1 的实机上测试过。升级失败后重试和从应用固件开始升级均未经验证。命令为 `powerz firmware flash FILE --i-understand --experimental-old-bootloader`。请拔下测试仪，不按任何按键重新插入，即可返回应用固件。详见 https://github.com/nesquikm/open-powerz/blob/main/docs/how-to/update-firmware.md#old-bootloader",
};

// Match complete backend sentences. Captures (field names, offsets, codes and paths)
// are data, not translation keys. Keep unknown technical details verbatim.
type Rule = readonly [pattern: RegExp, replacement: string];
const messages: Rule[] = [
  // The About panel shows firmware status problems from session/memory.rs.
  [/^recovery CONNECT failed: (.+)$/s, "恢复连接时 CONNECT 命令失败：$1"],
  [
    /^bootloader info block \((0x[\da-fA-F]+)\) not read: (.+)$/s,
    "无法读取引导程序信息块（$1）：$2",
  ],
  [
    /^application info block \((0x[\da-fA-F]+)\) not read: (.+)$/s,
    "无法读取应用固件信息块（$1）：$2",
  ],
  [/^(OTP|UID) block \((0x[\da-fA-F]+)\) not read: (.+)$/s, "无法读取 $1 信息块（$2）：$3"],
  [/^HEAD not read: (.+) \(reply: (.*)\)$/s, "无法读取 HEAD：$1（响应：$2）"],
  [/^HEAD not read: (.+)$/s, "无法读取 HEAD：$1"],
  [
    /^HEAD reply not recognised: field (0x[\da-fA-F]+) \(reply: (.*)\)$/s,
    "无法识别 HEAD 响应，字段值为 $1（响应：$2）",
  ],
  [
    /^Write the udev rule: (`[^`]+`), then run (`[^`]+`) and (`[^`]+`), and replug the meter \(see ([^)]+)\)\.$/,
    "请执行 $1 写入 udev 规则，再依次运行 $2 和 $3，然后重新插拔测试仪。详见 $4",
  ],
  [
    /^The kernel's powerz hwmon driver may be holding the meter\. Unload it with (`[^`]+`), then connect again \(see ([^)]+)\)\.$/,
    "内核的 powerz hwmon 驱动可能占用了测试仪。请运行 $1 卸载驱动，然后重新连接。详见 $2",
  ],
  [
    /^(\d+) samples per second is not supported; pick 2, 10, 50 or 1000\.$/,
    "不支持 $1 SPS 的采样率，请选择 2、10、50 或 1000 SPS。",
  ],
  [
    /^The record list does not match after the delete: (\d+) records as expected, but the entries differ\.$/,
    "删除后记录列表不匹配。记录数量符合预期（$1 条），但记录内容不同。",
  ],
  [
    /^The record list does not match after the delete: the meter lists (\d+) records, expected (\d+)\.$/,
    "删除后记录列表不匹配。测试仪显示 $1 条记录，预期为 $2 条。",
  ],
  [
    /^(?:That setting value is out of range: )?([\w.]+) = (-?\d+) is out of range \((-?\d+)\.\.=(-?\d+)\)\.$/,
    "设置值 $1 = $2 超出允许范围（$3 至 $4）。",
  ],
  [/^That setting value is out of range: (.+)\.$/, "设置值超出允许范围：$1。"],
  [/^The setting ([\w.]+) cannot be changed\.$/, "无法更改设置项 $1。"],
  [
    /^The meter holds ([\w.]+) = (-?\d+), which this app cannot write back\.$/,
    "测试仪当前设置为 $1 = $2，应用无法将该值写回。",
  ],
  [/^Change ([\w.]+) too, then apply again\.$/, "请同时更改 $1，然后重新应用设置。"],
  [
    /^The meter's settings do not match after the change: ([\w.]+) reads (.+), expected (.+)\.$/,
    "更改后测试仪设置不匹配。$1 的回读值为 $2，预期为 $3。",
  ],
  [/^The logo was not written: (.+)\.$/, "未写入开机画面：$1。"],
  [/^Writing the logo stopped at chunk (\d+): (.+)\.$/, "写入开机画面时在数据块 $1 处中止：$2。"],
  [
    /^The logo was written but its flag write failed: (.+)\.$/,
    "开机画面已写入，但标志位写入失败：$1。",
  ],
  [
    /^The logo read back from the meter differs from the one written, at offset (0x[\da-f]+)\.$/i,
    "从测试仪回读的开机画面与写入数据不一致，偏移量为 $1。",
  ],
  [/^Removing the logo failed at the (.+) step: (.+)\.$/, "移除开机画面时在 $1 步骤失败：$2。"],
  [/^Type the file's version, (.+), to confirm the update\.$/, "请输入文件版本号 $1 以确认升级。"],
  [/^The charger refused the request \((.+)\)\.$/, "充电器拒绝了请求（$1）。"],
  [
    /^The backup failed, so nothing was deleted: cannot create (.+)$/,
    "备份失败，未删除任何记录。无法创建 $1",
  ],
  [
    /^The backup failed, so nothing was deleted: cannot write (.+)$/,
    "备份失败，未删除任何记录。无法写入 $1",
  ],
  [/^The backup failed, so nothing was deleted: (.+)$/, "备份失败，未删除任何记录。详细信息：$1"],
  [/^Could not read (.+): (.+)$/, "无法读取 $1：$2"],
];

const fileErrors: Rule[] = [
  [
    /^The file is too large to be a firmware container: (\d+) bytes, at most (\d+) allowed\.$/,
    "固件文件过大，实际为 $1 字节，最大允许 $2 字节。",
  ],
  [
    /^The file is truncated: it ends inside the (.+) at byte (\d+)\.$/,
    "文件不完整，在 $1 的第 $2 字节处中断。",
  ],
  [
    /^The file is not a firmware container: it holds (\d+) header strings, 10 expected\.$/,
    "固件容器格式错误。文件头包含 $1 个字符串，预期为 10 个。",
  ],
  [
    /^The file is corrupt: header string (\d+) has an odd byte length\.$/,
    "文件损坏，文件头中序号为 $1 的字符串字节数为奇数。",
  ],
  [
    /^The file is corrupt: header string (\d+) is not valid UTF-16 text\.$/,
    "文件损坏，文件头中序号为 $1 的字符串不是有效的 UTF-16 文本。",
  ],
  [
    /^The file is not a firmware file: its magic is (.+), "Firmware file" expected\.$/,
    "文件不是有效的固件文件。文件标识为 $1，预期为“Firmware file”。",
  ],
  [
    /^The file is corrupt: its CRC (.+) is not 8 hex digits\.$/,
    "文件损坏，CRC 校验值 $1 不是 8 位十六进制数。",
  ],
  [
    /^The file is corrupt: its size (.+) is not a decimal number\.$/,
    "文件损坏，大小字段 $1 不是十进制数。",
  ],
  [
    /^The file is corrupt: it declares a (\d+)-byte image but holds only (\d+) bytes\.$/,
    "文件损坏，固件镜像标称长度为 $1 字节，实际仅有 $2 字节。",
  ],
  [
    /^The firmware file is for a (.+), but the connected meter is a (.+)\.$/,
    "固件适用于 $1，当前连接的测试仪为 $2。",
  ],
  [/^pixel format code (\d+) is not 4 or 5$/, "像素格式代码 $1 无效，应为 4 或 5"],
  [
    /^logo side (\d+×\d+) is 0 or above the mode's limit$/,
    "开机画面尺寸 $1 包含零值或超出当前模式限制",
  ],
  [/^logo width (\d+) is odd$/, "开机画面宽度 $1 不是偶数"],
  [
    /^pixel byte count (\d+) does not match width × height × bpp = (\d+)$/,
    "像素字节数 $1 与宽度 × 高度 × bpp = $2 不符",
  ],
  [/^info word (0x[\da-f]+) has reserved bits 5–9 set$/i, "信息字 $1 的保留位 5–9 已置位"],
  [
    /^logo blob of (\d+) bytes exceeds 120 016 bytes$/,
    "开机画面数据为 $1 字节，超出 120 016 字节的上限",
  ],
  [/^cannot load image file: (.+)$/, "无法加载图片文件：$1"],
];

const flashErrors: Rule[] = [
  [/^the meter is not in bootloader mode \((.+)\)$/, "测试仪未进入引导模式（$1）"],
  [/^the meter is already in (.+) mode; nothing was sent$/, "测试仪已处于 $1 模式，未发送任何数据"],
  [
    /^work mode error: HEAD field is (0x[\da-f]+), expected (.+)$/i,
    "工作模式错误，HEAD 字段为 $1，预期为 $2",
  ],
  [/^product error: (.+)$/, "产品信息错误：$1"],
  [/^read error: (.+)$/, "读取错误：$1"],
  [/^write error: (.+)$/, "写入错误：$1"],
  [/^erase error: (.+)$/, "擦除错误：$1"],
  [/^download error at write (\d+): (.+)$/, "下载时在第 $1 次写入处出错：$2"],
  [/^verify error: (.+)$/, "校验错误：$1"],
  [/^device error: (.+)$/, "设备错误：$1"],
  [/^interrupted: (.+)$/, "操作中断：$1"],
];

const captureErrors: Rule[] = [
  [/^read failed: (.+)$/, "读取失败：$1"],
  [/^the line is too long \(over (\d+) bytes\)$/, "该行过长，超过 $1 字节"],
  [/^not a pdcap file \(format (.+)\)$/, "不是 pdcap 文件（格式为 $1）"],
  [
    /^format version (\d+) is newer than (\d+), which this app reads$/,
    "文件格式版本为 $1，高于本应用支持的版本 $2",
  ],
  [/^`raw` is (\d+) bytes, a status block is (\d+)$/, "`raw` 长度为 $1 字节，状态块应为 $2 字节"],
  [/^could not read the vendor PD log: (.+)$/, "无法读取厂商 PD 日志：$1"],
];

const imageErrors: Rule[] = [
  [/^the image is not a PNG this app can save \((.+)\)$/, "此 PNG 格式无法保存（$1）"],
  [
    /^the image is (\d+ × \d+) px; width and height must be from (\d+) to (\d+) px$/,
    "当前图片尺寸为 $1 像素，宽度和高度均须在 $2 至 $3 像素之间",
  ],
];

function matchRule(message: string, rules: Rule[]): string | undefined {
  for (const [pattern, replacement] of rules) {
    if (pattern.test(message)) return message.replace(pattern, replacement);
  }
  return undefined;
}

function known(message: string): string | undefined {
  return Object.hasOwn(errors, message) ? errors[message] : undefined;
}

/** Errors may wrap a diagnostic with a filename or a backup directory.
 * Only translate recognised envelopes, never the path or device's raw reply. */
export function localizeError(message: string): string | undefined {
  const exact = known(message);
  if (exact !== undefined) return exact;

  const failed = /^The firmware update failed: (.+)\.$/.exec(message)?.[1];
  if (failed) return `固件升级失败：${known(failed) ?? matchRule(failed, flashErrors) ?? failed}。`;
  const image = /^The image was not saved: (.+)\.$/.exec(message)?.[1];
  if (image) return `图片保存失败：${matchRule(image, imageErrors) ?? image}。`;
  const pd = /^Could not (open the PD capture|import the vendor PD log): (.+)$/.exec(message);
  if (pd?.[2]) {
    const prefix =
      pd[1] === "open the PD capture" ? "无法打开 PD 抓包文件" : "无法导入厂商 PD 日志";
    const line = /^pdcap line (\d+): (.+)$/.exec(pd[2]);
    const detail = line?.[2] ?? pd[2];
    const reason = known(detail) ?? matchRule(detail, captureErrors) ?? detail;
    return line ? `${prefix}：pdcap 第 ${line[1]} 行，${reason}` : `${prefix}：${reason}`;
  }
  const download = /^The backup download failed, so nothing was deleted\. (.+)$/.exec(message)?.[1];
  if (download)
    return `下载备份失败，未删除任何记录。${known(download) ?? matchRule(download, messages) ?? download}`;
  const backup = message.indexOf(" Backup: ");
  if (backup > 0) {
    const problem = message.slice(0, backup);
    const translated = known(problem) ?? matchRule(problem, messages);
    if (translated) return `${translated}备份位置：${message.slice(backup + " Backup: ".length)}`;
  }
  const plain = matchRule(message, messages) ?? matchRule(message, fileErrors);
  if (plain !== undefined) return plain;
  // A firmware or startup logo error can contain a path, including a drive letter.
  const file =
    /^(.+?): ((?:The file |The firmware file |pixel |logo |info word |RGBA |unrecognised logo |cannot load image file: ).+)$/.exec(
      message,
    );
  if (file?.[2]) {
    const translated = known(file[2]) ?? matchRule(file[2], fileErrors);
    if (translated) return `${file[1]}：${translated}`;
  }
  return localizeWebError(message);
}
