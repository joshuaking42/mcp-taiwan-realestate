/**
 * 591 租屋網 MCP Tools
 * 設計給 Claude Code 使用 — 提供 URL 組建 + 擷取指引
 * Claude Code 用自己的 browser_* 工具執行實際操作
 */

// ============ 縣市代碼 ============
export const REGIONS = {
  1: '臺北市', 2: '基隆市', 3: '新北市', 4: '宜蘭縣',
  5: '新竹市', 6: '新竹縣', 7: '桃園市', 8: '苗栗縣',
  9: '臺中市', 10: '彰化縣', 11: '南投縣', 12: '雲林縣',
  13: '嘉義市', 14: '嘉義縣', 15: '臺南市', 17: '高雄市',
  19: '屏東縣', 21: '臺東縣', 22: '花蓮縣', 23: '澎湖縣',
  24: '金門縣', 25: '連江縣'
};

// ============ 類型代碼 ============
export const KIND_TYPES = {
  0: '不限', 1: '整層住家', 2: '獨立套房',
  3: '分租套房', 4: '雅房', 8: '車位', 24: '其他'
};

// ============ 臺北市鄉鎮區代碼 ============
export const TAIPEI_SECTIONS = {
  1: '中正區', 2: '大同區', 3: '中山區', 4: '松山區',
  5: '大安區', 6: '萬華區', 7: '信義區', 8: '士林區',
  9: '北投區', 10: '內湖區', 11: '南港區', 12: '文山區'
};

// ============ 新北市鄉鎮區代碼 ============
export const NEW_TAIPEI_SECTIONS = {
  17: '板橋區', 18: '新莊區', 19: '中和區', 20: '永和區',
  21: '土城區', 22: '樹林區', 23: '三重區', 24: '蘆洲區',
  25: '三峽區', 26: '鶯歌區', 27: '淡水區', 28: '汐止區',
  29: '瑞芳區', 30: '五股區', 31: '泰山區', 32: '林口區',
  33: '深坑區', 34: '石碇區', 35: '坪林區', 36: '三芝區',
  37: '石門區', 38: '八里區', 39: '平溪區', 40: '雙溪區',
  41: '貢寮區', 42: '金山區', 43: '萬里區', 44: '烏來區',
  45: '新店區'
};



// ============ Tool Definitions ============
export const tools591 = [
  {
    name: 'build_591_search_url',
    description: '組建 591 租屋網搜尋 URL。回傳 URL 後，請用 browser_navigate 導航到該頁面。',
    inputSchema: {
      type: 'object',
      properties: {
        region: { 
          type: 'number', 
          description: '縣市代碼 (必填)。1=臺北市, 3=新北市, 7=桃園市, 9=臺中市, 15=臺南市, 17=高雄市' 
        },
        section: { 
          type: 'array', 
          items: { type: 'number' }, 
          description: '鄉鎮區代碼陣列。【台北市】1=中正區, 2=大同區, 3=中山區, 4=松山區, 5=大安區, 6=萬華區, 7=信義區, 8=士林區, 9=北投區, 10=內湖區, 11=南港區, 12=文山區。【新北市】17=板橋區, 18=新莊區, 19=中和區, 20=永和區, 21=土城區, 23=三重區, 24=蘆洲區, 27=淡水區, 28=汐止區, 32=林口區, 45=新店區' 
        },
        kind: { 
          type: 'number', 
          description: '類型。1=整層住家, 2=獨立套房, 3=分租套房, 4=雅房' 
        },
        price_min: { type: 'number', description: '最低租金' },
        price_max: { type: 'number', description: '最高租金' },
        area_min: { type: 'number', description: '最小坪數' },
        area_max: { type: 'number', description: '最大坪數' },
        sort: { type: 'string', enum: ['newest', 'price_asc', 'price_desc'], description: '排序' }
      },
      required: ['region']
    }
  },
  {
    name: 'get_591_extract_script',
    description: '取得從 591 頁面擷取資料的 JavaScript 腳本。用 browser_evaluate 執行此腳本。',
    inputSchema: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['list', 'detail'], description: 'list=列表頁, detail=詳情頁' }
      },
      required: ['type']
    }
  },
  {
    name: 'list_591_codes',
    description: '列出 591 的縣市代碼、鄉鎮區代碼、類型代碼對照表',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'number', description: '指定縣市則回傳該縣市的鄉鎮區' }
      }
    }
  }
];



// ============ Functions ============

/**
 * 組建 591 搜尋 URL
 */
