import { describe, it, expect, vi } from 'vitest';
import { createActionGateMiddleware } from './actionGateMiddleware';

describe('Slice 19: Action Gate Middleware with Auto-Healing Viewport', () => {
  it('calls next() when action is in allowed whitelist', () => {
    const middleware = createActionGateMiddleware({
      getAllowedActions: () => ['tab:story', 'choose:1'],
      getViewport: () => 'MOCK_VIEWPORT'
    });

    const req: any = { body: { action: 'choose:1' } };
    const res: any = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('rejects un-afforded action with 403 and attaches fresh viewport', () => {
    const middleware = createActionGateMiddleware({
      getAllowedActions: () => ['tab:story', 'choose:1'],
      getViewport: () => 'FRESH_VIEWPORT_TEXT'
    });

    const req: any = { body: { action: 'steal_necklace' } };
    const res: any = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      error: 'ACTION_NOT_AFFORDED',
      message: '[拒絕] 當前狀態無法執行該操作。',
      viewport: 'FRESH_VIEWPORT_TEXT'
    });
  });
});
