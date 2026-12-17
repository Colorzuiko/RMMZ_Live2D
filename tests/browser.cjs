const {chromium}=require('playwright')
const fs=require('node:fs')
module.exports=async function withBrowser(task) {
  const executablePath=process.env.CHROME_PATH || [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome','/usr/bin/chromium',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'
  ].find(p=>fs.existsSync(p))
  const browser=await chromium.launch({executablePath,headless:true,args:['--enable-webgl','--ignore-gpu-blocklist',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
  try {
    const page=await browser.newPage({viewport:{width:1360,height:920},locale:'zh-TW'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(18000)
    await task(page)
    if(errors.length) throw Error(errors.join('\n'))
  } finally {await browser.close()}
}
