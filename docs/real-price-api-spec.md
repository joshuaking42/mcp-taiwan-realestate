# 內政部實價登錄 API 規格

## 概述

內政部實價登錄提供兩個系統：
1. **查詢網站** (lvr.land.moi.gov.tw) - 有 hCaptcha 驗證，不適合自動化
2. **Open Data 系統** (plvr.land.moi.gov.tw) - **推薦使用**，免費批次下載

本 MCP Server 以 Open Data 系統為主。

---

## Open Data 下載系統

### 基礎 URL
```
https://plvr.land.moi.gov.tw/Download?fileName={檔名}
```

### 下載 URL 格式
```
https://plvr.land.moi.gov.tw/Download?fileName={縣市代碼}_lvr_land_{交易類型}.{格式}
```

### 範例
```
# 臺北市不動產買賣 CSV
https://plvr.land.moi.gov.tw/Download?fileName=A_lvr_land_A.csv

# 臺中市租賃 XLS
https://plvr.land.moi.gov.tw/Download?fileName=B_lvr_land_C.xls

# 高雄市預售屋 CSV
https://plvr.land.moi.gov.tw/Download?fileName=E_lvr_land_B.csv
```

---

## 縣市代碼對照表

| 代碼 | 縣市 | 代碼 | 縣市 |
|------|------|------|------|
| A | 臺北市 | M | 南投縣 |
| B | 臺中市 | N | 彰化縣 |
| C | 基隆市 | O | 新竹市 |
| D | 臺南市 | P | 雲林縣 |
| E | 高雄市 | Q | 嘉義縣 |
| F | 新北市 | T | 屏東縣 |
| G | 宜蘭縣 | U | 花蓮縣 |
| H | 桃園市 | V | 臺東縣 |
| I | 嘉義市 | W | 金門縣 |
| J | 新竹縣 | X | 澎湖縣 |
| K | 苗栗縣 | Z | 連江縣 |

---

## 交易類型代碼

| 代碼 | 交易類型 | 英文 |
|------|----------|------|
| A | 不動產買賣 | Real Estate Sale |
| B | 預售屋買賣 | Pre-sale House |
| C | 不動產租賃 | Real Estate Rental |

---

## 下載格式

| 格式 | 說明 | 適用情境 |
|------|------|----------|
| CSV | UTF-8 編碼 | **推薦** - Claude 直接解析 |
| XLS | Excel 格式 | 人工查看 |
| XML | XML 格式 | 程式處理 |
| TXT | 純文字 | 相容性 |

---

## 資料期間

### 本期資料
- 每月 1、11、21 日更新
- 包含最近 10 天的交易登記資料

### 歷史資料（季度）
- 從民國 101 年第 1 季開始
- 到最新季度（目前為 115 年第 2 季）
- 共 58 個季度

### 歷史資料 URL 格式
```
https://plvr.land.moi.gov.tw/Download?type=history&season={民國年}S{季度}&fileName={縣市代碼}_lvr_land_{交易類型}.{格式}
```

---

## CSV 欄位說明

### 不動產買賣 (A)

| 欄位名稱 | 說明 | 範例 |
|----------|------|------|
| 鄉鎮市區 | 行政區 | 中正區 |
| 交易標的 | 房地/土地/建物 | 房地(土地+建物) |
| 土地區段位置或建物區門牌 | 地址 | 忠孝東路一段1號 |
| 土地移轉總面積平方公尺 | 土地面積 | 30.5 |
| 都市土地使用分區 | 分區 | 住 |
| 非都市土地使用分區 | 非都市分區 | - |
| 非都市土地使用編定 | 非都市編定 | - |
| 交易年月日 | 交易日期 | 1140701 |
| 交易筆棟數 | 數量 | 土地1建物1車位0 |
| 移轉層次 | 樓層 | 五層 |
| 總樓層數 | 總樓層 | 12 |
| 建物型態 | 類型 | 住宅大樓(11層含以上有電梯) |
| 主要用途 | 用途 | 住家用 |
| 主要建材 | 建材 | 鋼筋混凝土造 |
| 建築完成年月 | 完工日期 | 0950601 |
| 建物移轉總面積平方公尺 | 建物面積 | 85.6 |
| 建物現況格局-房 | 房數 | 3 |
| 建物現況格局-廳 | 廳數 | 2 |
| 建物現況格局-衛 | 衛數 | 2 |
| 建物現況格局-隔間 | 有無隔間 | 有 |
| 有無管理組織 | 管理 | 有 |
| 總價元 | 成交價 | 25000000 |
| 單價元平方公尺 | 單價 | 292056 |
| 車位類別 | 車位類型 | 坡道平面 |
| 車位移轉總面積平方公尺 | 車位面積 | 12.5 |
| 車位總價元 | 車位價格 | 1500000 |
| 備註 | 備註 | 含增建或未登記建物 |
| 編號 | 交易編號 | A-001-123456 |
| 主建物面積 | 主建物面積 | 65.2 |
| 附屬建物面積 | 附屬建物面積 | 8.5 |
| 陽台面積 | 陽台面積 | 5.3 |
| 電梯 | 有無電梯 | 有 |

### 租賃 (C)

| 欄位名稱 | 說明 |
|----------|------|
| 鄉鎮市區 | 行政區 |
| 租賃標的 | 房地/土地/建物 |
| 土地區段位置或建物區門牌 | 地址 |
| 租賃總面積平方公尺 | 面積 |
| 都市土地使用分區 | 分區 |
| 建物型態 | 類型 |
| 建物現況格局-房 | 房數 |
| 建物現況格局-廳 | 廳數 |
| 建物現況格局-衛 | 衛數 |
| 租賃年月日 | 租賃日期 |
| 租賃期間-起 | 租期起始 |
| 租賃期間-迄 | 租期結束 |
| 總額元 | 月租金 |
| 押金元 | 押金 |
| 附屬設備 | 設備 |
| 備註 | 備註 |

