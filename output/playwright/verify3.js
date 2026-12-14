async page=>{
const b=name=>page.getByRole('button',{name,exact:true});
page.setDefaultTimeout(7500);
const name=['card','badge','shikishi','spire'][3];
await page.goto("http://127.0.0.1:5389/3djs/?view="+name);
await b(3===0?'卡片编辑':'编辑').click();
await b('材质').click();await b('镭射').click();await b('背面').click();await b("烫金").click();await b("正面").click();
const flat=page.locator('.wb-flat:visible');const a=await flat.screenshot();await flat.hover();const same=a.equals(await flat.screenshot());
await b("完成编辑").click();await b(3===0?'卡片编辑':'编辑').waitFor();
const area=page.locator(".preview-frame:visible");
await page.mouse.move(490,410);await page.waitForTimeout(1550);const initial=await area.screenshot({path:"front3.png"});await page.mouse.move(680,294,{steps:6});await page.waitForTimeout(600);const next=await area.screenshot({path:"tilt3.png"});await b("翻看背面").first().click();await page.waitForTimeout(1300);await area.screenshot({path:"back3.png"});return {name,same,changed:!initial.equals(next)}}
