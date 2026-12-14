async page=>{
const btn=name=>page.getByRole('button',{name,exact:true});
const width=()=>page.locator('.ds-selection').evaluate(el=>el.style.width);
await btn('框选裁剪').last().click();
const size=await page.locator('.ds-crop output').innerText();
await btn('恢复原图').click();await btn('应用裁剪').click();
const restored=await width();
await btn('撤销').click();const undo=await width();
await btn('下移').click();
const rows=await page.locator('.ds-row[data-active] .ds-item').allInnerTexts();
return {size,restored,undo,rows:rows.slice(0,2)};
}
