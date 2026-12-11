import { checkActionAffordance } from '../../domain/affordance/actionPermissionGate';

export interface ActionGateDeps {
  getAllowedActions: (req: any) => string[];
  getViewport: (req: any) => string;
}

export function createActionGateMiddleware(deps: ActionGateDeps) {
  return (req: any, res: any, next: () => void) => {
    const gateRes = checkActionAffordance(req.body?.action, deps.getAllowedActions(req));
    if (!gateRes.allowed) {
      const payload = { error: 'ACTION_NOT_AFFORDED', message: '[拒絕] 當前狀態無法執行該操作。', viewport: deps.getViewport(req) };
      return typeof res.json === 'function' ? res.status(403).json(payload) : res.status(403).send(payload);
    }
    if (typeof next === 'function') next();
  };
}
