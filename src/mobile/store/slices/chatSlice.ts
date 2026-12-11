export type IrcChannel = 'town' | 'party' | 'world' | 'clan' | 'story' | 'private';
export type TopTab = 'story' | 'action' | 'party' | 'region' | 'menu';

export interface IrcMessage {
  id: string;
  channel: IrcChannel;
  sender: string;
  content: string;
  timestamp: number;
  isSystem?: boolean;
  linkTab?: TopTab;
}

export class ChatSlice {
  public activeIrcChannel: IrcChannel = 'town';
  public messages: IrcMessage[] = [];
  public alerts: Record<string, boolean> = {
    story: false,
    action: false,
    party: false,
    region: false,
    menu: false,
    adventure: false
  };

  private notifyFn: () => void;
  private ws: any = null;
  private pollIntervalId: any = null;
  private getSenderIdFn: (() => string) | null = null;

  constructor(notifyFn: () => void) {
    this.notifyFn = notifyFn;
  }

  public initChatSync(getSenderIdFn?: () => string) {
    if (getSenderIdFn) this.getSenderIdFn = getSenderIdFn;
    this.connectWebSocket();
    this.fetchChatHistory();
    if (!this.pollIntervalId && typeof setInterval !== 'undefined') {
      this.pollIntervalId = setInterval(() => {
        this.fetchChatHistory();
      }, 4000);
    }
  }

  private getApiBaseUrl(): string {
    if (typeof window !== 'undefined' && window.location && typeof window.location.origin === 'string') {
      if (window.location.origin.includes('localhost')) {
        return 'http://localhost:3000';
      }
      return '';
    }
    return 'http://localhost:3000';
  }

  private getWsUrl(): string {
    if (typeof window !== 'undefined' && window.location && typeof window.location.host === 'string') {
      if (window.location.origin && window.location.origin.includes('localhost')) {
        return 'ws://localhost:3000/ws';
      }
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${protocol}//${window.location.host}/ws`;
    }
    return 'ws://localhost:3000/ws';
  }

  private connectWebSocket() {
    if (typeof WebSocket === 'undefined') return;
    try {
      const url = this.getWsUrl();
      const socket = new WebSocket(url);

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed.type === 'CHAT' && parsed.data) {
            this.receiveIncomingMessage(parsed.data);
          }
        } catch {}
      };

      socket.onclose = () => {
        this.ws = null;
        if (typeof setTimeout !== 'undefined') {
          setTimeout(() => this.connectWebSocket(), 4000);
        }
      };

      socket.onerror = () => {
        try { socket.close(); } catch {}
      };

      this.ws = socket;
    } catch {}
  }

  public async fetchChatHistory() {
    try {
      const baseUrl = this.getApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/chat/messages?channel=all`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.messages)) {
        let changed = false;
        for (const m of data.messages) {
          if (this.receiveIncomingMessage(m, false)) {
            changed = true;
          }
        }
        if (changed) {
          this.notifyFn();
        }
      }
    } catch {}
  }

  public receiveIncomingMessage(msgObj: any, shouldNotify: boolean = true): boolean {
    if (!msgObj || !msgObj.content) return false;
    const exists = this.messages.some(
      (m) => m.id === msgObj.id || (m.sender === msgObj.senderName && m.content === msgObj.content && Math.abs(m.timestamp - new Date(msgObj.timestamp).getTime()) < 3000)
    );
    if (exists) return false;

    const validChannels: IrcChannel[] = ['town', 'party', 'world', 'clan', 'private', 'story'];
    const ch: IrcChannel = validChannels.includes(msgObj.channelId) ? msgObj.channelId : 'town';

    const newMsg: IrcMessage = {
      id: msgObj.id || `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      channel: ch,
      sender: msgObj.senderName || '冒險者',
      content: msgObj.content,
      timestamp: msgObj.timestamp ? new Date(msgObj.timestamp).getTime() : Date.now(),
      isSystem: msgObj.senderId === 'system' || msgObj.channelId === 'story'
    };

    this.messages.push(newMsg);
    if (shouldNotify) {
      this.notifyFn();
    }
    return true;
  }

  public setActiveIrcChannel(channel: IrcChannel) {
    this.activeIrcChannel = channel;
    this.notifyFn();
  }

  public sendIrcMessage(content: string, sender: string = '冒險者', senderId?: string): boolean {
    if (!content.trim()) return false;
    const sId = senderId || (this.getSenderIdFn ? this.getSenderIdFn() : 'anon');

    const msg: IrcMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      channel: this.activeIrcChannel,
      sender,
      content,
      timestamp: Date.now()
    };
    this.messages.push(msg);
    this.notifyFn();

    // 1. Send via WebSocket if connected
    if (this.ws && this.ws.readyState === 1) {
      try {
        this.ws.send(JSON.stringify({
          type: 'CHAT',
          channelId: this.activeIrcChannel,
          senderId: sId,
          senderName: sender,
          content
        }));
      } catch {}
    }

    // 2. Send via HTTP POST
    const baseUrl = this.getApiBaseUrl();
    fetch(`${baseUrl}/api/chat/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channelId: this.activeIrcChannel,
        senderId: sId,
        senderName: sender,
        content
      })
    }).catch(() => {});

    return true;
  }

  public sendNpcChatMessage(channel: IrcChannel, speaker: string, content: string): boolean {
    if (!content.trim()) return false;
    const lastMsg = this.messages[this.messages.length - 1];
    if (
      lastMsg &&
      lastMsg.sender === speaker &&
      lastMsg.content === content &&
      Date.now() - lastMsg.timestamp < 3000
    ) {
      return false;
    }
    const msg: IrcMessage = {
      id: `npc_msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      channel,
      sender: speaker,
      content,
      timestamp: Date.now()
    };
    this.messages.push(msg);
    this.notifyFn();
    return true;
  }

  public logSystemEvent(content: string, linkTab?: TopTab) {
    if (linkTab) {
      this.alerts[linkTab] = true;
    }
    const msg: IrcMessage = {
      id: `sys_log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      channel: 'story',
      sender: '系統',
      content,
      timestamp: Date.now(),
      isSystem: true,
      linkTab
    };
    this.messages.push(msg);
    this.notifyFn();
  }

  public broadcastSystemNotice(targetTab: TopTab, noticeText: string) {
    this.alerts[targetTab] = true;
    const msg: IrcMessage = {
      id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      channel: this.activeIrcChannel,
      sender: '系統公告',
      content: noticeText,
      timestamp: Date.now(),
      isSystem: true,
      linkTab: targetTab
    };
    this.messages.push(msg);
    this.notifyFn();
  }

  public clearAlert(tab: TopTab) {
    this.alerts[tab] = false;
    this.notifyFn();
  }

  public reset() {
    this.activeIrcChannel = 'town';
    this.messages = [];
    this.alerts = {
      story: false,
      action: false,
      party: false,
      region: false,
      menu: false,
      adventure: false
    };
  }
}