export async function build591SearchUrl(args) {
  const params = new URLSearchParams();
  
  if (args.region) params.set('region', args.region);
  if (args.section?.length) params.set('section', args.section.join(','));
  if (args.kind) params.set('kind', args.kind);
  
  if (args.price_min || args.price_max) {
    params.set('price', `${args.price_min || ''},${args.price_max || ''}`);
  }
  if (args.area_min || args.area_max) {
    params.set('area', `${args.area_min || ''},${args.area_max || ''}`);
  }
  
  const sortMap = { 'newest': 'posttime', 'price_asc': 'money_asc', 'price_desc': 'money_desc' };
  if (args.sort && sortMap[args.sort]) {
    params.set('order', sortMap[args.sort]);
  }
  
  const url = `https://rent.591.com.tw/list?${params.toString()}`;
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        url,
        region_name: REGIONS[args.region] || args.region,
        kind_name: KIND_TYPES[args.kind] || '不限',
        next_step: '請執行 browser_navigate 到此 URL，然後用 get_591_extract_script 取得擷取腳本'
      }, null, 2)
    }]
  };
}



/**
 * 列表頁擷取腳本 (已實測 2026-08)
 */
const LIST_EXTRACT_SCRIPT = `
(() => {
  const results = [];
  const seen = new Set();
  
  // 591 用 .recommend-ware 或 .vue-list-rent-item 作為卡片容器
  const cards = document.querySelectorAll('.recommend-ware, .vue-list-rent-item, [class*="rent-item"]');
  
  cards.forEach(card => {
    const titleLink = card.querySelector('a.title[href*="rent.591.com.tw/"]');
    if (!titleLink) return;
    
    const href = titleLink.getAttribute('href') || '';
    const match = href.match(/rent\\.591\\.com\\.tw\\/(\\d+)/);
    if (!match || seen.has(match[1])) return;
    seen.add(match[1]);
    
    const id = match[1];
    const title = titleLink.textContent?.trim() || '';
    const cardText = card.textContent || '';
    
    // 價格格式: "18,000元/月"
    const priceMatch = cardText.match(/([\\d,]+)\\s*元\\/月/);
    const price = priceMatch ? parseInt(priceMatch[1].replace(/,/g, '')) : 0;
    
    // 坪數
    const areaMatch = cardText.match(/([\\d.]+)\\s*坪/);
    const area = areaMatch ? parseFloat(areaMatch[1]) : 0;
    
    // 地址格式: "文山區-興隆路三段"
    const addrMatch = cardText.match(/([\\u4e00-\\u9fa5]{2,3}區)[\\-\\s]*([\\u4e00-\\u9fa5]+路[\\u4e00-\\u9fa5]*段?)/);
    const district = addrMatch ? addrMatch[1] : '';
    const address = addrMatch ? addrMatch[2] : '';
    
    if (price > 0) {
      results.push({ id, title, price, area, district, address, url: href });
    }
  });
  
  return { count: results.length, data: results };
})()
`;



/**
 * 詳情頁擷取腳本
 */
const DETAIL_EXTRACT_SCRIPT = `
(() => {
  const result = {};
  
  result.title = document.querySelector('h1, [class*="title"]')?.textContent?.trim() || '';
  
  const priceEl = document.querySelector('[class*="price"] strong, [class*="rent"]');
  result.price = priceEl ? parseInt(priceEl.textContent.replace(/[^0-9]/g, '')) : 0;
  
  result.address = document.querySelector('[class*="address"]')?.textContent?.trim() || '';
  
  const pageText = document.body.textContent || '';
  const areaMatch = pageText.match(/([\\d.]+)\\s*坪/);
  result.area = areaMatch ? parseFloat(areaMatch[1]) : 0;
  
  const layoutMatch = pageText.match(/(\\d房\\d?廳?\\d?衛?)/);
  result.layout = layoutMatch ? layoutMatch[1] : '';
  
  result.description = document.querySelector('[class*="description"], [class*="content"]')?.textContent?.trim()?.substring(0, 500) || '';
  
  result.images = Array.from(document.querySelectorAll('[class*="photo"] img, [class*="gallery"] img')).map(img => img.src).filter(s => s.startsWith('http')).slice(0, 5);
  
  return result;
})()
`;

/**
 * 取得擷取腳本
 */
export async function get591ExtractScript(args) {
  const { type } = args;
  const script = type === 'detail' ? DETAIL_EXTRACT_SCRIPT : LIST_EXTRACT_SCRIPT;
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        type,
        script: script.trim(),
        usage: '請用 browser_evaluate 執行此腳本，function 參數填入上方 script 內容'
      }, null, 2)
    }]
  };
}

/**
 * 列出代碼對照表
 */
export async function list591Codes(args) {
  const { region } = args;
  
  const result = {
    regions: Object.entries(REGIONS).map(([id, name]) => ({ id: parseInt(id), name })),
    kind_types: Object.entries(KIND_TYPES).map(([id, name]) => ({ id: parseInt(id), name }))
  };
  
  if (region === 1) {
    result.sections = Object.entries(TAIPEI_SECTIONS).map(([id, name]) => ({ id: parseInt(id), name }));
  } else if (region === 3) {
    result.sections = Object.entries(NEW_TAIPEI_SECTIONS).map(([id, name]) => ({ id: parseInt(id), name }));
  }
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify(result, null, 2)
    }]
  };
}
