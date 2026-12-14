async page=>{
const btn=name=>page.getByRole('button',{name,exact:true});
await btn('多图层制卡').click();
await btn('导出 PNG').waitFor(); await page.waitForFunction(()=>!document.querySelector('.ds-stage')?.inert); await page.locator('.ds-row .ds-upload input').setInputFiles('output/playwright/stack-check.png');
await btn('框选裁剪').last().click({timeout:4000});
const r=await page.locator('.ds-crop-image').boundingBox();
const move=(x,y)=>page.mouse.move(r.x+r.width*x,r.y+r.height*y,{steps:6});
const drag=async(a,b,c,d)=>{await move(a,b);await page.mouse.down();await move(c,d);await page.mouse.up();await page.waitForTimeout(100)};
const size=()=>page.locator('.ds-crop output').innerText();
await drag(.2,.2,.8,.8);
const first=await size();
await drag(.5,.5,.55,.55);
const second=await size();
await drag(.85,.85,.75,.75);
const third=await size();
await btn('应用裁剪').click();
await btn('下移').click(); const top=await page.locator('.ds-row[data-active] .ds-item').first().innerText(); return {top,r,first,second,third,active:await page.locator('.ds-row[data-active=true] .ds-item').innerText(),style:await page.locator('.ds-selection').getAttribute('style')};
}
