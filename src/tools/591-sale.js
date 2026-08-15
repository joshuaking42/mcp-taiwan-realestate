/**
 * 591 售屋網 MCP Tools
 * 中古屋買賣搜尋 + 社區找房
 */

// ============ 縣市代碼 (與租屋相同) ============
export const REGIONS = {
  1: '臺北市', 2: '基隆市', 3: '新北市', 4: '宜蘭縣',
  5: '新竹市', 6: '新竹縣', 7: '桃園市', 8: '苗栗縣',
  9: '臺中市', 10: '彰化縣', 11: '南投縣', 12: '雲林縣',
  13: '嘉義市', 14: '嘉義縣', 15: '臺南市', 17: '高雄市',
  19: '屏東縣', 21: '臺東縣', 22: '花蓮縣'
};

// ============ 臺北市鄉鎮區代碼 ============
export const TAIPEI_SECTIONS = {
  1: '中正區', 2: '大同區', 3: '中山區', 4: '松山區',
  5: '大安區', 6: '萬華區', 7: '信義區', 8: '士林區',
  9: '北投區', 10: '內湖區', 11: '南港區', 12: '文山區'
};

// ============ 房屋類型 ============
export const SALE_KINDS = {
  9: '住宅', 10: '套房', 8: '車位', 22: '法拍屋', 24: '其他'
};

// ============ 房屋型態 ============
export const HOUSE_TYPES = {
  1: '別墅', 2: '透天厝', 3: '公寓', 4: '華廈', 5: '電梯大樓'
};

// ============ Tool Definitions ============
export const toolsSale = [
  {
    name: 'build_591_sale_url',
    description: '組建 591 售屋網（中古屋買賣）搜尋 URL',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'number', description: '縣市代碼。1=臺北市, 3=新北市, 9=臺中市, 15=臺南市, 17=高雄市' },
        section: { type: 'array', items: { type: 'number' }, description: '鄉鎮區代碼。台北市: 1=中正, 2=大同, 3=中山, 4=松山, 5=大安, 6=萬華, 7=信義, 8=士林, 9=北投, 10=內湖, 11=南港, 12=文山' },
        kind: { type: 'number', description: '類型。9=住宅, 10=套房, 8=車位' },
        price_min: { type: 'number', description: '最低總價（萬）' },
        price_max: { type: 'number', description: '最高總價（萬）' },
        area_min: { type: 'number', description: '最小坪數' },
        area_max: { type: 'number', description: '最大坪數' },
        room: { type: 'number', description: '房數 (1-5)' },
        house_type: { type: 'number', description: '型態。3=公寓, 4=華廈, 5=電梯大樓' }
      },
      required: ['region']
    }
  },
  {
    name: 'build_591_community_url',
    description: '組建 591 社區找房搜尋 URL，可搜尋特定社區名稱',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'number', description: '縣市代碼' },
        keyword: { type: 'string', description: '社區名稱關鍵字（如：威均帝璽、信義之星）' },
        section: { type: 'array', items: { type: 'number' }, description: '鄉鎮區代碼' }
      },
      required: ['region']
    }
  },
  {
    name: 'get_591_sale_extract_script',
    description: '取得從 591 售屋頁面擷取資料的 JavaScript 腳本',
    inputSchema: {
      type: 'object',
      properties: {
        type: { type: 'string', enum: ['sale_list', 'community_list', 'community_detail'], description: 'sale_list=售屋列表, community_list=社區列表, community_detail=社區詳情（在售物件）' }
      },
      required: ['type']
    }
  }
];



// ============ Functions ============

/**
 * 組建售屋搜尋 URL
 */
