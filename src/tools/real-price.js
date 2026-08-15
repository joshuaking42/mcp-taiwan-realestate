/**
 * 內政部實價登錄 MCP Tools
 */

import fetch from 'node-fetch';
import { createWriteStream, existsSync } from 'fs';
import { readFile } from 'fs/promises';
import { pipeline } from 'stream/promises';
import { parse } from 'csv-parse/sync';
import path from 'path';
import os from 'os';

// 縣市代碼對照表
export const COUNTY_CODES = {
  'A': '臺北市', 'B': '臺中市', 'C': '基隆市', 'D': '臺南市',
  'E': '高雄市', 'F': '新北市', 'G': '宜蘭縣', 'H': '桃園市',
  'I': '嘉義市', 'J': '新竹縣', 'K': '苗栗縣', 'M': '南投縣',
  'N': '彰化縣', 'O': '新竹市', 'P': '雲林縣', 'Q': '嘉義縣',
  'T': '屏東縣', 'U': '花蓮縣', 'V': '臺東縣', 'W': '金門縣',
  'X': '澎湖縣', 'Z': '連江縣'
};

// 交易類型代碼
export const TRANSACTION_TYPES = {
  'A': '不動產買賣',
  'B': '預售屋買賣',
  'C': '不動產租賃'
};

// Tool definitions
export const toolsRealPrice = [
  {
    name: 'download_presale_projects',
    description: '下載內政部預售屋備查建案資料（建案名稱、地址、建設公司等）',
    inputSchema: {
      type: 'object',
      properties: {
        county: {
          type: 'string',
          enum: Object.keys(COUNTY_CODES),
          description: '縣市代碼。A=臺北市, B=臺中市, F=新北市, H=桃園市 等。若不指定則下載全國'
        },
        format: {
          type: 'string',
          enum: ['csv', 'xls'],
          description: '下載格式 (預設 csv)',
          default: 'csv'
        },
        save_path: {
          type: 'string',
          description: '儲存路徑。若不指定則存到系統下載資料夾'
        }
      }
    }
  },
  {
    name: 'download_real_price',
    description: '下載內政部實價登錄 Open Data 資料。支援本期和歷史資料，可選擇縣市和交易類型。',
    inputSchema: {
      type: 'object',
      properties: {
        county: {
          type: 'string',
          enum: Object.keys(COUNTY_CODES),
          description: '縣市代碼 (必填)。A=臺北市, B=臺中市, F=新北市, H=桃園市, D=臺南市, E=高雄市 等'
        },
        transaction_type: {
          type: 'string',
          enum: ['A', 'B', 'C'],
          description: '交易類型 (必填)。A=不動產買賣, B=預售屋買賣, C=不動產租賃'
        },
        format: {
          type: 'string',
          enum: ['csv', 'xls', 'xml', 'txt'],
          description: '下載格式 (預設 csv)',
          default: 'csv'
        },
        period: {
          type: 'string',
          description: "期間。'current'=本期(預設), 或 '114S1'=民國114年第1季 格式",
          default: 'current'
        },
        save_path: {
          type: 'string',
          description: '儲存路徑。若不指定則存到系統下載資料夾'
        }
      },
      required: ['county', 'transaction_type']
    }
  },
  {
    name: 'list_real_price_periods',
    description: '列出可下載的實價登錄資料期間',
    inputSchema: {
      type: 'object',
      properties: {
        from_year: {
          type: 'number',
          description: '起始年份 (民國年)，預設 101'
        },
        to_year: {
          type: 'number',
          description: '結束年份 (民國年)，預設為當前年份'
        }
      }
    }
  },
  {
    name: 'parse_real_price_csv',
    description: '解析已下載的實價登錄 CSV 檔案，支援篩選和統計',
    inputSchema: {
      type: 'object',
      properties: {
        file_path: {
          type: 'string',
          description: 'CSV 檔案路徑 (必填)'
        },
        filters: {
          type: 'object',
          properties: {
            district: {
              type: 'array',
              items: { type: 'string' },
              description: '鄉鎮市區篩選'
            },
            building_type: {
              type: 'array',
              items: { type: 'string' },
              description: '建物型態篩選'
            },
            min_price: { type: 'number', description: '最低總價' },
            max_price: { type: 'number', description: '最高總價' },
            min_area: { type: 'number', description: '最小面積 (平方公尺)' },
            max_area: { type: 'number', description: '最大面積 (平方公尺)' },
            min_unit_price: { type: 'number', description: '最低單價' },
            max_unit_price: { type: 'number', description: '最高單價' },
            has_elevator: { type: 'boolean', description: '有電梯' },
            exclude_special: { type: 'boolean', description: '排除特殊交易' }
          },
          description: '篩選條件'
        },
        fields: {
          type: 'string',
          enum: ['minimal', 'standard', 'full'],
          description: '回傳欄位層級',
          default: 'standard'
        },
        limit: {
          type: 'number',
          description: '限制回傳筆數',
          default: 100
        },
        sort_by: {
          type: 'string',
          enum: ['price', 'unit_price', 'area', 'date'],
          description: '排序欄位'
        },
        sort_order: {
          type: 'string',
          enum: ['asc', 'desc'],
          description: '排序方向',
          default: 'desc'
        }
      },
      required: ['file_path']
    }
  }
];

