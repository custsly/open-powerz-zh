import { expect, test, type Page } from "@playwright/test";
import { DEMO_LOAD, chartSeriesLengths } from "./helpers";

test.use({ locale: "zh-CN", viewport: { width: 1600, height: 900 } });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: true });

async function begin(page: Page) {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await page.getByLabel("设备", { exact: true }).selectOption(DEMO_LOAD);
  await button(page, "连接").click();
  await expect(page.locator(".badge")).toHaveText("采样中");
  await expect(page.locator(".meter-settings")).toContainText("测试仪语言");
}

test("the display language changes live, independently of the meter and its samples", async ({
  page,
}) => {
  await begin(page);
  const labels = page.locator(".readout .primary .label");
  const series = page.locator(".legend .series");
  const stats = page.locator(".stats tbody th");
  await expect(labels).toHaveText(["电压（VBUS）", "电流（IBUS）", "功率", "温度"]);
  await expect(series).toHaveText([
    "电压 (V)",
    "电流 (A)",
    "功率 (W)",
    "D+ (V)",
    "D− (V)",
    "CC1 (V)",
    "CC2 (V)",
  ]);
  await expect(stats).toHaveText(["电压", "电流", "功率"]);
  await button(page, "所有时间").click();
  await expect(button(page, "所有时间")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".stats")).toContainText("容量");
  await expect(page.locator(".stats")).toContainText("能量");
  await expect.poll(async () => (await chartSeriesLengths(page)).vbus).toBeGreaterThan(5);
  const { vbus } = await chartSeriesLengths(page);
  const deviceLanguage = page
    .locator(".meter-settings .row")
    .filter({ hasText: "测试仪语言" })
    .locator(".value");
  const before = await deviceLanguage.innerText();
  await button(page, "关于").click();
  const choice = page.locator("#about select");
  await expect(choice).toHaveValue("system");
  await choice.selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".badge")).toHaveText("Streaming");
  await expect(tab(page, "Meter")).toBeVisible();
  await expect(labels).toHaveText(["VBUS", "IBUS", "Power", "Temp"]);
  await expect(stats).toHaveText(["VBUS", "IBUS", "Power"]);
  await expect(button(page, "Whole session")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".meter-settings")).toContainText("Language");
  await expect.poll(async () => (await chartSeriesLengths(page)).vbus).toBeGreaterThan(vbus);
  await choice.selectOption("zh-CN");
  await expect(page.locator(".badge")).toHaveText("采样中");
  await expect(deviceLanguage).toHaveText(before);
  await expect(tab(page, "实时测量")).toBeVisible();
  await expect(labels).toHaveText(["电压（VBUS）", "电流（IBUS）", "功率", "温度"]);
  await expect(button(page, "所有时间")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("设备", { exact: true })).toHaveValue(DEMO_LOAD);
});

test("an explicit choice survives a cold reload; System restores the OS locale", async ({
  page,
}) => {
  await page.goto("/");
  await button(page, "关于").click();
  await page.getByRole("combobox", { name: "界面语言", exact: true }).selectOption("en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await button(page, "About").click();
  const select = page.getByRole("combobox", { name: "Interface language", exact: true });
  await expect(select).toHaveValue("en");
  await select.selectOption("system");
  await expect(button(page, "关闭关于窗口")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
});

test("technical terms, safety boundaries and controls in every desktop view", async ({ page }) => {
  await begin(page);
  await button(page, "关于").click();
  await page.getByRole("switch", { name: "启用高级固件功能" }).click();
  await button(page, "关闭关于窗口").click();
  await button(page, "编辑").click();
  const settings = page.getByRole("region", { name: "测试仪设置" });
  await expect(settings.getByLabel("测试仪语言")).toBeVisible();
  await expect(settings.getByLabel("测试仪语言").locator("option")).toHaveText(["中文", "英文"]);
  await button(page, "取消").click();
  await tab(page, "PD 协议分析").click();
  await expect(button(page, "开始抓包")).toBeVisible();
  await tab(page, "离线记录").click();
  await expect(button(page, "全部下载")).toBeVisible();
  await tab(page, "开机画面").click();
  await expect(page.locator("#view-logo")).toContainText("开机画面");
  await tab(page, "快充协议").click();
  await expect(button(page, "协议检测")).toBeVisible();
  await tab(page, "固件升级").click();
  await expect(page.locator("#view-firmware")).toContainText("固件文件");
  await button(page, "选择文件…").click();
  await expect(page.locator("#view-firmware")).toContainText("模拟说明：改进 PD 抓包");
  await tab(page, "实时测量").click();
  await expect(page.locator(".badge")).toHaveText("采样中");
});

test("small desktop windows keep the language control accessible", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 560 });
  await begin(page);
  if (!(await button(page, "关于").isVisible())) {
    await page.locator("#top-bar-more").click();
    await page.getByRole("menuitem", { name: "关于" }).click();
  } else await button(page, "关于").click();
  await expect(page.getByLabel("界面语言")).toBeInViewport();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 800);
  await page.keyboard.press("Escape");
  await expect(page.locator("#about")).not.toBeVisible();
});

