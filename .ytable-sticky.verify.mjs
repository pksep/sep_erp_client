import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { createRequire } from 'node:module';
import { writeFile, rm } from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const vueRequire=createRequire(require.resolve('vue/package.json'));
const runtimeRequire=createRequire(vueRequire.resolve('@vue/runtime-dom/package.json'));
const { chromium }=require('/home/sherkios/.cache/ms-playwright-go/1.50.1/package');
const entry='.ytable-sticky-entry.mjs';
const stub='.ytable-sticky-modal-stub.mjs';
await writeFile(stub,'export default { render: () => null };');
await writeFile(entry, `
import {createApp,h,ref} from 'vue';
import {createPinia} from 'pinia';
import {createMemoryHistory,createRouter} from 'vue-router';
import Ylibrary from '@pksep/yui';
import '@pksep/yui/styles';
import Equipment from './src/components/ProductionTask/ExecutiveEquipment.vue';
import {IzdType,ProductionOperationType,tablesEnumConfig,WorkStartCalcType} from '@pksep/zod-shared';
const columns=ref(['name','designation','startTime','orderedByProduction','remainingByProductionTask','timeToProduction','prevOperation']);
window.setColumns=values=>columns.value=values;
const items=Array.from({length:60},(_,i)=>({id:i+1,entityId:i+1,type:IzdType.detal,typeLabel:'Деталь',name:'Деталь '+i,productionOperationType:ProductionOperationType.metalworking,designation:'ABC-'+i,dateExecution:'',dateShipment:'',countByProductionTask:2,remaining:1,transferableQuantity:0,parentProductionTaskId:null,timeToPrepare:'1 ч',operation:0,operationArr:[],productionTaskId:i+1,operationPosId:i+1,idxByCurrentEquipment:i+1,workStartCalcType:WorkStartCalcType.automatic,startTime:'',marks:[],executerType:'equipment',executerEntity:{id:1,label:'Станок'}}));
const app=createApp({render:()=>h('div',[h('div',{style:'height:250px'},'Производственные задания'),h('div',{id:'fixture-width',style:'width:600px;margin-left:20px'},[h(Equipment,{items,selectedColumns:new Set(),sortArr:columns.value.map(key=>tablesEnumConfig[key]),totalInfo:{remaining:60,remainingForPt:120,timeToPrepare:60,deficitTime:0},isTourEnabled:false})]),h('div',{style:'height:600px'})])});
app.use(createPinia());app.use(createRouter({history:createMemoryHistory(),routes:[{path:'/',component:{render:()=>null}}]}));app.use(Ylibrary);app.mount('#app');
`);
const server=await createServer({configFile:false,root:process.cwd(),logLevel:'error',plugins:[{name:'hidden-modals',enforce:'pre',resolveId(source,importer){if(importer?.includes('/ExecutiveEquipment.vue')&&source.includes('Modal'))return process.cwd()+'/'+stub;}},vue()],resolve:{extensions:['.mjs','.js','.ts','.jsx','.tsx','.json','.vue'],alias:{'@':process.cwd()+'/src',vue:require.resolve('vue/dist/vue.esm-bundler.js'),...Object.fromEntries(['runtime-core','runtime-dom','reactivity','shared'].map(name=>['@vue/'+name,runtimeRequire.resolve('@vue/'+name+'/dist/'+name+'.esm-bundler.js')]))}},server:{host:'127.0.0.1',port:0},optimizeDeps:{entries:[entry],noDiscovery:false,include:['vue','pinia','vue-router','@pksep/yui','@pksep/zod-shared','@pksep/reqi','lodash','vuedraggable','js-sha256']}});
let browser;
try {
 await server.listen();
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1100,height:700}});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/.ytable-sticky.html',route=>route.fulfill({contentType:'text/html',body:'<div id="app"></div><script type="module" src="/'+entry+'"></script>'}));
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/.ytable-sticky.html',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('.executive-table__horizontal-scroll',{timeout:20000}).catch(async error=>{console.log('ERRORS',errors);console.log('DEBUG',await page.evaluate(()=>{const root=document.querySelector('.executive-table');const table=root?.querySelector('table');const viewport=root?.querySelector('.executive-table__viewport');return {html:root?.outerHTML.slice(0,3500),width:table?.getBoundingClientRect().width,viewportWidth:viewport?.clientWidth,keys:root?Object.keys(root.__vueParentComponent.setupState):[],tableRef:root?.__vueParentComponent.setupState.tableRef?.tagName,yTableExposed:root?.__vueParentComponent.setupState.yTableRef?Object.keys(root.__vueParentComponent.setupState.yTableRef):[]};}));throw error;});
 const measure=()=>page.evaluate(()=>{
  const root=document.querySelector('.executive-table');
  const viewport=root.querySelector('.executive-table__viewport');
  const table=root.querySelector('.table__table');
  const foot=table.querySelector('tfoot');
  const bar=root.querySelector('.executive-table__horizontal-scroll');
  const cols=Array.from(table.querySelectorAll('colgroup > col'));
  let index=0;
  const alignment=Array.from(foot.querySelectorAll('td'),cell=>{
   const start=cols[index].getBoundingClientRect().left;
   index+=cell.colSpan;
   const end=cols[index-1].getBoundingClientRect().right;
   const bounds=cell.getBoundingClientRect();
   return Math.max(Math.abs(start-bounds.left),Math.abs(end-bounds.right));
  });
  return {pageY:window.scrollY,tableCount:root.querySelectorAll('table').length,wrapperCount:root.querySelectorAll('.scroll-wrapper').length,footerInTable:foot.parentElement===table,footPosition:getComputedStyle(foot).position,footBottom:foot.getBoundingClientRect().bottom,barTop:bar?.getBoundingClientRect().top??null,barBottom:bar?.getBoundingClientRect().bottom??null,barLeft:bar?.scrollLeft??0,barMax:bar?bar.scrollWidth-bar.clientWidth:0,offset:parseFloat(root.style.getPropertyValue('--executive-table-scroll-left')),tableX:table.getBoundingClientRect().left,footX:foot.getBoundingClientRect().left,viewportX:viewport.getBoundingClientRect().left,viewportHeight:viewport.clientHeight,tableHeight:table.getBoundingClientRect().height,alignment};
 });
 const verify=async()=>{
  const value=await measure();
  assert.equal(value.tableCount,1);assert.equal(value.wrapperCount,1);assert(value.footerInTable);assert.equal(value.footPosition,'sticky');assert.equal(value.tableX,value.footX);assert(value.alignment.every(error=>error<1));assert(Math.abs(value.barLeft-value.offset)<1);assert(Math.abs(value.footBottom-(value.barTop??700))<1);if(value.barBottom!==null)assert.equal(value.barBottom,700);return value;
 };
 await page.evaluate(()=>window.scrollTo(0,600));
 await page.waitForTimeout(100);
 const initial=await verify();
 assert(initial.viewportHeight>=initial.tableHeight-1);
 for(const left of [100,220,40,260,150,280,0]){
  await page.evaluate(value=>{document.querySelector('.executive-table__horizontal-scroll').scrollLeft=value;},left);
  await page.waitForTimeout(40);
  await verify();
 }
 await page.screenshot({path:'/tmp/avtomativ-ytable-sticky-before-drag.png'});
 const bounds=await page.locator('.executive-table__horizontal-scroll').boundingBox();
 await page.mouse.move(bounds.x+50,bounds.y+bounds.height-6);await page.mouse.down();await page.mouse.move(bounds.x+250,bounds.y+bounds.height-6,{steps:20});await page.mouse.up();
 await page.waitForTimeout(100);
 const dragged=await verify();console.log('DRAG',dragged);
 await page.mouse.move(300,400);await page.mouse.wheel(-120,0);await page.waitForTimeout(100);const wheel=await verify();
 await page.evaluate(()=>window.setColumns(['orderedByProduction','designation','name','remainingByProductionTask','timeToProduction','prevOperation','startTime']));
 await page.waitForTimeout(100);const reordered=await verify();
 await page.evaluate(()=>document.querySelector('#fixture-width').style.width='1000px');
 await page.waitForTimeout(100);const wide=await verify();assert.equal(wide.barTop,null);assert.equal(wide.offset,0);
 await page.evaluate(()=>document.querySelector('#fixture-width').style.width='600px');
 await page.waitForTimeout(100);await verify();
 assert.equal(errors.length,0,errors.join('\n'));
 console.log(JSON.stringify({result:'PASS: real YTable; one table with sticky tfoot, native scrollbar below totals, exact column alignment during fast scrolling, thumb drag, trackpad, reorder and resize',initial,dragged,wheel,reordered,wide},null,2));
} finally {await browser?.close();await server.close();await rm(entry,{force:true});await rm(stub,{force:true});}
