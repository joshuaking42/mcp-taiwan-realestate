import { build591SearchUrl, get591ExtractScript, list591Codes } from './src/tools/591-rent.js';

// Test 1: Build URL
console.log('=== Test build591SearchUrl ===');
const urlResult = await build591SearchUrl({ region: 1, kind: 2, price_max: 20000 });
console.log(urlResult.content[0].text);

// Test 2: Get Extract Script
console.log('\n=== Test get591ExtractScript ===');
const scriptResult = await get591ExtractScript({ type: 'list' });
console.log(scriptResult.content[0].text);

// Test 3: List Codes
console.log('\n=== Test list591Codes ===');
const codesResult = await list591Codes({ region: 1 });
console.log(codesResult.content[0].text);
