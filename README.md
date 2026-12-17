# RPG Maker MZ 動態立繪插件

在 MZ 的「顯示文字」輸入 `\F1[Actor1_1_happy]`，角色就會帶著笑容出現在對話框上方。接著輸入 `\LDF[1,focused]`，同一個角色會留在原位，換成專注的表情。

> **三位 Actor 僅限用於 RPG Maker 遊戲開發。** 原始角色及美術版權歸軟體開發商及原權利人所有。加工圖集免費提供給持有相應授權的正規使用者，角色美術不適用 MIT。請先閱讀 [素材使用聲明](img/pictures/Live2D/README.md)。
>
> RPG Maker MZ ©Gotcha Gotcha Games Inc./YOJI OJIMA 2020

**[正規使用者下載插件與三位 Actor](https://github.com/Colorzuiko/RMMZ_Live2D/archive/refs/heads/main.zip) · [單獨下載插件 JS](https://raw.githubusercontent.com/Colorzuiko/RMMZ_Live2D/main/js/plugins/Live2DPortrait.js) · [Codex / Antigravity 拆件工作流程](workflow.md)**

![匯入三張加工圖集後，可以切換角色，選擇八個預設表情，複製對話控制碼](docs/preview.png)

這次只收錄 Web UI 的 **8 個預設表情**。三位範例皆沿用各自的原圖角度，沒有新增正面或 45° 版本。插件和預覽頁使用同一套 Canvas 2D 圖層、遮罩與參數，支援呼吸、髮絲擺動、眨眼、循環嘴型和視線。遊戲中不呼叫 AI，也不需要 Cubism SDK。此格式不讀寫 `.moc3`。

## 先免費試跑

1. 持有授權的使用者下載並解壓縮 ZIP，雙擊 `index.html`。也能只下載 [無素材的預覽頁](index.html) 使用程式繪製的示意人偶。
2. 將 `img/pictures/Live2D/` 裡的 **三張 PNG 一起拖入網頁**，或按「匯入貼圖」多選。每位匯入後會執行八次繪圖檢查。未匯入的角色會標示「待匯入」。
3. 點任一角色，再選表情。用「全身／半身／特寫」檢查動作，選好槽位後按「複製」。網頁只在本機讀圖。
4. 想直接在 MZ 試跑，將 ZIP 內的插件及三張貼圖依下節安裝。想換自己的立繪，再依 [四步工作流程](workflow.md) 拆件和校正。

預覽與遊戲都不用輸入 API Key。只有製作新拆件、明確執行 `--send` 時，才會將參考圖上傳到 Google 並可能產生費用。

## 安裝到遊戲

關閉測試遊戲。在 `game.rmmzproject` 同一層放入以下檔案，保留大小寫與路徑。

```text
js/plugins/Live2DPortrait.js
img/pictures/Live2D/Actor1_1.png
img/pictures/Live2D/Actor1_2.png
img/pictures/Live2D/Actor1_4.png
```

每張遊戲貼圖都是 **1834 × 2048** 的十部件圖集。請勿用同名原始全身圖、MZ 半身圖或 `sv_actors` 戰鬥圖替代。從工作流程產生的 `local/game/` 已具備上述目錄結構。若有同名舊版插件，先備份原檔與存檔。本版獨立設定三位 Actor，舊版角色與存檔不會自動轉換。

在 MZ 插件管理器啟用 `Live2DPortrait`，關閉其他會攔截同一組文字控制碼的立繪插件。測試時臉圖留空，將以下三行分別貼進三個「顯示文字」事件。最後加一個插件指令「清空立繪」。

```text
\F1[Actor1_1_happy]\SP[1,ON]天亮了，一起出發吧！\SP[1,OFF]
\F2[Actor1_2_04]\LDF[1,focused]慢一點，橋上好像有人。
\F3[Actor1_4_surprised]\SE[3,mouse]哇！城裡正在放煙火！
```

角色會跨訊息保留，存檔也會記住角色、位置與表情。文字控制碼讀到時才執行。首次載入圖集可能需要時間，想先顯示再開始對話，可提前執行插件指令「顯示立繪」。

## 八個表情

| 編號 | 表情 | 指令名稱 | 演出 |
|---|---|---|---|
| 01 | 預設 | `default` | 原始嘴型與自然待機 |
| 02 | 開心 | `happy` | 眉毛上揚、開口笑 |
| 03 | 專注 | `focused` | 壓低眉毛、收斂嘴角 |
| 04 | 俏皮眨眼 | `amused` | 角色左眼閉起、偏嘴笑 |
| 05 | 困倦 | `sleepy` | 閉眼、微張嘴 |
| 06 | 鼓腮害羞 | `shy` | 臉紅、嘟嘴 |
| 07 | 星芒驚喜 | `surprised` | 星形眼睛、圓嘴 |
| 08 | 得意壞笑 | `smug` | 半瞇眼、單側挑眉 |

`\F1[Actor1_1_02]`、`\F1[Actor1_1_開心]` 和 `\F1[Actor1_1_happy]` 可互換。角色名裡的底線要保留。8 個表情和 8 個畫面槽位各自獨立。

| 常用控制碼 | 作用 |
|---|---|
| `\F1[Actor1_1]`～`\F8[Actor1_4_smug]` | 在槽 1～8 出場。同槽同角色換表情，保留位置與開關。 |
| `\LDF[2,shy]` | 改變槽 2 的表情。 |
| `\SP[1,ON]`、`\SP[1,OFF]` | 開始或停止循環嘴型。說話時會暫時蓋過表情嘴型。 |
| `\BL[1,OFF]`、`\BL[1,ON]` | 關閉或開啟自動眨眼。困倦與單眼表情仍會閉眼。 |
| `\SE[3,mouse]`、`\SE[3,front]` | 視線跟著游標或回正。 |
| `\DE[1]`、`\DE[ALL]` | 收起指定槽或全部立繪。 |

也能用插件指令調整座標、縮放與視線。以下腳本將角色水平中心放在畫面寬度的 25%，上緣偏移 12 px，縮放 105%。視線範圍為 −1 至 1，正值向右、向上。

```js
Live2DPortrait.show(1, "Actor1_1", "happy", 25, 12, 105)
Live2DPortrait.gaze(1, 0.6, 0.1)
Live2DPortrait.face(1, "focused")
```

## 測試與授權

發布前以 MZ 1.10.0 範本在 Chrome 測試三人同場、三位角色各八個表情、文字控制碼、插件指令、換角、清除與存檔還原。另測過六種瀏覽器視窗寬度。圖層對齊和動態接縫仍須目視，部署後請在目標裝置驗證。

程式依 [MIT](LICENSE) 授權。三張加工圖集及展示圖中的美術適用 [素材使用聲明](img/pictures/Live2D/README.md)。原始 RTP、生成中間檔和內嵌貼圖的測試報告不隨本庫散布。使用 RPG Maker 素材前，請查閱 [官方使用條款](https://www.rpgmakerweb.com/eula) 與 [生成式 AI 指引](https://rpgmakerofficial.com/support/faq/guidelines/)。本專案為社群製作的動態立繪插件，與 RPG Maker 及 Live2D 官方無隸屬關係。
