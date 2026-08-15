# 591 租屋網 API 規格

## 概述

591 租屋網使用 Nuxt.js (Vue SSR) 框架，資料儲存在 `window.__NUXT__.pinia['rent-list']` 中。

## 資料結構

### 列表頁面 URL 格式
```
https://rent.591.com.tw/?region={縣市代碼}&section={鄉鎮區代碼}&kind={類型}&price={最低},{最高}&page={頁碼}
```

### 資料路徑
```javascript
window.__NUXT__.pinia['rent-list'].dataList._rawValue
```

### 每頁筆數
- 固定 30 筆/頁

---

## 縣市代碼 (region)

| 代碼 | 縣市 | 代碼 | 縣市 |
|------|------|------|------|
| 1 | 臺北市 | 12 | 雲林縣 |
| 2 | 基隆市 | 13 | 嘉義市 |
| 3 | 新北市 | 14 | 嘉義縣 |
| 4 | 宜蘭縣 | 15 | 臺南市 |
| 5 | 新竹市 | 17 | 高雄市 |
| 6 | 新竹縣 | 19 | 屏東縣 |
| 7 | 桃園市 | 21 | 臺東縣 |
| 8 | 苗栗縣 | 22 | 花蓮縣 |
| 9 | 臺中市 | 23 | 澎湖縣 |
| 10 | 彰化縣 | 24 | 金門縣 |
| 11 | 南投縣 | 25 | 連江縣 |

---

## 類型代碼 (kind)

| 代碼 | 類型 |
|------|------|
| 0 | 不限 |
| 1 | 整層住家 |
| 2 | 獨立套房 |
| 3 | 分租套房 |
| 4 | 雅房 |
| 8 | 車位 |
| 24 | 其他 |

---

## 完整欄位清單 (48 欄位)

### 基本資訊
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | number | 物件 ID |
| type | number | 物件類型 |
| kind | number | 類型代碼 |
| kind_name | string | 類型名稱 |
| title | string | 標題 |
| url | string | 物件網址 |

### 價格資訊
| 欄位 | 類型 | 說明 |
|------|------|------|
| price | string | 租金 |
| price_unit | string | 價格單位 |
| price_contain_text | string | 租金包含項目 |
| extra_fee | string | 額外費用 |
| extra_fee_text | string | 額外費用說明 |
| diff_price | number | 價差 |
| down_price_percent | string | 降價百分比 |
| price_has_carport | boolean | 含車位 |
| price_per | string | 每坪租金 |
| price_per_unit | string | 每坪單位 |

### 空間資訊
| 欄位 | 類型 | 說明 |
|------|------|------|
| area | number | 坪數 |
| area_name | string | 面積描述 |
| floor_name | string | 樓層 |
| layoutStr | string | 格局 (如 "2房1廳1衛") |
| fitment_name | string | 裝潢程度 |

### 位置資訊
| 欄位 | 類型 | 說明 |
|------|------|------|
| address | string | 地址 |
| regionid | number | 縣市 ID |
| sectionid | number | 鄉鎮區 ID |
| community_name | string | 社區名稱 |
| community_id | number | 社區 ID |
| surrounding | string | 周邊描述 |

### 標籤與狀態
| 欄位 | 類型 | 說明 |
|------|------|------|
| tags | array | 標籤列表 |
| labels | array | 標籤代碼 |
| preferred | number | 是否為優選 (1=是) |
| good_house | number | 優質好屋 |
| social_house | number | 社會住宅 |
| mvip | number | MVIP 會員 |

### 聯絡資訊
| 欄位 | 類型 | 說明 |
|------|------|------|
| role_name | string | 刊登者身份 (屋主/仲介) |

### 時間資訊
| 欄位 | 類型 | 說明 |
|------|------|------|
| refresh_time | string | 更新時間 |
| refresh_tag_visible | boolean | 顯示更新標籤 |
| browse_count | number | 瀏覽次數 |

### 媒體資訊
| 欄位 | 類型 | 說明 |
|------|------|------|
| photoList | array | 照片列表 |
| cover | string | 封面圖 URL |
| is_video | number | 有影片 |
| is_ai_video | number | AI 影片 |

### 土地/商業相關
| 欄位 | 類型 | 說明 |
|------|------|------|
| land_type | string | 土地類型 |
| ground_type | string | 地面類型 |
| ding_kind_alias_name | string | 店面類型別名 |
| ding_kind_name | string | 店面類型名稱 |
| ding_rent_price | string | 店面租金 |

### AI 相關
| 欄位 | 類型 | 說明 |
|------|------|------|
| ai_title_id | number | AI 標題 ID |
| show_ai_title | boolean | 顯示 AI 標題 |

---

## URL 參數對照表

### 基本篩選
| 參數 | 說明 | 範例 |
|------|------|------|
| region | 縣市 | region=1 (臺北市) |
| section | 鄉鎮區 | section=1,2,3 |
| kind | 類型 | kind=2 (套房) |
| price | 租金範圍 | price=10000,20000 |
| area | 坪數範圍 | area=10,30 |
| page | 頁碼 | page=2 |

