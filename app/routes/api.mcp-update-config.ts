import { type ActionFunctionArgs } from '@remix-run/node';
import { createScopedLogger } from '~/utils/logger';
import { MCPService, mcpConfigSchema } from '~/lib/services/mcpService';
import { withSecurity } from '~/lib/security';

const logger = createScopedLogger('api.mcp-update-config');

async function updateMcpConfig({ request }: ActionFunctionArgs) {
  try {
    const body = await request.json();
    const parsedConfig = mcpConfigSchema.safeParse(body);

    if (!parsedConfig.success) {
      return Response.json({ error: 'Invalid MCP servers configuration' }, { status: 400 });
    }

    const mcpService = MCPService.getInstance();
    const serverTools = await mcpService.updateConfig(parsedConfig.data);

    return Response.json(serverTools);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    logger.error('Error updating MCP config:', error);
    return Response.json({ error: 'Failed to update MCP config' }, { status: 500 });
  }
}

export const action = withSecurity(updateMcpConfig, {
  rateLimit: true,
  allowedMethods: ['POST'],
});
