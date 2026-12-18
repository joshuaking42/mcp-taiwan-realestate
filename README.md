# MCP Taiwan Real Estate (台灣不動產 MCP Server)

為 Claude Desktop 設計的台灣不動產資料抓取 MCP Server，支援 **591 全平台** 和 **內政部實價登錄** 資料來源。

## 🎯 功能特色

- **591 租屋網**：自動組建搜尋 URL + 提供資料擷取腳本
- **591 售屋網**：中古屋買賣搜尋
- **591 社區找房**：用社區名稱搜尋（如「威均帝璽」），查詢在售物件並按房型分類
- **591 新建案**：預售屋/新成屋搜尋
- **內政部實價登錄**：直接下載政府 Open Data CSV 並解析
- **內政部預售備查建案**：下載預售屋建案資料（建案名稱、建設公司等）
- **省 Token**：複雜邏輯在 MCP 處理，Claude 只需呼叫工具
- **Sonnet Low 就夠用**：不需要 Opus，省錢又快

[![tests](https://github.com/joshuaking42/mcp-taiwan-realestate/actions/workflows/tests.yml/badge.svg)](https://github.com/joshuaking42/mcp-taiwan-realestate/actions/workflows/tests.yml)

> **資料來源與使用規範**：內政部實價登錄與預售備查是政府開放資料。591 的部分不會在伺服器端爬網站：工具只組出搜尋網址和擷取腳本，由使用者自己的瀏覽器開頁面、執行腳本。請遵守 591 的服務條款，只做個人查詢，不要大量抓取或轉售資料。

---

## 🚀 安裝教學

### Step 1: 下載專案

```bash
git clone https://github.com/joshuaking42/mcp-taiwan-realestate.git
cd mcp-taiwan-realestate
npm install
```

### Step 2: 找到 Claude Desktop 設定檔位置

**方法 A：從 Claude Desktop 找**
1. 打開 Claude Desktop
2. 點左下角 Settings（齒輪圖示）
3. 點 **Developer**
4. 點 **Edit Config** — 會用記事本打開設定檔

**方法 B：手動找路徑**

| 安裝方式 | 設定檔路徑 |
|---------|-----------|
| **Microsoft Store 版** | `%LOCALAPPDATA%\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\Claude\claude_desktop_config.json` |
| **官網下載版** | `%APPDATA%\Claude\claude_desktop_config.json` |

> 💡 按 `Win + R`，貼上路徑，按 Enter 即可開啟資料夾

### Step 3: 編輯設定檔

用記事本打開 `claude_desktop_config.json`，貼上以下內容：

```json
{
  "mcpServers": {
    "taiwan-realestate": {
      "command": "node",
      "args": ["C:/Users/你的使用者名稱/projects/mcp-taiwan-realestate/src/index.js"]
    }
  }
}
```

⚠️ **記得把路徑改成你的實際路徑！**

### Step 4: 重啟 Claude Desktop

1. 完全關閉 Claude Desktop（檢查系統列也沒有）
2. 重新打開 Claude Desktop
3. 到 Settings → Developer，應該會看到 **taiwan-realestate** server

### Step 5: 測試

開新對話，輸入：
```
列出 591 租屋的縣市代碼
```

如果有回傳代碼列表，就成功了！🎉

---

## 📚 可用工具

### 591 租屋網

| Tool | 說明 |
|------|------|
| `build_591_search_url` | 組建租屋搜尋 URL |
| `get_591_extract_script` | 取得租屋資料擷取 JavaScript 腳本 |
| `list_591_codes` | 列出縣市/鄉鎮區/類型代碼 |

### 591 售屋網 + 社區找房 🆕

| Tool | 說明 |
|------|------|
| `build_591_sale_url` | 組建售屋（中古屋）搜尋 URL |
| `build_591_community_url` | 組建社區找房 URL（支援社區名稱搜尋） |
| `get_591_sale_extract_script` | 取得售屋/社區資料擷取腳本 |

### 591 新建案 🆕

| Tool | 說明 |
|------|------|
| `build_591_newhouse_url` | 組建新建案（預售屋/新成屋）搜尋 URL |
| `get_591_newhouse_extract_script` | 取得新建案列表頁或詳情頁的擷取腳本 |

### 內政部實價登錄

| Tool | 說明 |
|------|------|
| `download_real_price` | 下載實價登錄 CSV |
| `list_real_price_periods` | 列出可下載的期間（101年至今） |
| `parse_real_price_csv` | 解析 CSV 並篩選資料 |
| `download_presale_projects` | 下載預售備查建案資料（建案名稱、地址、建設公司等） 🆕

---

## 💡 使用範例

### 搜尋 591 租屋
```
幫我搜尋 591 租屋：台北市大安區的獨立套房，租金 15000-25000 元，然後用瀏覽器去抓取搜尋結果
```

### 搜尋 591 社區在售物件
```
在 591 幫我查詢威均帝璽正在銷售的物件，幫我區隔房型坪數，重複物件幫我剔除，請顯示各房型物件總價
```

### 搜尋 591 新建案 🆕
```
幫我搜尋 591 新建案：台北市大安區，建案類型預售屋，主要用途住宅，然後列出搜尋結果
```

### 搜尋 591 售屋
```
幫我搜尋台北市信義區 3000-5000 萬的電梯大樓，3 房
```

### 下載實價登錄
```
下載台北市最新的實價登錄資料（不動產買賣）
```

### 解析實價登錄
```
解析 C:/Users/xxx/Downloads/A_lvr_land_A.csv，只看大安區的資料，依單價排序
```

### 下載預售備查建案 🆕
```
下載台北市的預售備查建案資料
```

---

## 🗺️ 常用代碼對照表

### 縣市代碼
| 代碼 | 縣市 | 代碼 | 縣市 |
|-----|------|-----|------|
| 1 | 臺北市 | 9 | 臺中市 |
| 3 | 新北市 | 15 | 臺南市 |
| 7 | 桃園市 | 17 | 高雄市 |

### 台北市區域代碼
| 代碼 | 區域 | 代碼 | 區域 |
|-----|------|-----|------|
| 1 | 中正區 | 7 | 信義區 |
| 2 | 大同區 | 8 | 士林區 |
| 3 | 中山區 | 9 | 北投區 |
| 4 | 松山區 | 10 | 內湖區 |
| 5 | 大安區 | 11 | 南港區 |
| 6 | 萬華區 | 12 | 文山區 |

### 租屋類型代碼
| 代碼 | 類型 |
|-----|------|
| 1 | 整層住家 |
| 2 | 獨立套房 |
| 3 | 分租套房 |
| 4 | 雅房 |

---

## ❓ 常見問題

### Q: Claude Desktop 沒有顯示 MCP server？
A: 確認：
1. 設定檔路徑正確（Microsoft Store 版和官網版路徑不同）
2. JSON 格式正確（沒有多餘的逗號）
3. 有完全重啟 Claude Desktop

### Q: 可以用 Haiku 嗎？
A: 建議用 **Sonnet Low**，便宜又穩定。Haiku 可能會搞錯參數。

### Q: 591 會不會被擋？
A: MCP 只是組 URL，實際瀏覽是用 Claude 的內建瀏覽器，正常使用不會被擋。

---

## 📝 授權

MIT License

---

Made with ❤️ for Taiwan Real Estate Research