export async function build591SaleUrl(args) {
  const params = new URLSearchParams();
  params.set('shType', 'list');
  
  if (args.region) params.set('regionid', args.region);
  if (args.section?.length) params.set('section', args.section.join(','));
  if (args.kind) params.set('kind', args.kind);
  if (args.house_type) params.set('shape', args.house_type);
  if (args.room) params.set('room', args.room);
  
  if (args.price_min || args.price_max) {
    params.set('price', `${args.price_min || ''},${args.price_max || ''}`);
  }
  if (args.area_min || args.area_max) {
    params.set('area', `${args.area_min || ''},${args.area_max || ''}`);
  }
  
  const url = `https://sale.591.com.tw/?${params.toString()}`;
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        url,
        region_name: REGIONS[args.region] || args.region,
        next_step: '用 browser_navigate 到此 URL，再用 get_591_sale_extract_script type=sale_list 擷取資料'
      }, null, 2)
    }]
  };
}

/**
 * 組建社區找房 URL
 */
export async function build591CommunityUrl(args) {
  let url;
  
  if (args.keyword) {
    // 社區搜尋 — 直接用搜尋功能
    const params = new URLSearchParams();
    params.set('regionId', args.region || 1);
    params.set('keyword', args.keyword);
    url = `https://market.591.com.tw/list?${params.toString()}`;
  } else {
    // 區域瀏覽
    const params = new URLSearchParams();
    params.set('regionId', args.region || 1);
    if (args.section?.length) params.set('sectionId', args.section.join(','));
    url = `https://market.591.com.tw/list?${params.toString()}`;
  }
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        url,
        keyword: args.keyword || '無',
        next_step: args.keyword 
          ? '用 browser_navigate 到此 URL，找到社區後點進去查看在售物件'
          : '用 browser_navigate 到此 URL 瀏覽區域社區列表'
      }, null, 2)
    }]
  };
}



// ============ Extract Scripts ============

const SALE_LIST_SCRIPT = `
(() => {
  const results = [];
  const seen = new Set();
  
  // 售屋卡片選擇器
  document.querySelectorAll('[class*="houseList"] > div, [data-bind*="house"]').forEach(card => {
    const link = card.querySelector('a[href*="sale.591.com.tw"]');
    if (!link) return;
    
    const href = link.getAttribute('href') || '';
    const idMatch = href.match(/\\/(\\d+)\\.html/);
    if (!idMatch || seen.has(idMatch[1])) return;
    seen.add(idMatch[1]);
    
    const text = card.textContent || '';
    const title = card.querySelector('[class*="title"] a, h3 a')?.textContent?.trim() || '';
    
    // 價格: "4,980萬"
    const priceMatch = text.match(/([\\d,]+)\\s*萬/);
    const price = priceMatch ? parseInt(priceMatch[1].replace(/,/g, '')) : 0;
    
    // 坪數: "46.48坪"
    const areaMatch = text.match(/權狀([\\d.]+)坪|([\\d.]+)\\s*坪/);
    const area = areaMatch ? parseFloat(areaMatch[1] || areaMatch[2]) : 0;
    
    // 格局: "4房2廳2衛"
    const layoutMatch = text.match(/(\\d房\\d?廳?\\d?衛?)/);
    const layout = layoutMatch ? layoutMatch[1] : '';
    
    // 區域
    const districtMatch = text.match(/([\\u4e00-\\u9fa5]{2,3}區)/);
    const district = districtMatch ? districtMatch[1] : '';
    
    if (price > 0) {
      results.push({ 
        id: idMatch[1], title, price, area, layout, district, 
        url: href.startsWith('http') ? href : 'https://sale.591.com.tw' + href 
      });
    }
  });
  
  return { count: results.length, data: results };
})()
`;

