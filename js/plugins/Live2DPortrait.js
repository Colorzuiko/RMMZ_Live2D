/*:
 * @target MZ
 * @plugindesc [1.0.0] 動態立繪｜三位 Actor・八種表情
 * @author Yamamoto Fukurou
 * @url https://github.com/Colorzuiko/RMMZ_Live2D
 * @requiredAssets img/pictures/Live2D/Actor1_1
 * @requiredAssets img/pictures/Live2D/Actor1_2
 * @requiredAssets img/pictures/Live2D/Actor1_4
 *
 * @command Show
 * @text 顯示立繪
 * @desc 在指定槽放入角色。重新顯示會重設該槽的開關、位置與視線。
 * @arg slot
 * @text 槽位
 * @type number
 * @min 1
 * @max 8
 * @desc 選畫面上的位置。預設 1 在左、2 在右、3 居中。後續操作沿用同一槽。
 * @default 1
 * @arg actor
 * @text 角色
 * @type select
 * @desc 選擇對應的立繪圖集，與資料庫角色編號分開。
 * @option Actor1_1
 * @value Actor1_1
 * @option Actor1_2
 * @value Actor1_2
 * @option Actor1_4
 * @value Actor1_4
 * @default Actor1_1
 * @arg expression
 * @text 表情
 * @type select
 * @desc 同槽換表情請用「切換表情」，保留位置、視線和嘴型開關。
 * @option 01 預設
 * @value default
 * @option 02 開心
 * @value happy
 * @option 03 專注
 * @value focused
 * @option 04 俏皮眨眼
 * @value amused
 * @option 05 困倦
 * @value sleepy
 * @option 06 鼓腮害羞
 * @value shy
 * @option 07 星芒驚喜
 * @value surprised
 * @option 08 得意壞笑
 * @value smug
 * @default default
 * @arg x
 * @text 水平中心（%）
 * @type string
 * @desc 留空時第 1、2、3 槽分別在畫面 24%、76%、50%。
 * @default
 * @arg y
 * @text 頂端位置（px）
 * @type number
 * @min -2048
 * @max 2048
 * @desc 從畫面頂端往下量。數值愈大，角色愈靠下。
 * @default 10
 * @arg scale
 * @text 縮放（%）
 * @type number
 * @min 10
 * @max 300
 * @desc 100 適合半身對話。三人太擠時可試 75，想看全身可試 38。
 * @default 100
 *
 * @command Face
 * @text 切換表情
 * @desc 換掉已出場角色的表情，保留其他設定。
 * @arg slot
 * @text 槽位
 * @type number
 * @min 1
 * @max 8
 * @desc 選畫面上的位置。預設 1 在左、2 在右、3 居中。後續操作沿用同一槽。
 * @default 1
 * @arg expression
 * @text 表情
 * @type select
 * @desc 同槽換表情請用「切換表情」，保留位置、視線和嘴型開關。
 * @option 01 預設
 * @value default
 * @option 02 開心
 * @value happy
 * @option 03 專注
 * @value focused
 * @option 04 俏皮眨眼
 * @value amused
 * @option 05 困倦
 * @value sleepy
 * @option 06 鼓腮害羞
 * @value shy
 * @option 07 星芒驚喜
 * @value surprised
 * @option 08 得意壞笑
 * @value smug
 * @default default
 *
 * @command Talk
 * @text 持續說話
 * @desc 循環嘴型會跨訊息持續。再執行一次並關閉，就會恢復表情嘴型。
 * @arg slot
 * @text 槽位
 * @type number
 * @min 1
 * @max 8
 * @desc 選畫面上的位置。預設 1 在左、2 在右、3 居中。後續操作沿用同一槽。
 * @default 1
 * @arg enabled
 * @text 啟用
 * @type boolean
 * @default true
 *
 * @command Blink
 * @text 自動眨眼
 * @desc 控制自動眨眼。困倦和俏皮眨眼本身的閉眼仍會保留。
 * @arg slot
 * @text 槽位
 * @type number
 * @min 1
 * @max 8
 * @desc 選畫面上的位置。預設 1 在左、2 在右、3 居中。後續操作沿用同一槽。
 * @default 1
 * @arg enabled
 * @text 啟用
 * @type boolean
 * @default true
 *
 * @command Gaze
 * @text 設定視線
 * @desc 先顯示立繪，再設定固定視線。水平、垂直都填 0 可取消跟隨並回正。
 * @arg slot
 * @text 槽位
 * @type number
 * @min 1
 * @max 8
 * @desc 選畫面上的位置。預設 1 在左、2 在右、3 居中。後續操作沿用同一槽。
 * @default 1
 * @arg x
 * @text 左右（右為正）
 * @type number
 * @min -1
 * @max 1
 * @decimals 2
 * @default 0
 * @arg y
 * @text 上下（上為正）
 * @type number
 * @min -1
 * @max 1
 * @decimals 2
 * @default 0
 *
 * @command Hide
 * @text 收起立繪
 * @desc 只收起所選槽位，其他角色繼續顯示。
 * @arg slot
 * @text 槽位
 * @type number
 * @min 1
 * @max 8
 * @desc 選畫面上的位置。預設 1 在左、2 在右、3 居中。後續操作沿用同一槽。
 * @default 1
 *
 * @command Clear
 * @text 清空立繪
 * @desc 收起所有立繪。放在最後一條顯示文字之後，讓玩家讀完再退場。
 *
 * @help
 * 【第一次使用】
 * 把三張圖集放到 img/pictures/Live2D/，啟用本插件並重開測試遊戲。
 * 本插件在事件中操作，不用設定全域參數。請關閉共用相同控制碼的插件。
 * 在同一個 NPC 的事件內容中，依序新增以下三條指令。
 * 1. 第 3 頁 → 插件指令 → Live2DPortrait → 顯示立繪。
 *    槽 1、Actor1_1、開心，其餘欄位保留預設。
 * 2. 第 1 頁 → 顯示文字。臉圖留空，輸入「一起出發吧！」。
 * 3. 第 3 頁 → 插件指令 → Live2DPortrait → 清空立繪。
 * 進入遊戲和 NPC 對話。按確定讀完後，左邊的角色就會消失。
 *
 * 【直接在顯示文字使用】
 * 以下每一行各放進一條「顯示文字」，最後再加「清空立繪」。
 * \F1[Actor1_1_happy]\SP[1,ON]天亮了，一起出發吧！\SP[1,OFF]
 * \F2[Actor1_2_04]\LDF[1,focused]慢一點，橋上好像有人。
 * \F3[Actor1_4_surprised]\SE[3,mouse]哇！城裡正在放煙火！
 * \DE[3]\LDF[2,smug]快走，別錯過了！
 * F1 的 1 是槽位。Actor1_1 是檔名。happy 是表情。
 * 槽位 1～8 的預設水平中心依序為 24、76、50、38、62、12、88、50%。
 * 同槽同角色只換表情。另一位角色放到同一槽會替換前一位。
 * \LDF[1,focused] 同槽換表情，保留原位置。
 * \SP[1,ON]台詞\SP[1,OFF] 只在這段文字期間循環嘴型。
 * \BL[1,OFF] 停止自動眨眼。\BL[1,ON] 恢復。
 * \SE[1,mouse] 視線跟隨游標。\SE[1,front] 回正。
 * \DE[1] 收起第一槽。\DE[ALL] 讀到時立即清空。
 * 立繪會跨訊息和存檔保留。退場請明確使用收起或清空。
 *
 * 【表情】可用編號、英文或中文名稱
 * 01  default  預設
 * 02  happy  開心
 * 03  focused  專注
 * 04  amused  俏皮眨眼
 * 05  sleepy  困倦
 * 06  shy  鼓腮害羞
 * 07  surprised  星芒驚喜
 * 08  smug  得意壞笑
 * 圖文操作教學請開啟下載包的 docs/guide.html。
 *
 * 三位 Actor 範例僅供正規使用者用於 RPG Maker 遊戲開發，角色素材不適用 MIT。
 * 原始角色與美術版權歸軟體開發商及原權利人所有。
 * RPG Maker MZ ©Gotcha Gotcha Games Inc./YOJI OJIMA 2020
 * MIT License © 2026 Yamamoto Fukurou。素材授權另計。
 */