/**
 * 下載預售備查建案資料
 */
export async function downloadPresaleProjects(args) {
  const { county, format = 'csv', save_path } = args;
  
  // 預售備查建案下載 URL
  // 格式: /Download?type=zip&PayType=saleremark&fileName=lvr_buildcase (全國)
  // 或: /Download?PayType=saleremark&fileName=A_lvr_buildcase.csv (單縣市)
  let url, fileName;
  
  if (county) {
    fileName = `${county}_lvr_buildcase.${format}`;
    url = `https://plvr.land.moi.gov.tw/Download?PayType=saleremark&fileName=${fileName}`;
  } else {
    fileName = `lvr_buildcase_all.zip`;
    url = `https://plvr.land.moi.gov.tw/Download?type=zip&PayType=saleremark&fileName=lvr_buildcase`;
  }
  
  const downloadPath = save_path || path.join(os.homedir(), 'Downloads', fileName);
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const fileStream = createWriteStream(downloadPath);
    await pipeline(response.body, fileStream);
    
    const { stat } = await import('fs/promises');
    const fileInfo = await stat(downloadPath);
    const fileSizeMB = (fileInfo.size / (1024 * 1024)).toFixed(2);
    
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          county: county ? COUNTY_CODES[county] : '全國',
          format: county ? format.toUpperCase() : 'ZIP',
          file_path: downloadPath,
          file_size: `${fileSizeMB} MB`,
          description: '預售屋備查建案資料（包含建案名稱、地址、建設公司、銷售狀態等）',
          note: county ? '' : '全國資料為 ZIP 壓縮檔，需解壓縮後使用'
        }, null, 2)
      }]
    };
    
  } catch (error) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: false,
          error: error.message,
          url: url
        }, null, 2)
      }],
      isError: true
    };
  }
}

/**
 * 建構下載 URL
 */
function buildDownloadUrl(county, transactionType, format = 'csv', period = 'current') {
  const fileName = `${county}_lvr_land_${transactionType}.${format}`;
  
  if (period === 'current') {
    return `https://plvr.land.moi.gov.tw/Download?fileName=${fileName}`;
  } else {
    // 歷史資料格式: 114S1 (民國114年第1季)
    return `https://plvr.land.moi.gov.tw/Download?type=history&season=${period}&fileName=${fileName}`;
  }
}

/**
 * 下載實價登錄資料
 */