const COMMUNITY_LIST_SCRIPT = `
(() => {
  const results = [];
  
  document.querySelectorAll('a[href*="market.591.com.tw/"]').forEach(link => {
    const href = link.getAttribute('href') || '';
    const idMatch = href.match(/market\\.591\\.com\\.tw\\/(\\d+)/);
    if (!idMatch) return;
    
    const card = link.closest('div') || link;
    const text = card.textContent || '';
    const name = link.querySelector('[class*="name"], strong')?.textContent?.trim() || link.textContent?.trim() || '';
    
    // 在售物件數
    const countMatch = text.match(/(\\d+)\\s*間/);
    const forSaleCount = countMatch ? parseInt(countMatch[1]) : 0;
    
    // 價格
    const priceMatch = text.match(/([\\d,]+)\\s*萬起/);
    const minPrice = priceMatch ? parseInt(priceMatch[1].replace(/,/g, '')) : 0;
    
    if (name && !results.find(r => r.id === idMatch[1])) {
      results.push({ id: idMatch[1], name, forSaleCount, minPrice, url: href });
    }
  });
  
  return { count: results.length, data: results };
})()
`;

const COMMUNITY_DETAIL_SCRIPT = `
(() => {
  const community = {
    name: document.querySelector('h1, [class*="communityName"]')?.textContent?.trim() || '',
    address: document.querySelector('[class*="address"]')?.textContent?.trim() || ''
  };
  
  const listings = [];
  const seen = new Set();
  
  // 在售物件列表
  document.querySelectorAll('a[href*="sale.591.com.tw"]').forEach(link => {
    const href = link.getAttribute('href') || '';
    const idMatch = href.match(/\\/(\\d+)\\.html/);
    if (!idMatch || seen.has(idMatch[1])) return;
    seen.add(idMatch[1]);
    
    const card = link.closest('[class*="item"], [class*="card"], li') || link;
    const text = card.textContent || '';
    
    // 注意：591 用 <wc-obfuscate-price> 防爬，總價和坪數可能抓不到
    // 但單價（萬/坪）是純文字可以抓
    const unitPriceMatch = text.match(/([\\d.]+)萬\\/坪/);
    const layoutMatch = text.match(/(\\d房\\d?廳?)/);
    const title = card.querySelector('h3')?.textContent?.trim() || '';
    const agent = text.match(/仲介([\\u4e00-\\u9fa5]+)/)?.[1] || '';
    const views = text.match(/(\\d+)人瀏覽/)?.[1] || '';
    
    listings.push({
      id: idMatch[1],
      title,
      layout: layoutMatch ? layoutMatch[1] : '',
      unitPrice: unitPriceMatch ? unitPriceMatch[1] + '萬/坪' : '需看截圖',
      agent,
      views,
      url: href.startsWith('http') ? href : 'https:' + href
    });
  });
  
  return { 
    community, 
    totalListings: listings.length, 
    listings,
    note: '總價和坪數被 591 防爬保護，需用截圖查看'
  };
})()
`;

/**
 * 取得擷取腳本
 */
export async function get591SaleExtractScript(args) {
  const scripts = {
    sale_list: SALE_LIST_SCRIPT,
    community_list: COMMUNITY_LIST_SCRIPT,
    community_detail: COMMUNITY_DETAIL_SCRIPT
  };
  
  const script = scripts[args.type] || SALE_LIST_SCRIPT;
  
  // 社區詳情頁面需要截圖才能看到價格
  const needsScreenshot = args.type === 'community_detail';
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify({
        type: args.type,
        script: script.trim(),
        usage: needsScreenshot 
          ? '1. 先用 browser_take_screenshot 截圖看價格（591 用防爬技術，總價/坪數只能從截圖看）\n2. 再用 browser_evaluate 執行此腳本取得物件連結和房型\n3. 如果有分頁或更多物件，必須滾動/翻頁讀取全部'
          : '用 browser_evaluate 執行此腳本',
        note: needsScreenshot 
          ? '591 社區在售頁面的總價和坪數用 canvas 防爬，程式無法讀取，必須截圖' 
          : null,
        important: needsScreenshot
          ? '【重要】必須完整讀取所有物件，不可遺漏。如果頁面有滾動或分頁，要全部讀完才能回報結果。'
          : null
      }, null, 2)
    }]
  };
}
