#!/usr/bin/env node

/**
 * MCP Taiwan Real Estate Server
 * 台灣不動產資料 MCP Server
 * 
 * 支援：
 * - 591 租屋網搜尋
 * - 內政部實價登錄 Open Data
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Import tool implementations
import { build591SearchUrl, get591ExtractScript, list591Codes, tools591 } from './tools/591-rent.js';
import { build591SaleUrl, build591CommunityUrl, get591SaleExtractScript, toolsSale } from './tools/591-sale.js';
import { build591NewhouseUrl, get591NewhouseExtractScript, toolsNewhouse } from './tools/591-newhouse.js';
import { downloadRealPrice, listRealPricePeriods, parseRealPriceCsv, downloadPresaleProjects, toolsRealPrice } from './tools/real-price.js';

// Create server instance
const server = new Server(
  {
    name: 'taiwan-realestate',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List all available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      ...tools591,
      ...toolsSale,
      ...toolsNewhouse,
      ...toolsRealPrice,
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      // 591 租屋網
      case 'build_591_search_url':
        return await build591SearchUrl(args);
      case 'get_591_extract_script':
        return await get591ExtractScript(args);
      case 'list_591_codes':
        return await list591Codes(args);
      
      // 591 售屋網 + 社區找房
      case 'build_591_sale_url':
        return await build591SaleUrl(args);
      case 'build_591_community_url':
        return await build591CommunityUrl(args);
      case 'get_591_sale_extract_script':
        return await get591SaleExtractScript(args);
      
      // 591 新建案
      case 'build_591_newhouse_url':
        return await build591NewhouseUrl(args);
      case 'get_591_newhouse_extract_script':
        return await get591NewhouseExtractScript(args);
      
      // 內政部實價登錄
      case 'download_presale_projects':
        return await downloadPresaleProjects(args);
      case 'download_real_price':
        return await downloadRealPrice(args);
      case 'list_real_price_periods':
        return await listRealPricePeriods(args);
      case 'parse_real_price_csv':
        return await parseRealPriceCsv(args);
      
      default:
        return {
          content: [
            {
              type: 'text',
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error executing ${name}: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Taiwan Real Estate MCP Server running on stdio');
}

main().catch(console.error);