export async function downloadRealPrice(args) {
  const { county, transaction_type, format = 'csv', period = 'current', save_path } = args;
  
  const url = buildDownloadUrl(county, transaction_type, format, period);
  const fileName = `${county}_lvr_land_${transaction_type}.${format}`;
  
  // 決定儲存路徑
  const downloadPath = save_path || path.join(os.homedir(), 'Downloads', fileName);
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // 串流寫入檔案
    const fileStream = createWriteStream(downloadPath);
    await pipeline(response.body, fileStream);
    
    // 取得檔案大小
    const { stat } = await import('fs/promises');
    const fileInfo = await stat(downloadPath);
    const fileSizeMB = (fileInfo.size / (1024 * 1024)).toFixed(2);
    
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          county: COUNTY_CODES[county],
          transaction_type: TRANSACTION_TYPES[transaction_type],
          period: period === 'current' ? '本期' : period,
          format: format.toUpperCase(),
          file_path: downloadPath,
          file_size: `${fileSizeMB} MB`,
          download_url: url,
          note: '下載完成。可使用 parse_real_price_csv 工具解析 CSV 檔案。'
        }, null, 2)
      }]
    };
    
  } catch (error) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: false,
          error: error.message,
          url: url,
          county: COUNTY_CODES[county],
          transaction_type: TRANSACTION_TYPES[transaction_type]
        }, null, 2)
      }],
      isError: true
    };
  }
}

/**
 * 列出可下載的期間
 */
export async function listRealPricePeriods(args) {
  const { from_year = 101, to_year = 115 } = args;
  
  const periods = [];
  
  for (let year = to_year; year >= from_year; year--) {
    for (let quarter = 4; quarter >= 1; quarter--) {
      periods.push({
        code: `${year}S${quarter}`,
        name: `${year}年第${quarter}季`
      });
    }
  }
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        current: {
          description: '本期資料 (每月1、11、21日更新)',
          code: 'current'
        },
        history: periods,
        counties: Object.entries(COUNTY_CODES).map(([code, name]) => ({ code, name })),
        transaction_types: Object.entries(TRANSACTION_TYPES).map(([code, name]) => ({ code, name })),
        formats: ['csv', 'xls', 'xml', 'txt'],
        usage_example: {
          download_taipei_sale: {
            county: 'A',
            transaction_type: 'A',
            format: 'csv',
            period: 'current'
          }
        }
      }, null, 2)
    }]
  };
}

/**
 * 解析實價登錄 CSV
 */
