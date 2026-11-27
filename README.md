# Joist Layout Calculator — Astryx 版（試用）

龍骨佈局計算器嘅前端重寫版：計算邏輯由舊版 [`joist_calculater`](https://github.com/Jupiterlaw/joist_calculater) 逐字移植，**一字不改**；畫面改用真 Astryx 元件（@astryxdesign/core 0.7.17）＋ React 19 ＋ Vite。

同舊版嘅分別：
- 桌面真兩欄（左輸入、右結果表），手機單欄
- 改參數即時出結果（Calculate 掣保留）
- Tiffany Blue 主色、深色高對比底
- 列印修復：只印結果表（黑白版，連輸入參數）
- Copy CSV、統計 pills、錯誤訊息全部保留

驗證：舊版真行 9 組輸入（6 正常＋3 錯誤）做基準，新版逐組逐格對照，9/9 完全一致。

公開嘅只係程式碼；呢個計算器唔存任何資料。