### 進階篩選
| 參數 | 說明 | 範例 |
|------|------|------|
| metro | 近捷運 | metro=1 |
| hasimg | 有照片 | hasimg=1 |
| role | 屋主直租 | role=1 |
| not_cover | 不含頂加 | not_cover=1 |
| recom | 降價物件 | recom=1 |
| shape | 建物型態 | shape=1 |

### 設備篩選
| 參數 | 說明 |
|------|------|
| option | 設備 (冷氣=1, 洗衣機=2, 電視=3...) |

### 排序
| 參數值 | 說明 |
|--------|------|
| (預設) | 預設排序 |
| posttime | 最新刊登 |
| money_asc | 租金低到高 |
| money_desc | 租金高到低 |
| area | 坪數 |

---

## MCP Tool: search_591_rent

### 輸入參數 Schema

```typescript
interface Search591RentInput {
  // 必填：縣市
  region: number;
  
  // 選填：鄉鎮區 (可多選)
  section?: number[];
  
  // 選填：類型
  kind?: 0 | 1 | 2 | 3 | 4 | 8 | 24;
  
  // 選填：租金範圍
  price_min?: number;
  price_max?: number;
  
  // 選填：坪數範圍
  area_min?: number;
  area_max?: number;
  
  // 選填：特色篩選
  has_elevator?: boolean;    // 有電梯
  near_metro?: boolean;      // 近捷運
  pet_allowed?: boolean;     // 可養寵物
  can_cook?: boolean;        // 可開伙
  owner_direct?: boolean;    // 屋主直租
  subsidy?: boolean;         // 租金補貼
  no_deposit?: boolean;      // 免押金
  short_term?: boolean;      // 短租
  
  // 選填：設備
  has_ac?: boolean;          // 冷氣
  has_washer?: boolean;      // 洗衣機
  has_fridge?: boolean;      // 冰箱
  has_tv?: boolean;          // 電視
  has_bed?: boolean;         // 床
  has_wardrobe?: boolean;    // 衣櫃
  has_sofa?: boolean;        // 沙發
  has_table?: boolean;       // 桌椅
  has_internet?: boolean;    // 網路
  has_cable?: boolean;       // 第四台
  has_gas?: boolean;         // 天然瓦斯
  
  // 選填：排序
  sort?: 'default' | 'newest' | 'price_asc' | 'price_desc' | 'area';
  
  // 選填：分頁
  page?: number;
  
  // 選填：回傳欄位層級
  fields?: 'minimal' | 'standard' | 'full' | 'with_photos';
}
```

### 回傳欄位層級

#### minimal (~100 tokens/筆)
```json
{
  "id": 21830505,
  "title": "租補🌟一房一廳🌟中山生活圈",
  "price": "12,500",
  "area": 8.5,
  "address": "臺北市中山區...",
  "url": "https://rent.591.com.tw/21830505"
}
```

#### standard (~200 tokens/筆)
```json
{
  // minimal 欄位 +
  "kind_name": "獨立套房",
  "floor_name": "3/7",
  "layoutStr": "1房1廳1衛",
  "tags": ["可養寵", "有陽台"],
  "surrounding": "近捷運中山站",
  "role_name": "屋主",
  "extra_fee": "含水電"
}
```

#### full (~300 tokens/筆)
```json
{
  // standard 欄位 +
  "community_name": "XX大廈",
  "fitment_name": "簡易裝潢",
  "browse_count": 1234,
  "refresh_time": "2 小時內",
  "preferred": 0,
  "price_contain_text": "含管理費"
}
```

#### with_photos (~500 tokens/筆)
```json
{
  // full 欄位 +
  "cover": "https://img.591.com.tw/...",
  "photoList": ["url1", "url2", "url3"]
}
```

---

## MCP Tool: get_591_detail

### 輸入參數
```typescript
interface Get591DetailInput {
  id: number;  // 物件 ID
}
```

### 回傳內容
- 完整物件資訊
- 所有照片
- 詳細設備列表
- 租賃條件
- 屋主聯絡資訊（如有）

---

## MCP Tool: list_591_regions

### 輸入參數
```typescript
interface List591RegionsInput {
  region?: number;  // 若提供，回傳該縣市的鄉鎮區列表
}
```

### 回傳範例
```json
{
  "regions": [
    {"id": 1, "name": "臺北市"},
    {"id": 3, "name": "新北市"},
    // ...
  ],
  "sections": {
    "1": [
      {"id": 1, "name": "中正區"},
      {"id": 2, "name": "大同區"},
      // ...
    ]
  }
}
```

---

## 注意事項

### 1. 精選物件限制
帶有 `preferred=1` 或 `labels=['recom']` 的物件是付費廣告，**不受篩選條件影響**，會在每頁前幾筆出現。

### 2. 請求頻率限制
- 建議每次請求間隔 1-2 秒
- 過於頻繁可能被暫時封鎖

### 3. 資料更新頻率
- 列表資料即時更新
- 物件詳情可能有 5-10 分鐘延遲
