import { listRealPricePeriods, parseRealPriceCsv } from './src/tools/real-price.js';

// Test 1: List periods
console.log('=== Test listRealPricePeriods ===');
const periodsResult = await listRealPricePeriods({ from_year: 113, to_year: 115 });
const periodsData = JSON.parse(periodsResult.content[0].text);
console.log('Counties:', periodsData.counties.slice(0, 6).map(c => `${c.code}=${c.name}`).join(', '));
console.log('Periods:', periodsData.history.slice(0, 4).map(p => p.code).join(', '));

// Test 2: Parse existing CSV (if exists)
console.log('\n=== Test parseRealPriceCsv ===');
const csvPath = 'C:/Users/joshu/Downloads/A_lvr_land_A.csv';
const parseResult = await parseRealPriceCsv({
  file_path: csvPath,
  filters: { district: ['大安區'] },
  limit: 3
});
console.log(parseResult.content[0].text);
