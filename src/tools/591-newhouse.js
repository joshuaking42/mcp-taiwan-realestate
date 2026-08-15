/**
 * 591 新建案 MCP Tools
 * 預售屋/新成屋搜尋
 */

// ============ 縣市代碼 ============
export const REGIONS = {
  1: '臺北市', 2: '基隆市', 3: '新北市', 4: '新竹市',
  5: '新竹縣', 6: '桃園市', 7: '苗栗縣', 8: '臺中市',
  10: '彰化縣', 11: '南投縣', 12: '嘉義市', 13: '嘉義縣',
  14: '雲林縣', 15: '臺南市', 17: '高雄市', 19: '屏東縣',
  21: '宜蘭縣', 22: '臺東縣', 23: '花蓮縣'
};

// ============ 臺北市鄉鎮區代碼 ============
export const TAIPEI_SECTIONS = {
  1: '中正區', 2: '大同區', 3: '中山區', 4: '松山區',
  5: '大安區', 6: '萬華區', 7: '信義區', 8: '士林區',
  9: '北投區', 10: '內湖區', 11: '南港區', 12: '文山區'
};

// ============ 建案狀態 ============
export const BUILD_TYPES = {
  1: '預售屋',
  2: '新成屋',
  4: '即將推出'
};

// ============ Tool Definitions ============
export const toolsNewhouse = [
  {
    name: 'build_591_newhouse_url',
    description: '組建 591 新建案搜尋 URL（預售屋/新成屋）',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'number', description: '縣市代碼。1=臺北市, 3=新北市, 6=桃園市, 8=臺中市, 15=臺南市, 17=高雄市' },
        section: { type: 'array', items: { type: 'number' }, description: '鄉鎮區代碼。台北市: 1=中正, 2=大同, 3=中山, 4=松山, 5=大安, 6=萬華, 7=信義, 8=士林, 9=北投, 10=內湖, 11=南港, 12=文山' },
        build_type: { type: 'number', description: '建案狀態。1=預售屋, 2=新成屋, 4=即將推出' },
        unit_price_min: { type: 'number', description: '最低單價（萬/坪）' },
        unit_price_max: { type: 'number', description: '最高單價（萬/坪）' },
        total_price_min: { type: 'number', description: '最低總價（萬）' },
        total_price_max: { type: 'number', description: '最高總價（萬）' },
        room: { type: 'number', description: '房數 (1-5)' },
        keyword: { type: 'string', description: '建案名稱關鍵字' }
      },
      required: ['region']
    }
  },
  {
    name: 'get_591_newhouse_extract_script',
    description: '取得從 591 新建案頁面擷取資料的 JavaScript 腳本',
    inputSchema: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['list', 'detail'], description: 'list=列表頁, detail=建案詳情頁' }
      },
      required: ['type']
    }
  }
];

// ============ Functions ============

export async function build591NewhouseUrl(args) {
  const params = new URLSearchParams();
  
  if (args.region) params.set('regionid', args.region);
  if (args.section?.length) params.set('sectionid', args.section.join(','));
  if (args.build_type) params.set('build_type', args.build_type);
  if (args.room) params.set('room', args.room);
  if (args.keyword) params.set('keyword', args.keyword);
  
  // 單價範圍
  if (args.unit_price_min || args.unit_price_max) {
    params.set('unitprice', `${args.unit_price_min || ''},${args.unit_price_max || ''}`);
  }
  
  // 總價範圍
  if (args.total_price_min || args.total_price_max) {
    params.set('totalprice', `${args.total_price_min || ''},${args.total_price_max || ''}`);
  }
  
  const url = `https://newhouse.591.com.tw/list?${params.toString()}`;
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        url,
        region_name: REGIONS[args.region] || args.region,
        next_step: '用 browser_navigate 到此 URL，再用 get_591_newhouse_extract_script 擷取資料'
      }, null, 2)
    }]
  };
}

// ============ Extract Scripts ============

