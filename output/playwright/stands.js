async page => {
 const menu=page.getByRole('combobox',{name:'底座'});
 const states=[];
 for(const value of ['none','solid','rings','orbit','crest','shadow','glow']){
 await menu.selectOption(value);
 await page.waitForTimeout(260);
 states.push(await menu.inputValue());
 }
 await page.getByRole('button',{name:'翻转卡片'}).click();
 await page.waitForTimeout(1000);
 await page.screenshot({path:'C:/Users/26076/Desktop/3djs/output/playwright/stand-glow.png'});
 return states;
}
