import { extractGameContext } from './contextExtractor';
import { getAvailableWebMcpTools } from './toolRegistry';
export * from './contextExtractor';
export * from './toolRegistry';
export * from './tools/navigationTools';

export function initWebMcpBridge(store: any) {
  if (typeof window === 'undefined') return;

  (window as any).__TAGAZE_WEBMCP__ = {
    getContext: () => Promise.resolve(extractGameContext(store)),
    getTools: () => Promise.resolve(getAvailableWebMcpTools(store)),
    dispatchTool: async (toolName: string, params: any) => {
      const tools = getAvailableWebMcpTools(store);
      const tool = tools.find((t: any) => t.name === toolName);
      if (!tool) {
        return { success: false, error: `Tool ${toolName} not available in current screen context` };
      }
      return tool.execute(params, store);
    }
  };
}
