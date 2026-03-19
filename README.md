# ForthTech 2026 維港峰會活動頁

這是一個可獨立預覽的一頁式靜態活動網站，內容根據
`/Users/dclaw/Downloads/香港Web3机构化转型机遇(繁体).pptx`
整理，並對齊 `www.forthtech.org` 的品牌視覺語言。

## 預覽方式

在此目錄啟動任一靜態伺服器即可，例如：

```bash
python3 -m http.server 4173
```

然後打開 `http://localhost:4173`。

## 結構

- `index.html`: 活動頁內容結構
- `styles.css`: 視覺樣式與響應式設計
- `script.js`: 倒計時、滾動顯示、移動端選單
- `assets/`: 品牌字體、Logo、PPT 提取圖片

## 設計方向

- 以 ForthTech 官網的黑白高對比與藍紫主色為基礎
- 參考 LiquidityTech 峰會頁的一頁式資訊編排
- 將 PPT 的合作機構、活動花絮與議程轉為適合網頁瀏覽的結構
