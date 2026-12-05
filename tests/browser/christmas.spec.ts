import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("Christmas atmosphere is optional, respects reduced motion and expires", async ({ page }, info) => {
  await page.clock.setFixedTime(new Date("2026-12-10T12:00:00+07:00"));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.getByLabel("Christmas season", { exact: true })).toBeVisible();
  await expect(page.locator(".christmas-snow span")).toHaveCount(60);
  await expect(page.locator(".christmas-lights i")).toHaveCount(20);
  await expect(page.locator(".christmas-flight")).toHaveCount(1);
  await page.getByRole("button", { name: "Animation on", exact: true }).click();
  await expect(page.locator(".christmas-flight")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.screenshot({ path: info.outputPath("christmas-home.png") });
  await page.getByRole("button", { name: "Animation off", exact: true }).click();
  await page.getByRole("button", { name: /Snow on/ }).click();
  await expect(page.locator(".christmas-snow")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: /Snow off/ })).toBeVisible();
  await page.getByRole("button", { name: /Snow off/ }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".christmas-snow")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/photobooth");
  await expect(page.getByLabel("Christmas season", { exact: true })).toBeVisible();
  await expect(page.locator(".christmas-snow")).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2027-01-06T00:00:00+07:00"));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Christmas season", { exact: true })).toHaveCount(0);
});

test("Christmas frames and individual stickers work on mobile and reach the export", async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 664 });
  await page.addInitScript(() => Object.defineProperty(navigator, "canShare", { value: () => false, configurable: true }));
  await page.goto("/photobooth");
  await page.getByRole("button", { name: "3 x 2 layout", exact: true }).click();
  await page.getByRole("button", { name: "Upload photos", exact: true }).click();
  const chooser = page.waitForEvent("filechooser");
  await page.locator("[data-upload-slot]").first().getByRole("button").click();
  await (await chooser).setFiles({ name: "photo.svg", mimeType: "image/svg+xml", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><path fill="#cbb3e4" d="M0 0h600v800H0z"/></svg>') });
  await page.getByRole("button", { name: "Make it yours", exact: true }).click();
  for (const name of ["Classic Christmas", "Santa's Workshop", "Evergreen & Gold", "Stitch Merry Lights", "Lavender Christmas", "Snowy Wishes", "Gingerbread Hugs", "Merry Little Christmas", "Nailong Christmas", "Stitch Christmas"]) {
    const frame = page.getByRole("button", { name: `${name} decorated frame`, exact: true });
    await frame.click();
    await expect(frame).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("[data-sticker-id]")).toHaveCount(6);
  }
  await page.getByRole("button", { name: "Stitch Merry Lights decorated frame", exact: true }).click();
  await page.getByRole("button", { name: "Stickers", exact: true }).click();
  await page.getByRole("button", { name: "Christmas", exact: true }).click();
  await expect(page.locator(".sticker-catalog button")).toHaveCount(24);
  await page.getByRole("button", { name: "Add Christmas gingerbread", exact: true }).click();
  await expect(page.locator("[data-sticker-id]")).toHaveCount(7);
  await page.getByRole("button", { name: "Download options", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "PNG", exact: true }).click();
  const file = await download;
  const bytes = await readFile((await file.path())!);
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(bytes.length).toBeGreaterThan(10_000);
  const gingerbreadPixels = await page.evaluate(async data => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (Math.abs(pixels[i] - 201) < 5 && Math.abs(pixels[i + 1] - 151) < 5 && Math.abs(pixels[i + 2] - 112) < 5 && pixels[i + 3] > 240) count++;
    }
    return count;
  }, bytes.toString("base64"));
  expect(gingerbreadPixels).toBeGreaterThan(100);
  const strip = page.getByTestId("photostrip");
  await strip.evaluate(element => element.scrollIntoView({ block: "start", behavior: "instant" }));
  await strip.screenshot({ path: info.outputPath("christmas-frame.png"), scale: "css" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
