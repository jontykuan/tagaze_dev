export interface ViewportData {
  statusText: string;
  locationText: string;
  dialogueText?: string;
  ircLines?: string[];
  actionList: string[];
}

export function formatCompressedViewport(data: ViewportData): string {
  const dialogue = data.dialogueText?.trim() || '(無對話)';
  const irc = data.ircLines?.length ? data.ircLines.join('\n') : '(無新訊息)';
  const actions = data.actionList.map(a => `[${a}]`).join(' ');
  return `=== [STATUS] ===\n${data.statusText}\n\n=== [LOCATION & VIEW] ===\n${data.locationText}\n\n=== [DIALOGUE] ===\n${dialogue}\n\n=== [RECENT IRC] ===\n${irc}\n\n=== [ACTIONS] ===\n${actions}`;
}
