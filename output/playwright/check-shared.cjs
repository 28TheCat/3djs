async page => {
 const input=page.locator("dialog input[type=file]");
 await input.setInputFiles("public/shikishi/pink-heart.png");
 const button=page.getByRole("button",{name:"导出 PNG"});
 await button.waitFor({timeout:4000});
 await input.setInputFiles("spire-current.png");
 await page.getByText("spire-current.png",{exact:false}).first().waitFor({timeout:3000});
 const [dl]=await Promise.all([page.waitForEvent("download",{timeout:5000}),button.click()]);
 await dl.saveAs("output/playwright/shared-crop.png");
 return dl.suggestedFilename()
}
