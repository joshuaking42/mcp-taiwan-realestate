# Claude 讀取本機 Excel/CSV 檔案指南

## 📋 概述

Claude Code（使用 claude.ai 或 Claude Desktop）可以直接讀取本機的 CSV 和 Excel 檔案。這對於處理已下載的實價登錄資料非常有用。

---

## 🔧 方法一：使用 MCP Server 的 parse_real_price_csv 工具

這是**推薦的方法**，因為它已經針對實價登錄資料格式優化。

### 使用方式

```
幫我分析這個檔案：C:\Users\joshu\Downloads\A_lvr_land_A.csv
篩選條件：
- 只要大安區
- 總價 5000 萬以下
- 有電梯
- 排除特殊交易
```

### 優點
- 自動處理 UTF-8 BOM
- 內建篩選和排序功能
- 自動計算統計資料
- 回傳格式化的結構化資料

---

## 🔧 方法二：直接請 Claude 讀取檔案

如果你使用的是 Claude Code（如 kiro-cli 或 Claude Desktop），可以直接請 Claude 讀取檔案。

### CSV 檔案

```
請讀取 C:\Users\joshu\Downloads\A_lvr_land_A.csv 的前 20 行
```

```
分析 C:\Users\joshu\Downloads\A_lvr_land_A.csv
計算每個區的平均房價
```

### Excel 檔案（XLS/XLSX）

Claude 可以使用內建工具讀取 Excel 檔案：

```
請讀取 C:\Users\joshu\Downloads\A_lvr_land_A.xls
只要第一個工作表的資料
```

---

## 🔧 方法三：先轉換再處理

如果 Excel 檔案較大或格式複雜，建議先轉換為 CSV：

### 手動轉換
1. 用 Excel 打開 XLS 檔案
2. 另存新檔 → 選擇 CSV UTF-8 格式
3. 再請 Claude 處理 CSV

### 用 PowerShell 轉換
```powershell
# 需要安裝 ImportExcel 模組
Install-Module ImportExcel -Scope CurrentUser

# 轉換 XLS 到 CSV
Import-Excel "A_lvr_land_A.xls" | Export-Csv "A_lvr_land_A.csv" -Encoding UTF8 -NoTypeInformation
```

---

## 📊 常見使用情境

### 情境 1：快速查看資料結構

```
讀取 C:\Downloads\A_lvr_land_A.csv 的前 5 行，告訴我有哪些欄位
```

### 情境 2：篩選特定條件

```
分析 C:\Downloads\A_lvr_land_A.csv
找出：
- 大安區的房屋
- 成交價在 2000-4000 萬
- 有電梯
- 屋齡 10 年以內
```

### 情境 3：統計分析

```
分析 C:\Downloads\A_lvr_land_A.csv
計算：
1. 各區的平均單價
2. 各區的成交筆數
3. 最貴和最便宜的前 5 筆
```

### 情境 4：比較多個檔案

```
比較這兩個檔案：
1. C:\Downloads\114S1\A_lvr_land_A.csv （114年第1季）
2. C:\Downloads\114S2\A_lvr_land_A.csv （114年第2季）

分析大安區的房價變化
```

### 情境 5：匯出整理後的資料

```
分析 C:\Downloads\A_lvr_land_A.csv
篩選信義區的成交資料
整理成表格格式，只要：地址、總價、單價、坪數、屋齡
```

---

## ⚠️ 注意事項

### 1. 檔案大小限制

- CSV 檔案建議 < 5MB
- 超過時建議：
  - 使用 parse_real_price_csv 工具的 limit 參數
  - 先用 PowerShell 篩選

### 2. 編碼問題

實價登錄 CSV 使用 UTF-8 編碼，通常沒有問題。
如果出現亂碼：
```
這個檔案好像有編碼問題，請用 Big5 編碼重新讀取
```

### 3. 欄位名稱

實價登錄的欄位名稱是中文，可以直接使用：
```
篩選「建物型態」包含「大樓」的資料
```

### 4. 數值處理

注意價格欄位是數字格式（沒有逗號）：
- 總價元：25000000（2500萬）
- 單價元平方公尺：500000（50萬/平方公尺）

---

## 📝 範例對話

### 範例 1：基本分析

**你**：
```
我剛下載了台北市的實價登錄資料，檔案在 C:\Downloads\A_lvr_land_A.csv
幫我看一下大安區最近的房價行情
```

**Claude**：
```
我來分析大安區的房價資料...

【大安區房價統計】
- 成交筆數：128 筆
- 平均總價：4,250 萬元
- 平均單價：85.3 萬/坪
- 最高單價：152 萬/坪（敦化南路）
- 最低單價：48 萬/坪（臥龍街）

【依建物型態分類】
- 住宅大樓：65 筆，平均 88 萬/坪
- 華廈：35 筆，平均 75 萬/坪
- 公寓：28 筆，平均 68 萬/坪
```

### 範例 2：找特定物件

**你**：
```
幫我在 C:\Downloads\A_lvr_land_A.csv 找
信義區、3房以上、有電梯、總價 4000 萬以下的
依單價由低到高排序
```

**Claude**：
```
找到 15 筆符合條件的物件：

1. 松山路 xxx 號 - 3,800萬 (62萬/坪)
   4房2廳2衛、12樓/15樓、屋齡8年
   
2. 信義路五段 xxx 號 - 3,650萬 (65萬/坪)
   3房2廳2衛、8樓/12樓、屋齡15年
   
...
```

---

## 🔗 相關文件

- [實價登錄 API 規格](real-price-api-spec.md)
- [欄位對照表](field-mapping.md)
- [Claude 使用 SOP](claude-web-scraping-sop.md)