test("PD table controls use Chinese while decoder output stays in English", async ({ page }) => {
  await begin(page);
  await tab(page, "PD 协议分析").click();
  await button(page, "开始抓包").click();
  const source = page
    .locator('[role="row"][data-kind="message"]')
    .filter({ hasText: "Source_Capabilities" })
    .first();
  for (const name of ["时间", "方向", "摘要"])
    await expect(page.getByRole("columnheader", { name, exact: true })).toBeVisible();
  await expect(source).toContainText("Source_Capabilities: Fixed 5.00 V 3.00 A");
  await button(page, "停止抓包").click();
  await source.click();
  const header = page.getByRole("treeitem", { name: /^Header:/ }).first();
  await expect(header.locator(".name").first()).toHaveAttribute("title", "Header");
  if ((await header.getAttribute("aria-expanded")) === "false")
    await header.locator("button").first().click();
  const tree = page.getByRole("tree");
  await expect(tree).toContainText("Message Type");
  await expect(tree).toContainText("Revision 3.x");
  const pdo = tree.getByRole("treeitem", { name: /^PDO 1:/ }).first();
  if ((await pdo.getAttribute("aria-expanded")) === "false")
    await pdo.locator("button").first().click();
  await expect(tree).toContainText("PDO Type");
  await expect(tree).toContainText("Fixed Supply");

  // The same selected packet, expanded fields and hex bytes survive a language switch.
  const packet = async () => ({
    row: await source.innerText(),
    fields: await tree.innerText(),
    bytes: await page.locator(".details .hex").innerText(),
  });
  const before = await packet();
  await button(page, "关于").click();
  const choice = page.locator("#about select");
  for (const [language, name] of [
    ["en", "Summary"],
    ["zh-CN", "摘要"],
  ] as const) {
    await choice.selectOption(language);
    await expect(page.getByRole("columnheader", { name, exact: true })).toBeVisible();
    expect(await packet()).toEqual(before);
  }
});

test("only the mock meter sees simulated requests and cancelling a warning sends none", async ({
  page,
}) => {
  await page.goto("/?mock=trigger-all");
  await page.getByLabel("设备", { exact: true }).selectOption(DEMO_LOAD);
  await button(page, "连接").click();
  await expect(page.locator(".badge")).toHaveText("采样中");
  await tab(page, "快充协议").click();
  await button(page, "协议检测").click();
  const offer = page
    .getByRole("region", { name: "USB PD", exact: true })
    .getByRole("button", { name: /^9 V/ });
  await expect(offer).toBeVisible();
  const commands = () =>
    page.evaluate(() =>
      (
        window as unknown as { __OPEN_POWERZ_MOCK__: { triggerCommands(): string[] } }
      ).__OPEN_POWERZ_MOCK__.triggerCommands(),
    );
  const before = await commands();
  await offer.click();
  await expect(page.getByRole("dialog")).toContainText("VBUS 升至 9 V");
  await button(page, "取消").click();
  expect(await commands()).toEqual(before);
});