export async function parseRealPriceCsv(args) {
  const { file_path, filters = {}, fields = 'standard', limit = 100, sort_by, sort_order = 'desc' } = args;
  
  // 檢查檔案是否存在
  if (!existsSync(file_path)) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: false,
          error: `檔案不存在: ${file_path}`
        }, null, 2)
      }],
      isError: true
    };
  }
  
  try {
    // 讀取 CSV 檔案
    const fileContent = await readFile(file_path, 'utf-8');
    
    // 解析 CSV (跳過第一行的欄位說明)
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      bom: true  // 處理 UTF-8 BOM
    });
    
    // 篩選
    let filteredRecords = records.filter(record => {
      // 鄉鎮市區篩選
      if (filters.district?.length) {
        if (!filters.district.some(d => record['鄉鎮市區']?.includes(d))) {
          return false;
        }
      }
      
      // 建物型態篩選
      if (filters.building_type?.length) {
        if (!filters.building_type.some(t => record['建物型態']?.includes(t))) {
          return false;
        }
      }
      
      // 價格篩選
      const price = parseInt(record['總價元']) || 0;
      if (filters.min_price && price < filters.min_price) return false;
      if (filters.max_price && price > filters.max_price) return false;
      
      // 面積篩選
      const area = parseFloat(record['建物移轉總面積平方公尺']) || 0;
      if (filters.min_area && area < filters.min_area) return false;
      if (filters.max_area && area > filters.max_area) return false;
      
      // 單價篩選
      const unitPrice = parseInt(record['單價元平方公尺']) || 0;
      if (filters.min_unit_price && unitPrice < filters.min_unit_price) return false;
      if (filters.max_unit_price && unitPrice > filters.max_unit_price) return false;
      
      // 電梯篩選
      if (filters.has_elevator !== undefined) {
        const hasElevator = record['電梯'] === '有';
        if (filters.has_elevator && !hasElevator) return false;
      }
      
      // 排除特殊交易
      if (filters.exclude_special) {
        const note = record['備註'] || '';
        const specialKeywords = ['親友', '員工', '特殊關係', '急買急賣', '債權債務'];
        if (specialKeywords.some(kw => note.includes(kw))) {
          return false;
        }
      }
      
      return true;
    });
    
    // 排序
    if (sort_by) {
      const sortFields = {
        'price': '總價元',
        'unit_price': '單價元平方公尺',
        'area': '建物移轉總面積平方公尺',
        'date': '交易年月日'
      };
      const sortField = sortFields[sort_by];
      
      filteredRecords.sort((a, b) => {
        const aVal = parseFloat(a[sortField]) || 0;
        const bVal = parseFloat(b[sortField]) || 0;
        return sort_order === 'desc' ? bVal - aVal : aVal - bVal;
      });
    }
    
    // 限制筆數
    const limitedRecords = filteredRecords.slice(0, limit);
    
    // 篩選欄位
    const formattedRecords = limitedRecords.map(record => {
      const minimal = {
        address: record['土地區段位置或建物區門牌'],
        price: parseInt(record['總價元']) || 0,
        unit_price: parseInt(record['單價元平方公尺']) || 0,
        area: parseFloat(record['建物移轉總面積平方公尺']) || 0,
        building_type: record['建物型態']
      };
      
      if (fields === 'minimal') return minimal;
      
      const standard = {
        ...minimal,
        district: record['鄉鎮市區'],
        transaction_date: record['交易年月日'],
        floor: `${record['移轉層次']}/${record['總樓層數']}`,
        layout: `${record['建物現況格局-房']}房${record['建物現況格局-廳']}廳${record['建物現況格局-衛']}衛`,
        has_elevator: record['電梯'] === '有',
        parking_price: parseInt(record['車位總價元']) || 0
      };
      
      if (fields === 'standard') return standard;
      
      // full
      return {
        ...standard,
        land_area: parseFloat(record['土地移轉總面積平方公尺']) || 0,
        main_area: parseFloat(record['主建物面積']) || 0,
        accessory_area: parseFloat(record['附屬建物面積']) || 0,
        balcony_area: parseFloat(record['陽台面積']) || 0,
        parking_area: parseFloat(record['車位移轉總面積平方公尺']) || 0,
        zoning: record['都市土地使用分區'],
        main_use: record['主要用途'],
        material: record['主要建材'],
        has_management: record['有無管理組織'] === '有',
        note: record['備註'],
        serial_number: record['編號']
      };
    });
    
    // 統計資訊
    const stats = {
      total_records: records.length,
      filtered_records: filteredRecords.length,
      returned_records: formattedRecords.length,
      avg_price: filteredRecords.length > 0 
        ? Math.round(filteredRecords.reduce((sum, r) => sum + (parseInt(r['總價元']) || 0), 0) / filteredRecords.length)
        : 0,
      avg_unit_price: filteredRecords.length > 0
        ? Math.round(filteredRecords.reduce((sum, r) => sum + (parseInt(r['單價元平方公尺']) || 0), 0) / filteredRecords.length)
        : 0
    };
    
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: true,
          file_path: file_path,
          stats: stats,
          filters_applied: filters,
          records: formattedRecords
        }, null, 2)
      }]
    };
    
  } catch (error) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          success: false,
          error: error.message,
          file_path: file_path
        }, null, 2)
      }],
      isError: true
    };
  }
}
