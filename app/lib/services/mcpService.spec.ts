import { describe, expect, it } from 'vitest';
import { MCPService } from './mcpService';
import { action as updateMcpConfigAction } from '~/routes/api.mcp-update-config';

describe('MCPService configuration', () => {
  it('rejects malformed configurations before replacing active configuration', async () => {
    const service = MCPService.getInstance();

    await expect(
      service.updateConfig({ mcpServers: { invalid: { type: 'streamable-http' } } } as never),
    ).rejects.toThrow();
  });

  it('returns a client error for malformed MCP configuration requests', async () => {
    const response = await updateMcpConfigAction({
      request: new Request('http://localhost/api/mcp-update-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mcpServers: { invalid: { type: 'streamable-http' } } }),
      }),
      params: {},
      context: {},
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Invalid MCP servers configuration' });
  });
});