/*
MIT License

Copyright (c) 2026 Yamamoto Fukurou

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // src/atlas.cjs
  var require_atlas = __commonJS({
    "src/atlas.cjs"(exports, module) {
      var width2 = 1834;
      var height2 = 2048;
      var regions2 = {
        body: [0, 0, 810, 1440],
        head: [0, 1440, 512, 512],
        rear: [810, 0, 512, 512],
        fringe: [1322, 0, 512, 512],
        brows: [810, 512, 512, 512],
        whites: [1322, 512, 512, 512],
        iris: [810, 1024, 512, 512],
        lashes: [1322, 1024, 512, 512],
        shut: [810, 1536, 512, 512],
        lips: [1322, 1536, 512, 512]
      };
      function frame2(a, part) {
        const [x, y, size] = a.crop;
        if (part === "body") return [(a.width - a.height * 9 / 16) / 2, 0, a.height * 9 / 16, a.height];
        if (part === "rear" || part === "fringe") return [x - size * 0.6, y, 2.2 * size, 2.2 * size];
        return [x, y, size, size];
      }
      module.exports = { regions: regions2, frame: frame2, width: width2, height: height2 };
    }
  });

  // src/actors.json
  var actors_default = [
    {
      id: "actor1_1",
      name: "Actor1_1",
      width: 406,
      height: 1054,
      crop: [36, 0, 224],
      pivot: [161, 181],
      eyes: [[120, 130, 22, 22], [173, 128, 33, 24]],
      mouth: [150, 169, 29, -0.055],
      angle: -0.042,
      color: "#507ccb",
      eraseBrows: true
    },
    {
      id: "actor1_2",
      name: "Actor1_2",
      width: 386,
      height: 1002,
      crop: [88, 0, 208],
      pivot: [189, 157],
      eyes: [[157, 107, 22, 22], [209, 105, 31, 24]],
      mouth: [185, 144, 25, -0.015],
      angle: -0.04,
      color: "#b85276"
    },
    {
      id: "actor1_4",
      name: "Actor1_4",
      width: 490,
      height: 1026,
      crop: [133, 0, 232],
      pivot: [260, 189],
      eyes: [[213, 146, 25, 16], [262, 131, 31, 17]],
      mouth: [249, 176, 31, -0.25],
      angle: -0.292,
      color: "#467e70",
      fringeLimit: [[0, 156], [192, 156], [204, 162], [208, 148], [236, 149], [245, 135], [269, 135], [284, 128], [294, 121], [314, 128], [320, 110], [490, 110]],
      neckLimit: 199
    }
  ];

  // src/presets.js
  var presets = [
    ["default", "預設", [1, 1], [0, 0], 0, 0, 0, 0, 0, 0],
    ["happy", "開心", [0.88, 0.88], [0.55, 0.55], 0.16, 0.78, 1, 0, 0.54, 0.12],
    ["focused", "專注", [0.76, 0.76], [-0.42, -0.42], -0.66, 0, -0.6, 0, 0, 0],
    ["amused", "俏皮眨眼", [1, 0], [0.28, 0.52], 0.14, 0.44, 0.86, 0.32, 0.48, 0.14],
    ["sleepy", "困倦", [0, 0], [-0.25, -0.25], 0.36, 0.22, -0.3, 0, 0.25, 0],
    ["shy", "鼓腮害羞", [0.89, 0.89], [0.16, 0.16], 0.63, 0.09, -0.82, -0.14, 1, 0],
    ["surprised", "星芒驚喜", [1.15, 1.15], [0.95, 0.95], 0.3, 0.97, -0.2, 0, 0.43, 1],
    ["smug", "得意壞笑", [0.63, 0.75], [-0.31, 0.47], -0.19, 0, 0.82, 0.78, 0.17, 0]
  ].map(([id, name, eye, brow, angle, open, form, shift, blush, star]) => ({
    id,
    name,
    params: {
      ParamEyeROpen: eye[0],
      ParamEyeLOpen: eye[1],
      ParamEyeStarry: star,
      ParamBrowRY: brow[0],
      ParamBrowLY: brow[1],
      ParamBrowAngle: angle,
      ParamMouthOpenY: open,
      ParamMouthForm: form,
      ParamMouthX: shift,
      ParamCheek: blush,
      ParamCheekPuff: id === "shy" ? 0.9 : 0
    }
  }));
  function resolveFace(value = "default") {
    const key = String(value).trim().toLowerCase();
    return /^0?[1-8]$/.test(key) ? presets[Number(key) - 1] : presets.find((p) => p.id === key || p.name === key);
  }

  // src/puppet.js
  var import_atlas = __toESM(require_atlas());
  var clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  var tau = 2 * Math.PI;
  function pose(preset, t = 0, options = {}) {
    const p = { ...preset.params };
    const phase = t % 3.85;
    const blink = options.blink === false ? 1 : clamp((Math.abs(phase - 2.62) - 0.022) / 0.083, 0, 1);
    p.ParamEyeLOpen *= blink;
    p.ParamEyeROpen *= blink;
    if (options.talk) p.ParamMouthOpenY = 0.08 + 0.72 * Math.pow(Math.sin(14 * t), 2) * (0.7 + 0.3 * Math.cos(5 * t));
    p.ParamEyeBallX = clamp(options.x || 0, -1, 1);
    p.ParamEyeBallY = clamp(options.y || 0, -1, 1);
    const clock = options.idle === false ? 0 : t;
    p.ParamBreath = Math.sin(clock * tau / 3.85);
    p.ParamAngleZ = 0.024 * Math.sin(1.16 * clock) + 0.01 * Math.sin(0.78 * clock);
    p.ParamAngleX = 1.55 * Math.sin(1.42 * clock) + 1.7 * p.ParamEyeBallX;
    p.ParamAngleY = 1.2 * Math.sin(1.6 * clock) - 1.2 * p.ParamEyeBallY;
    p.ParamHair = 0.013 * Math.sin(1.16 * clock - 0.44) + 4e-3 * Math.sin(2.14 * clock);
    return p;
  }
  function pivot(ctx, x, y, r, sx = 1, sy = 1) {
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.scale(sx, sy);
    ctx.translate(-x, -y);
  }
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  var Puppet = class {
    constructor(actor, image) {
      if (image.width !== import_atlas.width || image.height !== import_atlas.height) throw Error(actor.name + " 需要 " + import_atlas.width + " × " + import_atlas.height + " 的打包貼圖");
      this.a = actor;
      this.image = image;
      this.dest = Object.fromEntries(Object.keys(import_atlas.regions).map((k) => [k, (0, import_atlas.frame)(actor, k)]));
      this.patch = canvas(192, 144);
      this.ink = this.patch.getContext("2d");
    }
    layer(ctx, name) {
      ctx.drawImage(this.image, ...import_atlas.regions[name], ...this.dest[name]);
    }
    eye(ctx, p, i) {
      const [x, y, w, h] = this.a.eyes[i], side = i ? "L" : "R";
      const k = p["ParamEye" + side + "Open"], sign = i ? 1 : -1;
      const mid = (this.a.eyes[0][0] + this.a.eyes[1][0]) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(i ? mid : mid - 100, y - 56, 100, 100);
      ctx.clip();
      ctx.save();
      ctx.translate(0, -6 * p["ParamBrow" + side + "Y"]);
      pivot(ctx, x, y - h * 0.8, -sign * 0.37 * p.ParamBrowAngle);
      this.layer(ctx, "brows");
      ctx.restore();
      if (k < 0.11) {
        this.layer(ctx, "shut");
      } else {
        ctx.save();
        ctx.translate(x, y + h * 0.07);
        ctx.rotate(this.a.angle);
        ctx.scale(1, k);
        ctx.rotate(-this.a.angle);
        ctx.translate(-x, -y - h * 0.07);
        this.layer(ctx, "whites");
        const ink = this.ink;
        ink.setTransform(1, 0, 0, 1, 0, 0);
        ink.clearRect(0, 0, 192, 144);
        ink.setTransform(3, 0, 0, 3, 96 - 3 * x, 72 - 3 * y);
        ink.save();
        ink.translate(w * 0.125 * p.ParamEyeBallX, -h * 0.115 * p.ParamEyeBallY);
        this.layer(ink, "iris");
        if (p.ParamEyeStarry > 0.01) {
          ink.translate(x, y);
          ink.globalAlpha = p.ParamEyeStarry;
          ink.fillStyle = "#fff7b2";
          ink.beginPath();
          for (let j = 0; j < 8; j++) {
            const r = h * (j % 2 ? 0.115 : 0.42);
            ink.lineTo(Math.cos(j * Math.PI / 4) * r, Math.sin(j * Math.PI / 4) * r);
          }
          ink.closePath();
          ink.fill();
        }
        ink.restore();
        ink.globalCompositeOperation = "destination-in";
        this.layer(ink, "whites");
        ink.globalCompositeOperation = "source-over";
        ctx.drawImage(this.patch, x - 32, y - 24, 64, 48);
        this.layer(ctx, "lashes");
        ctx.restore();
      }
      ctx.restore();
    }
    mouth(ctx, p, face) {
      const [x, y, w, tilt] = this.a.mouth;
      const open = p.ParamMouthOpenY, smile = p.ParamMouthForm;
      if (open < 0.04 && face.id === "default") return this.layer(ctx, "lips");
      ctx.save();
      ctx.translate(x + 4 * p.ParamMouthX, y);
      ctx.rotate(tilt - p.ParamMouthX * 0.17);
      const round = face.id === "surprised" || face.id === "sleepy";
      const r = w * (round ? 0.21 : face.id === "shy" ? 0.26 : 0.45 + smile * 0.077);
      const lift = round ? 0 : smile * 3.8;
      const gap = open * (round ? 17 : 13);
      ctx.beginPath();
      ctx.moveTo(-r, -lift);
      ctx.bezierCurveTo(-r * 0.6, lift - gap * 0.52, r * 0.6, lift - gap * 0.52, r, -lift);
      ctx.lineCap = "round";
      ctx.strokeStyle = "#84393a";
      ctx.lineWidth = 1.38;
      if (open > 0.05) {
        ctx.bezierCurveTo(r * 0.56, lift + gap * 1.03, -r * 0.56, lift + gap * 1.03, -r, -lift);
        ctx.closePath();
        ctx.fillStyle = "#822d3b";
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = "#f48483";
        ctx.beginPath();
        ctx.ellipse(0, lift + gap * 0.73, r * 0.91, gap * 0.46, 0, 0, tau);
        ctx.fill();
        if (smile > 0.25 && gap > 3) {
          ctx.fillStyle = "#fff5ea";
          ctx.fillRect(-r, -gap, r * 2, gap * 0.79 + lift * 0.6);
        }
        ctx.restore();
      } else ctx.stroke();
      ctx.restore();
    }
    draw(ctx, preset = presets[0], p = pose(preset)) {
      const a = this.a, [nx, ny] = a.pivot;
      ctx.save();
      pivot(ctx, nx, a.height, 0, 1, 1 + 34e-4 * p.ParamBreath);
      const head = () => {
        ctx.translate(p.ParamAngleX, p.ParamAngleY);
        pivot(ctx, nx, ny, p.ParamAngleZ);
      };
      ctx.save();
      head();
      pivot(ctx, nx, ny * 0.46, p.ParamHair);
      this.layer(ctx, "rear");
      ctx.restore();
      this.layer(ctx, "body");
      head();
      ctx.save();
      pivot(ctx, nx, ny, 0, 1 + p.ParamCheekPuff * 0.045, 1);
      this.layer(ctx, "head");
      ctx.restore();
      if (p.ParamCheek > 0.01) for (const [x, y, , h] of a.eyes) {
        const ink = this.ink;
        ink.setTransform(1, 0, 0, 1, 0, 0);
        ink.clearRect(0, 0, 192, 144);
        ink.setTransform(3, 0, 0, 3, 96 - 3 * x, 72 - 3 * (y + h * 0.77));
        ink.save();
        ink.translate(x + (nx - x) * 0.12, y + h * 0.77);
        ink.rotate(a.angle);
        ink.scale(1, 0.52);
        const g = ink.createRadialGradient(0, 0, 0, 0, 0, 17);
        g.addColorStop(0, "rgba(243,72,86," + p.ParamCheek * 0.63 + ")");
        g.addColorStop(1, "rgba(243,72,86,0)");
        ink.fillStyle = g;
        ink.fillRect(-17, -17, 34, 34);
        ink.restore();
        ink.globalCompositeOperation = "destination-in";
        this.layer(ink, "head");
        ink.globalCompositeOperation = "source-over";
        ctx.drawImage(this.patch, x - 32, y + h * 0.77 - 24, 64, 48);
      }
      this.eye(ctx, p, 0);
      this.eye(ctx, p, 1);
      this.mouth(ctx, p, preset);
      pivot(ctx, nx, ny * 0.36, -p.ParamHair * 0.84);
      this.layer(ctx, "fringe");
      ctx.restore();
    }
  };

  // src/plugin.js
  var plugin = "Live2DPortrait";
  var getActor = (name) => actors_default.find((a) => a.id === String(name).trim().toLowerCase());
  var getSlot = (n) => Number.isInteger(+n) && +n >= 1 && +n <= 8;
  var clamp2 = (n, min, max) => Math.max(min, Math.min(max, n));
  var state = () => $gameScreen._portraitLab ||= {};
  var slots = [24, 76, 50, 38, 62, 12, 88, 50];
  var api = {
    characters: () => actors_default.map((a) => a.name),
    expressions: () => presets.map(({ id, name }) => ({ id, name })),
    show(slot, name, face = "default", x = slots[slot - 1], y = 10, scale = 100) {
      const actor = getActor(name), expr = resolveFace(face);
      if (!getSlot(slot) || !actor || !expr || ![+x, +y, +scale].every(Number.isFinite)) return false;
      state()[+slot] = { actor: actor.id, face: expr.id, x: +x, y: +y, scale: clamp2(+scale, 10, 300), blink: true, talk: false, gx: 0, gy: 0 };
      return true;
    },
    face(slot, face) {
      const expr = resolveFace(face);
      if (!getSlot(slot) || !state()[+slot] || !expr) return false;
      state()[+slot].face = expr.id;
      return true;
    },
    talk(slot, on) {
      if (!getSlot(slot) || !state()[+slot]) return false;
      state()[+slot].talk = on === true || on === "true";
      return true;
    },
    blink(slot, on) {
      if (!getSlot(slot) || !state()[+slot]) return false;
      state()[+slot].blink = on === true || on === "true";
      return true;
    },
    gaze(slot, x, y) {
      if (!getSlot(slot) || !state()[+slot] || ![+x, +y].every(Number.isFinite)) return false;
      Object.assign(state()[+slot], { gx: clamp2(+x, -1, 1), gy: clamp2(+y, -1, 1), follow: false });
      return true;
    },
    follow(slot, on) {
      if (!getSlot(slot) || !state()[+slot]) return false;
      state()[+slot].follow = on === true || on === "true";
      return true;
    },
    status(slot) {
      return getSlot(slot) && state()[+slot] ? { ...state()[+slot] } : null;
    },
    hide(slot) {
      if (!getSlot(slot)) return false;
      return delete state()[+slot];
    },
    clear() {
      $gameScreen._portraitLab = {};
    }
  };
  window.Live2DPortrait = api;
  var commands = {
    Show: (a) => api.show(a.slot, a.actor, a.expression, a.x === "" ? void 0 : a.x, a.y, a.scale),
    Face: (a) => api.face(a.slot, a.expression),
    Talk: (a) => api.talk(a.slot, a.enabled),
    Blink: (a) => api.blink(a.slot, a.enabled),
    Gaze: (a) => api.gaze(a.slot, a.x, a.y),
    Hide: (a) => api.hide(a.slot),
    Clear: () => api.clear()
  };
  for (const [cmd, fn] of Object.entries(commands)) PluginManager.registerCommand(plugin, cmd, fn);
  var original = Window_Message.prototype.processEscapeCharacter;
  Window_Message.prototype.processEscapeCharacter = function(code, text) {
    var _a;
    const tail = text.text.slice(text.index);
    const show = code === "F" && /^([1-8])\[([^\]\n]*)\]/.exec(tail);
    const pair = ["LDF", "SP", "BL", "DE", "SE"].includes(code) && /^\[([^\]\n]*)\]/.exec(tail);
    if (!show && !pair) return original.call(this, code, text);
    text.index += (show || pair)[0].length;
    if (text.drawing === false) return;
    if (show) {
      const [, n, raw] = show;
      if (!raw) return void api.hide(n);
      const value = raw.trim().toLowerCase();
      const actor = actors_default.find((a) => value === a.id || value.startsWith(a.id + "_"));
      const face = actor && (value.slice(actor.id.length + 1) || "default");
      if (actor && resolveFace(face)) {
        if (((_a = state()[n]) == null ? void 0 : _a.actor) === actor.id) api.face(n, face);
        else api.show(n, actor.id, face);
        return;
      }
    } else {
      const [n, arg] = pair[1].split(",").map((s) => s.trim());
      if (code === "LDF" && api.face(n, arg)) return;
      if (code === "DE" && n.toUpperCase() === "ALL") return api.clear();
      if (code === "DE" && api.hide(n)) return;
      if (code === "SE" && /^mouse$/i.test(arg) && api.follow(n, true)) return;
      if (code === "SE" && /^front$/i.test(arg) && api.gaze(n, 0, 0)) return;
      if (/^(ON|OFF)$/i.test(arg)) {
        if (code === "SP" && api.talk(n, /^ON$/i.test(arg))) return;
        if (code === "BL" && api.blink(n, /^ON$/i.test(arg))) return;
      }
    }
    console.warn(plugin, "無效的立繪控制碼", code + (show || pair)[0]);
  };
  var ActorSprite = class extends Sprite {
    constructor(slot, actor) {
      super();
      this.slot = slot;
      this.actor = actor;
      this.source = ImageManager.loadPicture("Live2D/" + actor.name);
      this.anchor.set(0.5, 0);
      this.tick = 0;
    }
    update() {
      var _a;
      const s = state()[this.slot];
      if (!s || this.source.isError()) {
        if (s) ImageManager.throwLoadError(this.source);
        return;
      }
      if (!this.source.isReady()) return;
      if (!this.model) this.model = new Puppet(this.actor, this.source.canvas);
      const factor = Graphics.height / 440 * s.scale / 100;
      const w = Math.ceil((this.actor.width + 24) * factor);
      const h = Math.ceil(Math.max(1, Math.min(Graphics.height - s.y, (this.actor.height + 8) * factor)));
      const quality = Math.min(1, 1536 / Math.max(w, h));
      const width2 = Math.max(1, Math.round(w * quality)), height2 = Math.max(1, Math.round(h * quality));
      if (!this.bitmap || width2 !== this.bitmap.width || height2 !== this.bitmap.height) {
        (_a = this.bitmap) == null ? void 0 : _a.destroy();
        this.bitmap = new Bitmap(width2, height2);
        this.scale.set(w / width2, h / height2);
      }
      this.x = Math.round(Graphics.width * s.x / 100);
      this.y = s.y;
      if (this.tick++ % 2 && this.lastFace === s.face) return;
      const ctx = this.bitmap.context;
      const expr = resolveFace(s.face);
      let x = s.gx, y = s.gy;
      if (s.follow) {
        const [r, l] = this.actor.eyes;
        const eyeX = this.x + (r[0] + l[0] - this.actor.width) * factor / 2;
        const eyeY = this.y + ((r[1] + l[1]) / 2 + 5) * factor;
        x = (TouchInput.x - eyeX) / (Graphics.width * 0.35);
        y = (eyeY - TouchInput.y) / (Graphics.height * 0.35);
      }
      const p = pose(expr, this.tick / 60 + this.slot * 0.63, { blink: s.blink, talk: s.talk, x, y });
      ctx.clearRect(0, 0, width2, height2);
      ctx.save();
      ctx.translate(width2 / 2, 0);
      ctx.scale(factor * quality, factor * quality);
      ctx.translate(-this.actor.width / 2, 5);
      this.model.draw(ctx, expr, p);
      ctx.restore();
      this.bitmap.baseTexture.update();
      this.lastFace = s.face;
    }
    destroy(options) {
      const bitmap = this.bitmap;
      this.bitmap = null;
      bitmap == null ? void 0 : bitmap.destroy();
      this.source = null;
      this.model = null;
      super.destroy(options);
    }
  };
  var Stage = class extends Sprite {
    constructor() {
      super();
      this.views = /* @__PURE__ */ new Map();
    }
    update() {
      var _a;
      const active = state();
      for (const [n, v] of this.views) {
        if (((_a = active[n]) == null ? void 0 : _a.actor) !== v.actor.id) {
          this.removeChild(v);
          this.views.delete(n);
          v.destroy();
        }
      }
      for (const [key, s] of Object.entries(active)) {
        const n = +key;
        if (!this.views.has(n)) {
          const v = new ActorSprite(n, getActor(s.actor));
          this.views.set(n, v);
          const i = this.children.findIndex((c) => c.slot > n);
          this.addChildAt(v, i < 0 ? this.children.length : i);
        }
      }
      super.update();
    }
  };
  for (const Scene of [Scene_Map, Scene_Battle]) {
    const create = Scene.prototype.createWindowLayer;
    Scene.prototype.createWindowLayer = function() {
      this._portraitLabStage = new Stage();
      this.addChild(this._portraitLabStage);
      create.call(this);
    };
  }
})();