const NEWHOUSE_LIST_SCRIPT = `
(() => {
  const results = [];
  const seen = new Set();
  
  // 建案卡片
  document.querySelectorAll('a[href*="newhouse.591.com.tw/"]').forEach(link => {
    const href = link.getAttribute('href') || '';
    const idMatch = href.match(/newhouse\\.591\\.com\\.tw\\/(\\d+)/);
    if (!idMatch || seen.has(idMatch[1])) return;
    seen.add(idMatch[1]);
    
    const card = link.closest('[class*="item"]') || link;
    const text = card.textContent || '';
    
    // 建案名稱
    const nameEl = card.querySelector('h3, [class*="name"]');
    const name = nameEl?.textContent?.trim() || '';
    if (!name) return;
    
    // 單價: "100~110萬/坪"
    const unitPriceMatch = text.match(/(\\d+)~?(\\d+)?\\s*萬\\/坪/);
    const unitPriceMin = unitPriceMatch ? parseInt(unitPriceMatch[1]) : 0;
    const unitPriceMax = unitPriceMatch && unitPriceMatch[2] ? parseInt(unitPriceMatch[2]) : unitPriceMin;
    
    // 坪數: "18~38坪"
    const areaMatch = text.match(/(\\d+)~?(\\d+)?坪/);
    const areaMin = areaMatch ? parseInt(areaMatch[1]) : 0;
    const areaMax = areaMatch && areaMatch[2] ? parseInt(areaMatch[2]) : areaMin;
    
    // 區域
    const districtMatch = text.match(/([\\u4e00-\\u9fa5]{2,3}區)/);
    const district = districtMatch ? districtMatch[1] : '';
    
    // 房型
    const roomMatch = text.match(/(\\d)房/g);
    const rooms = roomMatch ? roomMatch.map(r => r.replace('房', '')).join(',') : '';
    
    // 狀態
    const isPresale = text.includes('預售屋');
    const isNew = text.includes('新成屋');
    const status = isPresale ? '預售屋' : (isNew ? '新成屋' : '');
    
    results.push({
      id: idMatch[1],
      name,
      district,
      unitPriceRange: unitPriceMin > 0 ? unitPriceMin + '~' + unitPriceMax + '萬/坪' : '價格待定',
      areaRange: areaMin + '~' + areaMax + '坪',
      rooms,
      status,
      url: 'https://newhouse.591.com.tw/' + idMatch[1]
    });
  });
  
  return { count: results.length, data: results };
})()
`;

const NEWHOUSE_DETAIL_SCRIPT = `
(() => {
  const result = {};
  const text = document.body.textContent || '';
  
  result.name = document.querySelector('h1, h2, [class*="name"]')?.textContent?.trim() || '';
  result.address = document.querySelector('[class*="address"]')?.textContent?.trim() || '';
  
  // 單價
  const unitPriceMatch = text.match(/(\\d+)~?(\\d+)?\\s*萬\\/坪/);
  result.unitPriceRange = unitPriceMatch ? unitPriceMatch[0] : '價格待定';
  
  // 坪數範圍
  const areaMatch = text.match(/(\\d+)~(\\d+)坪/);
  result.areaRange = areaMatch ? areaMatch[0] : '';
  
  // 建設公司
  const builderMatch = text.match(/建設公司[：:]?\\s*([\\u4e00-\\u9fa5]+)/);
  result.builder = builderMatch ? builderMatch[1] : '';
  
  // 公設比
  const ratioMatch = text.match(/公設比[：:]?\\s*(\\d+\\.?\\d*)%/);
  result.publicRatio = ratioMatch ? ratioMatch[1] + '%' : '';
  
  // 戶數
  const unitsMatch = text.match(/(\\d+)\\s*戶/);
  result.totalUnits = unitsMatch ? parseInt(unitsMatch[1]) : 0;
  
  return result;
})()
`;

export async function get591NewhouseExtractScript(args) {
  const scripts = {
    list: NEWHOUSE_LIST_SCRIPT,
    detail: NEWHOUSE_DETAIL_SCRIPT
  };
  
  const script = scripts[args.type] || NEWHOUSE_LIST_SCRIPT;
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        type: args.type,
        script: script.trim(),
        usage: '用 browser_evaluate 執行此腳本'
      }, null, 2)
    }]
  };
}
