import fs from 'fs';
import path from 'path';

export type AuditCategory = 'AUTH' | 'CHAR' | 'ECONOMY' | 'STORY' | 'SYS';

const logDir = path.join(process.cwd(), 'data', 'logs');
const logFile = path.join(logDir, 'audit.log');

export function getAuditLogPath(): string {
  return logFile;
}

export function logAuditEvent(
  category: AuditCategory,
  entityId: string,
  action: string,
  details?: Record<string, any>
): void {
  try {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    const timestamp = new Date().toISOString();
    const detailStr = details
      ? ' ' + Object.entries(details).map(([k, v]) => `${k}: ${v}`).join(', ')
      : '';
    const line = `[${timestamp}] [${category}] [${entityId}] ${action}${detailStr}\n`;
    fs.appendFileSync(logFile, line, 'utf8');
  } catch (err) {
    console.error('[AuditLogger] Failed to write audit event:', err);
  }
}