---

## 特殊交易備註代碼

| 備註內容 | 說明 |
|----------|------|
| 含增建或未登記建物 | 有違建 |
| 親友、員工或其他特殊關係間之交易 | 非市場交易 |
| 急買急賣 | 非正常交易 |
| 受債權債務影響或其他特殊情事 | 特殊狀況 |
| 建商與地主合建分售案 | 合建案 |
| 都市更新案 | 都更 |
| 毛胚屋 | 未裝修 |
| 分割後首次移轉 | 新分割 |

---

## MCP Tool: download_real_price

### 輸入參數 Schema

```typescript
interface DownloadRealPriceInput {
  // 必填：縣市代碼
  county: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'M' | 'N' | 'O' | 'P' | 'Q' | 'T' | 'U' | 'V' | 'W' | 'X' | 'Z';
  
  // 必填：交易類型
  transaction_type: 'A' | 'B' | 'C';
  
  // 選填：格式 (預設 csv)
  format?: 'csv' | 'xls' | 'xml' | 'txt';
  
  // 選填：期間 (預設最新)
  period?: 'current' | string;  // 'current' 或 '114S1' (民國114年第1季)
  
  // 選填：儲存路徑
  save_path?: string;
}
```

### 回傳範例
```json
{
  "success": true,
  "file_path": "C:/Users/joshu/Downloads/A_lvr_land_A.csv",
  "file_size": "2.5 MB",
  "record_count": 15234,
  "period": "115年7月21日至115年7月31日",
  "download_url": "https://plvr.land.moi.gov.tw/Download?fileName=A_lvr_land_A.csv"
}
```

---

## MCP Tool: list_real_price_periods

### 輸入參數
```typescript
interface ListRealPricePeriodsInput {
  // 選填：起始年份 (民國年)
  from_year?: number;
  // 選填：結束年份 (民國年)
  to_year?: number;
}
```

### 回傳範例
```json
{
  "current": {
    "period": "115年7月21日至115年7月31日",
    "types": ["不動產買賣", "預售屋買賣", "不動產租賃"]
  },
  "history": [
    {"code": "115S2", "name": "115年第2季"},
    {"code": "115S1", "name": "115年第1季"},
    {"code": "114S4", "name": "114年第4季"},
    // ... 回溯到 101S1
  ]
}
```

---

## MCP Tool: parse_real_price_csv

### 輸入參數
```typescript
interface ParseRealPriceCsvInput {
  // 必填：CSV 檔案路徑
  file_path: string;
  
  // 選填：篩選條件
  filters?: {
    district?: string[];           // 鄉鎮市區
    building_type?: string[];      // 建物型態
    min_price?: number;            // 最低總價
    max_price?: number;            // 最高總價
    min_area?: number;             // 最小面積
    max_area?: number;             // 最大面積
    min_unit_price?: number;       // 最低單價
    max_unit_price?: number;       // 最高單價
    has_elevator?: boolean;        // 有電梯
    exclude_special?: boolean;     // 排除特殊交易
    date_from?: string;            // 交易日期起
    date_to?: string;              // 交易日期迄
  };
  
  // 選填：回傳欄位
  fields?: 'minimal' | 'standard' | 'full';
  
  // 選填：限制筆數
  limit?: number;
  
  // 選填：排序
  sort_by?: 'price' | 'unit_price' | 'area' | 'date';
  sort_order?: 'asc' | 'desc';
}
```

### 回傳欄位層級

#### minimal
```json
{
  "address": "臺北市中正區忠孝東路一段1號",
  "price": 25000000,
  "unit_price": 292056,
  "area": 85.6,
  "building_type": "住宅大樓"
}
```

#### standard
```json
{
  // minimal +
  "district": "中正區",
  "transaction_date": "114-07-01",
  "floor": "5/12",
  "layout": "3房2廳2衛",
  "building_age": 19,
  "has_elevator": true,
  "parking_price": 1500000
}
```

#### full
```json
{
  // standard +
  "land_area": 30.5,
  "main_area": 65.2,
  "accessory_area": 8.5,
  "balcony_area": 5.3,
  "parking_area": 12.5,
  "zoning": "住",
  "main_use": "住家用",
  "material": "鋼筋混凝土造",
  "has_management": true,
  "note": "",
  "serial_number": "A-001-123456"
}
```

---

## 使用建議

### 1. 優先使用 CSV 格式
- Claude 可直接解析 CSV
- UTF-8 編碼，中文無亂碼
- 檔案較小，處理較快

### 2. 大量資料處理流程
```
1. 使用 download_real_price 下載到本機
2. 使用 parse_real_price_csv 篩選需要的資料
3. 分批處理，避免 Token 爆量
```

### 3. 搭配 Excel 讀取
如果學生已下載 XLS 檔案：
```
1. 告知 Claude 檔案路徑
2. Claude 使用內建的 Excel 讀取功能
3. 或先轉換為 CSV 再處理
```

### 4. 定期更新資料
- 每月 1、11、21 日更新
- 建議建立資料快取機制
- 避免重複下載

---

## 注意事項

1. **資料時效**
   - 實價登錄有 30 天申報期限
   - 資料約落後實際交易 1-2 個月

2. **特殊交易**
   - 親友交易、急買急賣等可能失真
   - 建議篩選時排除特殊備註

3. **單價計算**
   - 官方單價 = 總價 / 總面積
   - 含車位時可能失真
   - 建議自行計算排除車位

4. **面積單位**
   - 官方資料為平方公尺
   - 1 坪 = 3.30579 平方公尺
