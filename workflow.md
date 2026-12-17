# 從一張立繪到 MZ 對話與 HTML 測試報告

[回到插件與試玩說明](README.md)

本次以 Codex 配合 Gemini Nano Banana 3 處理三張全身圖。一張保留一個角度，拆成十個部件。嘴型、眼睛和眉毛在遊戲中即時組合，切換八個表情不用再付費生圖。使用 Antigravity 也能執行同一批 Node.js 指令。下列實測紀錄來自 Codex。

**三位 Actor 僅限用於 RPG Maker 遊戲開發，原素材版權歸軟體開發商及原權利人所有。** RPG Maker MZ ©Gotcha Gotcha Games Inc./YOJI OJIMA 2020。詳見 [素材使用聲明](img/pictures/Live2D/README.md)。

想先看效果，直接打開 `index.html` 試用示意人偶。持有相應授權的使用者可將 `img/pictures/Live2D/` 的三張圖集一起拖進預覽頁。只想重建報告時，用 Node.js 22.13 以上執行 `npm ci`、`npm run report` 即可，無須金鑰。以下四步適用於製作自己的遊戲貼圖。

## 1　到 Google AI Studio 設定私人 API Key

1. 登入 [Google AI Studio](https://aistudio.google.com/api-keys)，選擇或建立自己的專案，確認金鑰與計費專案相同。
2. 在 Projects 或 API Keys 頁面選 **Set up billing**，依指示連結 Cloud Billing。若專案使用 **Prepay**，在 Billing 購買預付額度。若已採 **Postpay** 或餘額足夠，直接檢查用量與預算。費用依所在地、方案、輸入、輸出與思考用量而異，請先看 [官方計費說明](https://ai.google.dev/gemini-api/docs/billing) 和 [模型價格](https://ai.google.dev/gemini-api/docs/pricing#gemini-nano-banana-3)。
3. 建立專用金鑰並依 [金鑰安全指引](https://ai.google.dev/gemini-api/docs/api-key) 限制用途。將它設為執行拆件指令的本機環境變數 `GEMINI_API_KEY`。不要貼在聊天、遊戲、前端、提交、截圖或公開範例中，也不要讓代理程式印出它。
4. 只上傳有權處理且允許交由該服務處理的圖片。核對 [Gemini 資料使用條款](https://ai.google.dev/gemini-api/terms)、[RPG Maker 條款](https://rpgmakerofficial.com/support/rule/) 和 [AI 使用指引](https://rpgmakerofficial.com/support/faq/guidelines/)。官方素材不得拿來訓練 AI。保留原圖和拆件於本機，請勿連同程式公開散布。

例如在 macOS 的 zsh 終端機輸入下列兩行，貼上金鑰並按 Enter。輸入期間不回顯。後續指令請在同一個終端機執行。

```sh
read -rs 'GEMINI_API_KEY?Gemini API Key: '
export GEMINI_API_KEY
```

Windows PowerShell 7 可用下列指令。若從代理程式啟動終端，請確認子程序能繼承這個環境變數。

```powershell
$env:GEMINI_API_KEY = Read-Host "Gemini API Key" -MaskInput
```

## 2　讓 Codex 或 Antigravity 呼叫 Nano Banana 3 拆件

安裝 Node.js 22.13 以上與 npm。在本專案根目錄執行 `npm ci`。把三張透明 PNG 放入 `RTP/`。若原圖在上一層的 `../RTP/`，macOS 可先執行 `export RTP_DIR=../RTP`，PowerShell 可用 `$env:RTP_DIR = "../RTP"`。

| 圖檔 | 全身原圖 | 臉部裁切框 [左, 上, 邊長] |
|---|---|---|
| `Actor1_1.png` | 406 × 1054 | [36, 0, 224] |
| `Actor1_2.png` | 386 × 1002 | [88, 0, 208] |
| `Actor1_4.png` | 490 × 1026 | [133, 0, 232] |

表內尺寸對應本次使用的全身版。MZ 專案可能有同名半身圖，請核對尺寸。換成自己的角色時，先在 [actors.json](src/actors.json) 改檔名與定位資料，再重建。腳本遇到尺寸不符會停止。

**先試跑，以下三行都不會連線。**

```sh
npm run split -- Actor1_1 all
npm run split -- Actor1_2 all
npm run split -- Actor1_4 all
```

確認計費與圖片後，才執行下列指令。每個 `all` 依序送出 `body` 和 `face` 各一次。也能把 `all` 換成單一組名，先看第一組的品質。三位合計六次請求，預期收到 30 張 PNG。

```sh
npm run split -- Actor1_1 all --send
npm run split -- Actor1_2 all --send
npm run split -- Actor1_4 all --send
npm run inspect
```

[split.cjs](tools/split.cjs) 按 [Google 的圖片生成與圖層拆分文件](https://ai.google.dev/gemini-api/docs/image-generation) 呼叫 `gemini-nano-banana-3`。使用 Interactions API、`Api-Revision: 2026-05-20`、`store:false` 與 `x-goog-api-key`。`store:false` 不等同於服務端完全沒有紀錄。遊戲與 HTML 不含這段請求程式。

| 批次 | 輸入與回傳 | 要檢查的部件 |
|---|---|---|
| `body` | 等比例補透明邊至 9:16，要求 1K 透明圖 | `body` 身體衣裝、`rear` 後髮、`head` 無五官臉底與鼻耳、`fringe` 前髮 |
| `face` | 從原圖裁出臉部，放大至 1024 × 1024 | `brows` 眉、`whites` 眼白、`iris` 虹膜高光、`lashes` 睜眼線、`shut` 閉眼線、`lips` 原嘴型 |

查看 `local/raw/角色名/body-sheet.png` 與 `face-sheet.png`，對照各組的 `reference.png`。先確認圖層名稱、透明背景、順序和原始角度。模型可能畫出額外髮束、把眉毛畫入睫毛層，或將某部件置中。即使張數正確也要目視。

**避免重複計費**　腳本在送出前就建立該組資料夾，已有資料夾時停止，也不自動重試。回傳數目不符會保留 `review_*.png`。先把能辨識的部件改為上表檔名，缺件可手修補齊。遇到逾時先看 AI Studio 用量。確定需要重送才將舊組移到備份位置，單獨重跑該組。成功時的 `receipt.json` 留有模型、回傳數和用量，實際費用以帳務頁為準。

拆件結束後可在 zsh 執行 `unset GEMINI_API_KEY`，PowerShell 執行 `Remove-Item Env:GEMINI_API_KEY`。

## 3　用 AI Agent 校正動態立繪參數

以下文字可交給 Codex 或 Antigravity。先準備好原圖與已拆完的 PNG。

> 讀取 src/actors.json、src/atlas.cjs、src/presets.js、src/puppet.js，以及 local/raw 下的兩張檢視圖。只沿用每張原圖的角度，不生成正面、側面或 45° 新視圖。禁止重送 API 或讀取金鑰。核對眼睛、嘴、頸部支點及瀏海邊界，分開左右眼，讓虹膜受眼白遮罩限制，閉眼時隱藏虹膜。只保留 default、happy、focused、amused、sleepy、shy、surprised、smug。調整後重新打包和建置，逐張檢查八表情與說話、眨眼動態，列出尚需修圖的地方。

| 檔案 | 如何調整 |
|---|---|
| [actors.json](src/actors.json) | 全部座標以原圖左上為原點。`pivot` 為頸部旋轉中心。`eyes` 依畫面左、右記錄 [中心 X, 中心 Y, 寬, 高]。`mouth` 為 [中心 X, 中心 Y, 寬, 弧度]。`angle` 控制眼睛傾角。 |
| [pack.cjs](tools/pack.cjs) | 若部件偏移，角色可加 `"adjust": {"iris": [1, -2, 1]}`，依序為原圖水平位移、垂直位移、縮放倍率。`eraseBrows` 可移除睫毛裡重複的眉毛。`fringeLimit` 與 `neckLimit` 修剪本次回傳的多餘髮束和頸部。重新生圖後依新圖檢查這些修正。 |
| [presets.js](src/presets.js) | 眼睛、眉毛依角色自身的右、左排列。`ParamEyeROpen` 控制畫面左眼。`ParamMouthOpenY` 控制張口，`ParamMouthForm` 控制嘴角。 |
| [puppet.js](src/puppet.js) | 調整呼吸、頭部與頭髮的時間差、視線、星形高光及嘴型。說話採循環動畫，沒有做音訊辨識。 |
| [atlas.cjs](src/atlas.cjs) | 定義十個部件的貼圖矩形與原圖座標。編輯排列後，網頁、插件、貼圖需一起重建。 |

```sh
npm run pack
npm run build
npm test
```

`pack` 從已核對的透明 PNG 建立 `local/game/img/pictures/Live2D/`，一位角色一張圖集。`build` 產生 `index.html` 和 `js/plugins/Live2DPortrait.js`。修改程式或參數即可重跑，不會呼叫 Gemini。只調整個別角色時可執行 `npm run pack -- Actor1_4`。

## 4　輸出離線 HTML 測試報告

```sh
npm run report
```

打開 **`local/測試報告.html`**。它內嵌三張貼圖，雙擊即可離線查看。`local/game/` 同時取得這次建置的插件。缺少的角色圖集會從專案的 `img/pictures/Live2D/` 補入，已打包的本機圖集優先。將裡面的 `js/` 與 `img/` 對應合併到測試專案，再依 [README](README.md) 操作。

- **批次檢查**　確認表格為 24 / 24。網頁會檢查每格的臉部預覽有足夠可見像素，並比較同角色各表情的像素雜湊。這能找出空白或重複畫面，無法判定畫得是否正確。
- **逐張檢查**　切到特寫，先關閉說話和自動眨眼。04 看單眼，05 看閉眼殘影，07 看星芒有沒有超出眼白。再開說話與視線跟隨，檢查嘴巴、下巴、髮根、衣領接縫。全身模式檢查鞋底及配件。
- **實機檢查**　有 MZ 的使用者可再執行下方測試。需安裝 Chrome，或執行 `npx playwright install chromium`。`MZ_DATA` 指向含 `index.html`、`js/rmmz_core.js` 的本機未加密 MZ 範本，`CHROME_PATH` 可自訂 Chrome 執行檔。測試只在瀏覽器內替換資源，不寫回遊戲。

```sh
npm run test:mz
npm run report
npm run test:web
```

`local/validation/` 會產生對話截圖、桌機與手機截圖及 `mz.json`。只有測試過的插件和貼圖與目前檔案雜湊一致時，報告才會附上 MZ 版本。第一次執行 `npm run report` 不需要安裝 MZ。

## 發布前

本庫只將指定的三張加工圖集和展示圖列為素材例外，附上獨立使用聲明。請勿直接以自己的輸出覆蓋後公開。`local/`、`RTP/`、`.env`、個人金鑰、原始回傳、內嵌貼圖報告和 MZ 範本請留在本機。可設定 `RIG_HOME` 將所有本機輸出放在儲存庫之外。
