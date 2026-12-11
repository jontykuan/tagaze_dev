import fs from 'fs';
import path from 'path';

interface AssetTicket {
  id: string;
  targetResolution: string;
  format: string;
  outputName: string;
}

export class AssetPipelineRunner {
  private ticketDir = path.join(process.cwd(), '.scratch/assets/tickets');
  private logFile = path.join(process.cwd(), '.scratch/assets/rejection_log.json');
  private outputDir = path.join(process.cwd(), 'src/mobile/assets');

  constructor() {
    if (!fs.existsSync(this.ticketDir)) fs.mkdirSync(this.ticketDir, { recursive: true });
    if (!fs.existsSync(this.outputDir)) fs.mkdirSync(this.outputDir, { recursive: true });
  }

  public parseTicket(ticketId: string): AssetTicket | null {
    const ticketPath = path.join(this.ticketDir, `${ticketId}.json`);
    if (!fs.existsSync(ticketPath)) return null;
    return JSON.parse(fs.readFileSync(ticketPath, 'utf8'));
  }

  public logRejection(ticketId: string, reason: string, source: 'AI' | 'HUMAN') {
    const entry = {
      timestamp: new Date().toISOString(),
      ticketId,
      reason,
      source
    };
    
    let logs = [];
    if (fs.existsSync(this.logFile)) {
      logs = JSON.parse(fs.readFileSync(this.logFile, 'utf8'));
    }
    logs.push(entry);
    fs.writeFileSync(this.logFile, JSON.stringify(logs, null, 2));
  }

  public aiUsabilityCheck(ticket: AssetTicket): { passed: boolean; reason?: string } {
    const outputPath = path.join(this.outputDir, ticket.outputName);
    if (!fs.existsSync(outputPath)) {
      return { passed: false, reason: `Output file ${ticket.outputName} not found` };
    }
    // Simple mock validation for image format (must end in .png if format is png)
    if (ticket.format === 'png' && !outputPath.endsWith('.png')) {
      return { passed: false, reason: 'Invalid format: Expected PNG' };
    }
    return { passed: true };
  }
}

import { fileURLToPath } from 'url';

// CLI Execution Wrapper
const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').includes('forge_assets');
if (isMain) {
  const args = process.argv.slice(2);
  const ticketId = args[0];
  if (!ticketId) {
    console.error('Usage: npm run forge:assets <ticket-id>');
    process.exit(1);
  }

  const runner = new AssetPipelineRunner();
  const ticket = runner.parseTicket(ticketId);

  if (!ticket) {
    console.error(`Ticket ${ticketId} not found.`);
    process.exit(1);
  }

  console.log(`[Stage 2] Executing agent-sprite-forge for ticket ${ticketId}...`);
  // (In a real scenario, child_process.execSync('agent-sprite-forge ...') would run here)
  
  console.log(`[Stage 3] Running AI Usability Check...`);
  const check = runner.aiUsabilityCheck(ticket);
  
  if (!check.passed) {
    console.error(`[Stage 3] Failed: ${check.reason}`);
    runner.logRejection(ticketId, check.reason || 'Unknown', 'AI');
    process.exit(1);
  }

  console.log(`[Stage 4] AI Check Passed. Awaiting Human Review.`);
  // (Agent halts here to present the asset to human via artifact)
}
