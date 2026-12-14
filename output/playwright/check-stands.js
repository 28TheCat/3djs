async page => {
 const menu=page.getByRole('combobox',{name:'底座'});
 await page.getByRole('button',{name:'显示正面'}).click();
 await page.waitForTimeout(1100);
 for(const [width,height,value] of [[1280,720,'glow'],[375,812,'crest']]){
 await page.setViewportSize({width,height});
 await menu.selectOption(value);
 await page.waitForTimeout(650);
 await page.screenshot({path:'C:/Users/26076/Desktop/3djs/output/playwright/stand-'+value+'.png'});
 }
 await page.setViewportSize({width:1280,height:720});
 await menu.selectOption('shadow');
}
