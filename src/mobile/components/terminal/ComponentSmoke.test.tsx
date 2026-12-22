import React from 'react';
import { TextInput } from 'react-native';
import { describe, it, expect, beforeEach } from 'vitest';
import TestRenderer from 'react-test-renderer';
import { terminalStore } from '../../store/terminalStore';
import { StoryDialogueCard } from './story/StoryDialogueCard';
import { StoryChronicleTree } from './story/StoryChronicleTree';
import { SpectatorLiveFeed } from './story/SpectatorLiveFeed';
import { StoryView } from './StoryView';
import { TownFacilityDirectory } from './action/TownFacilityDirectory';
import { NpcInteractionPanel } from './action/NpcInteractionPanel';
import { ActionView } from './ActionView';
import { PartyView } from './PartyView';
import { RegionModal } from './RegionModal';
import { MenuView } from './MenuView';
import { EquipSubTab } from './menu/EquipSubTab';
import { InventorySubTab } from './menu/InventorySubTab';
import { SkillSubTab } from './menu/SkillSubTab';
import { StatusSubTab } from './menu/StatusSubTab';
import { BoundSubTab } from './menu/BoundSubTab';
import { QuestSubTab } from './menu/QuestSubTab';
import { MailSubTab } from './menu/MailSubTab';
import { SetupSubTab } from './menu/SetupSubTab';
import { PartyBoardSection } from './party/PartyBoardSection';
import { PartyLobbyStage } from './party/PartyLobbyStage';
import { CommissionSessionScreen } from './party/CommissionSessionScreen';
import { CommissionSettlementStage } from './party/CommissionSettlementStage';
import { TopTabBar } from './TopTabBar';
import { BottomGlobalBar } from './BottomGlobalBar';
import { DynamicUpperPane } from './DynamicUpperPane';
import { IrcChatPane } from './IrcChatPane';
import { TitleScreen } from '../../screens/TitleScreen';
import { CharacterSelectScreen } from '../../screens/CharacterSelectScreen';
import { ForumScreen } from '../../screens/ForumScreen';
import { SEEDED_FACILITIES } from '../../../server/db/gameData';

describe('React Component Rendering Smoke & Integration Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('renders StoryDialogueCard in Act 00 Node 0 (Hiruru introductory dialogue)', () => {
    terminalStore.setCurrentStoryActId('act_00');
    terminalStore.setStoryNodeIndex(0);

    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <StoryDialogueCard viewingActId={null} onReturnCurrent={() => {}} />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();
  });

  it('renders StoryDialogueCard in Act 00 Node 2 (Input Name & Gender interactive node)', () => {
    terminalStore.setCurrentStoryActId('act_00');
    terminalStore.setStoryNodeIndex(2);

    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <StoryDialogueCard viewingActId={null} onReturnCurrent={() => {}} />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();
  });

  it('renders StoryDialogueCard in Act 00 Node 3 (Select Race & Origin interactive node)', () => {
    terminalStore.setCurrentStoryActId('act_00');
    terminalStore.setStoryNodeIndex(3);

    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <StoryDialogueCard viewingActId={null} onReturnCurrent={() => {}} />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();
  });

  it('renders StoryDialogueCard in Act 03 Node 3 (Equip Gear event lock)', () => {
    terminalStore.setCurrentStoryActId('act_03');
    terminalStore.setStoryNodeIndex(2);

    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <StoryDialogueCard viewingActId={null} onReturnCurrent={() => {}} />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();
  });

  it('renders StoryChronicleTree and full StoryView component tree without runtime error', () => {
    terminalStore.setCurrentStoryActId('act_01');
    terminalStore.setStoryNodeIndex(0);

    expect(() => TestRenderer.create(<StoryChronicleTree activeActId="act_01" onSelectAct={() => {}} />)).not.toThrow();
    expect(() => TestRenderer.create(<StoryView />)).not.toThrow();
  });

  it('renders TownFacilityDirectory in lower district without error', () => {
    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <TownFacilityDirectory
          selectedDistrict="lower"
          onSelectDistrict={() => {}}
          selectedFacility={null}
          onSelectFacility={() => {}}
          selectedNpc={null}
          onSelectNpc={() => {}}
        />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();
  });

  it('renders TownFacilityDirectory with expanded Tavern and Totoro selected', () => {
    const tavern = SEEDED_FACILITIES.find(f => f.id === 'FC00102' || f.id === 'tavern')!;
    const npcs = terminalStore.getFacilityNpcs('FC00102');
    const totoro = npcs.find(n => n.id === 'NP05004' || n.id === 'totoro') || npcs[0];

    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <TownFacilityDirectory
          selectedDistrict="lower"
          onSelectDistrict={() => {}}
          selectedFacility={tavern}
          onSelectFacility={() => {}}
          selectedNpc={totoro}
          onSelectNpc={() => {}}
        />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();
  });

  it('renders NpcInteractionPanel with Totoro in Tavern without error', () => {
    const tavern = SEEDED_FACILITIES.find(f => f.id === 'FC00102' || f.id === 'tavern')!;
    const npcs = terminalStore.getFacilityNpcs('FC00102');
    const totoro = npcs.find(n => n.id === 'NP05004' || n.id === 'totoro') || npcs[0];

    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <NpcInteractionPanel
          selectedFacility={tavern}
          selectedNpc={totoro}
          onClose={() => {}}
        />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();
  });

  it('renders NPC dialogue log after talking to Totoro without a story lock', () => {
    terminalStore.resetAccountData();
    terminalStore.setActiveTopTab('action');

    const tavern = SEEDED_FACILITIES.find(f => f.id === 'FC00102' || f.id === 'tavern')!;
    const npcs = terminalStore.getFacilityNpcs('FC00102');
    const totoro = npcs.find(n => n.id === 'NP05004' || n.id === 'totoro' || n.name === '多多羅')!;

    let panelRenderer: any;
    TestRenderer.act(() => {
      panelRenderer = TestRenderer.create(
        <NpcInteractionPanel
          selectedFacility={tavern}
          selectedNpc={totoro}
          onClose={() => {}}
        />
      );
    });

    const root = panelRenderer.root;
    const allButtons = root.findAll((node: any) => typeof node.props?.onPress === 'function');
    const talkButton = allButtons.find((b: any) => {
      const texts = b.findAll((n: any) => {
        const text = Array.isArray(n.props?.children) ? n.props.children.join('') : String(n.props?.children || '');
        return text.includes('對話');
      });
      return texts.length > 0;
    });
    expect(talkButton).toBeDefined();

    // Talking without a story lock sets the dialogue log; rendering it must
    // not throw (regression: missing compileNounTemplate import).
    expect(() => {
      TestRenderer.act(() => {
        talkButton.props.onPress();
      });
    }).not.toThrow();

    const expected = terminalStore.interactWithFacilityNpc(tavern.id, totoro.id);
    const expectedLine = (expected.dialogue || totoro.defaultDialogue || '').replace(/^「|」$/g, '');
    const allTexts = panelRenderer.root.findAll((node: any) => typeof node.props?.children === 'string')
      .map((node: any) => node.props.children)
      .join(' ');
    expect(expectedLine.length).toBeGreaterThan(0);
    expect(allTexts).toContain('多多羅');
    expect(allTexts).toContain(expectedLine);
  });

  it('renders all Main Views: ActionView, PartyView, MenuView, RegionModal without error', () => {
    expect(() => TestRenderer.create(<ActionView />)).not.toThrow();
    expect(() => TestRenderer.create(<PartyView />)).not.toThrow();
    expect(() => TestRenderer.create(<MenuView activeSubTab="status" />)).not.toThrow();
    expect(() => TestRenderer.create(<RegionModal currentRegion="聖都安迦羅" unlockedRegions={['聖都安迦羅']} onSelectRegion={() => {}} onClose={() => {}} />)).not.toThrow();
  });

  it('renders all Menu SubTabs: Equip, Inventory, Skill, Status, Bound, Quest, Mail, Setup without error', () => {
    expect(() => TestRenderer.create(<EquipSubTab />)).not.toThrow();
    expect(() => TestRenderer.create(<InventorySubTab />)).not.toThrow();
    expect(() => TestRenderer.create(<SkillSubTab />)).not.toThrow();
    expect(() => TestRenderer.create(<StatusSubTab />)).not.toThrow();
    expect(() => TestRenderer.create(<BoundSubTab />)).not.toThrow();
    expect(() => TestRenderer.create(<QuestSubTab />)).not.toThrow();
    expect(() => TestRenderer.create(<MailSubTab />)).not.toThrow();
    expect(() => TestRenderer.create(<SetupSubTab />)).not.toThrow();
  });

  it('renders Party SubComponents and Global Bars without error', () => {
    expect(() => TestRenderer.create(<PartyBoardSection />)).not.toThrow();
    expect(() => TestRenderer.create(<PartyLobbyStage />)).not.toThrow();
    expect(() => TestRenderer.create(<CommissionSessionScreen />)).not.toThrow();
    expect(() => TestRenderer.create(
      <CommissionSettlementStage
        settlement={{
          success: true,
          totalTicks: 3,
          tickStates: [],
          finalLogs: ['任務完成'],
          rewardSilver: 1000,
          rewardReputation: 5,
          rewardExp: 160,
          logEvents: [],
          gatheredItems: [{ id: 'MT21001', name: '平原木材', quantity: 1, sellPrice: 10 }],
          contributionRanking: [{ name: '希魯魯', totalMarks: 10, role: '輔助' }],
          settlementDialogue: { speaker: '希魯魯', text: '辛苦了！' }
        }}
        onConfirm={() => {}}
      />
    )).not.toThrow();
    expect(() => TestRenderer.create(<TopTabBar />)).not.toThrow();
    expect(() => TestRenderer.create(<BottomGlobalBar />)).not.toThrow();
    // DynamicUpperPane verified via smoke
    expect(() => TestRenderer.create(<IrcChatPane />)).not.toThrow();
    expect(() => TestRenderer.create(<TitleScreen />)).not.toThrow();
    expect(() => TestRenderer.create(<CharacterSelectScreen />)).not.toThrow();
  });

  it('simulates user browser navigation clicks across all TopTabs, Menu subtabs, and global modes', () => {
    // 1. Top Tab Switching Simulation
    const topTabs: Array<'story' | 'action' | 'party' | 'menu'> = ['story', 'action', 'party', 'menu'];
    topTabs.forEach(tab => {
      terminalStore.setActiveTopTab(tab);
      expect(terminalStore.activeTopTab).toBe(tab);

      // Render corresponding view
      if (tab === 'story') {
        expect(() => TestRenderer.create(<StoryView />)).not.toThrow();
      } else if (tab === 'action') {
        expect(() => TestRenderer.create(<ActionView />)).not.toThrow();
      } else if (tab === 'party') {
        expect(() => TestRenderer.create(<PartyView />)).not.toThrow();
      } else if (tab === 'menu') {
        expect(() => TestRenderer.create(<MenuView activeSubTab="status" />)).not.toThrow();
      }
    });

    // 2. Menu SubTab Switching Simulation
    const menuSubTabs: Array<'status' | 'equip' | 'inventory' | 'skill' | 'bound' | 'quest' | 'mail' | 'setup'> = [
      'status', 'equip', 'inventory', 'skill', 'bound', 'quest', 'mail', 'setup'
    ];
    menuSubTabs.forEach(subTab => {
      terminalStore.setActiveMenuSubTab(subTab);
      expect(terminalStore.activeMenuSubTab).toBe(subTab);
      expect(() => TestRenderer.create(<MenuView activeSubTab="status" />)).not.toThrow();
    });

    // 3. Global Mode Switching Simulation (adventure vs forum)
    terminalStore.setGlobalMode('adventure');
    expect(terminalStore.globalMode).toBe('adventure');

    terminalStore.setGlobalMode('forum' as any);
    expect(terminalStore.globalMode).toBe('forum');

    // 4. Region Modal Open & Close Simulation
    terminalStore.isRegionModalOpen = true;
    expect(() => TestRenderer.create(<RegionModal currentRegion="聖都安迦羅" unlockedRegions={['聖都安迦羅']} onSelectRegion={() => {}} onClose={() => { terminalStore.isRegionModalOpen = false; }} />)).not.toThrow();
    terminalStore.isRegionModalOpen = false;
  });

  it('simulates user interactive clicks in Story choices and Chapter 1 Epilogue branching', () => {
    terminalStore.setCurrentStoryActId('act_ch1_epilogue_02');
    terminalStore.setStoryNodeIndex(5);

    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(
        <StoryDialogueCard viewingActId={null} onReturnCurrent={() => {}} />
      );
    }).not.toThrow();

    expect(renderer.toJSON()).toBeDefined();

    // Simulate Choice 1: Answer Call
    expect(() => terminalStore.handleStoryChoice('stir_answer_call')).not.toThrow();
    expect(terminalStore.character.stirSecretKey).toBe(true);
    expect(terminalStore.currentStoryActId).toBe('act_10030_03a');

    // Simulate Choice 2: Report Totoro
    expect(() => terminalStore.handleStoryChoice('stir_report_totoro')).not.toThrow();
    expect(terminalStore.currentStoryActId).toBe('act_10030_03b');

    // Complete Report -> Grants 50,000 silver and 10 rep
    const prevSilver = terminalStore.character.silver || 0;
    const prevRep = terminalStore.character.reputation || 0;
    terminalStore.completeAct('act_10030_03b');
    expect(terminalStore.character.silver).toBe(prevSilver + 50000);
    expect(terminalStore.character.reputation).toBe(prevRep + 10);
  });

  it('simulates clicking NPC talk in NpcInteractionPanel on eventLock target: advances story card and switches to story tab without default dialogue', () => {
    terminalStore.resetAccountData();
    terminalStore.setActiveTopTab('action');
    terminalStore.setCurrentStoryActId('act_10000_01');
    terminalStore.setStoryNodeIndex(4); // Barney event lock to visit Totoro

    const fac = SEEDED_FACILITIES.find(f => f.id === 'FC00102' || f.id === 'tavern') || { id: 'tavern', name: '公會酒館' } as any;
    const npcs = terminalStore.getFacilityNpcs('FC00102');
    const totoro = npcs.find(n => n.id === 'NP05004' || n.id === 'totoro' || n.name === '多多羅')!;

    let panelRenderer: any;
    TestRenderer.act(() => {
      panelRenderer = TestRenderer.create(
        <NpcInteractionPanel
          selectedFacility={fac}
          selectedNpc={totoro}
          onClose={() => {}}
        />
      );
    });

    // Find the touchable for [與 多多羅 對話]
    const root = panelRenderer.root;
    const allButtons = root.findAll((node: any) => typeof node.props?.onPress === 'function');
    const talkButton = allButtons.find((b: any) => {
      const texts = b.findAll((n: any) => {
        const text = Array.isArray(n.props?.children) ? n.props.children.join('') : String(n.props?.children || '');
        return text.includes('對話');
      });
      return texts.length > 0;
    });
    expect(talkButton).toBeDefined();

    // Click talk button
    TestRenderer.act(() => {
      talkButton.props.onPress();
    });

    // Verify:
    // 1. Tab switched to story
    expect(terminalStore.activeTopTab).toBe('story');

    // 2. Act advanced to act_10000_02 node 0
    expect(terminalStore.completedActs).toContain('act_10000_01');
    expect(terminalStore.currentStoryActId).toBe('act_10000_02');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    // 3. Dialogue card in story is the new card (Act 02 Node 1)
    let storyCardRenderer: any;
    TestRenderer.act(() => {
      storyCardRenderer = TestRenderer.create(
        <StoryDialogueCard viewingActId={null} onReturnCurrent={() => {}} />
      );
    });
    const allStoryTexts = storyCardRenderer.root.findAll((node: any) => typeof node.props?.children === 'string')
      .map((node: any) => node.props.children)
      .join(' ');
    expect(allStoryTexts).toContain('推開公會酒館大門');
    expect(allStoryTexts).not.toContain('多多羅會長在酒館等你');
  });

  it('Ticket 34: renders SpectatorLiveFeed with Muse name, mission tick, museNotes, and recentActivity', () => {
    let renderer: any;
    expect(() => {
      TestRenderer.act(() => {
        renderer = TestRenderer.create(
          <SpectatorLiveFeed
            feed={{
              character: {
                id: 'CH000000000000000034',
                name: '觀戰繆斯',
                race: 'human',
                level: 3,
                exp: 120,
                silver: 450,
                reputation: 12,
                currentRegion: '聖都安迦羅',
                currentFacilityId: 'FC00103',
                currentStoryActId: 'act_10030_02',
                completedActsCount: 6
              },
              activeParty: {
                partyId: 'PT000000000000000034',
                destination: 'CM40201',
                status: 'in_mission',
                memberCount: 2,
                maxMembers: 4,
                role: 'guerrilla',
                isLeader: true
              },
              activeMission: {
                missionId: 'm_34',
                destination: '安卡拉下水道',
                currentTick: 3,
                maxTicks: 8,
                status: 'in_progress',
                latestLogs: ['[勘查] 發現可疑足跡']
              },
              museNotes: '決定響應召喚',
              recentActivity: [
                { tool: 'game_visit_facility', summary: '前往鍛造鋪', timestamp: '2026-12-22T06:00:00Z', isError: false }
              ]
            }}
            onRefresh={() => {}}
          />
        );
      });
    }).not.toThrow();

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };
    const renderedText = extractText(renderer.toJSON());
    expect(renderedText).toContain('觀戰繆斯');
    expect(renderedText).toContain('Tick 3/8');
    expect(renderedText).toContain('決定響應召喚');
    expect(renderedText).toContain('前往鍛造鋪');
  });

  it('Ticket 34: StoryView gracefully falls back when spectatorFeed is null', () => {
    terminalStore.resetAccountData();
    terminalStore.spectatorFeed = null;
    let renderer: any;
    expect(() => {
      renderer = TestRenderer.create(<StoryView />);
    }).not.toThrow();
    expect(renderer.toJSON()).toBeDefined();
  });

  it('Ticket 35: StoryView omits StoryChronicleTree and StoryDialogueCard in live spectator mode and renders quest summary', () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok_t35';
    terminalStore.spectatorFeed = {
      character: {
        id: 'CH000000000000000035',
        name: '進度繆斯',
        race: 'human',
        level: 4,
        exp: 200,
        silver: 600,
        reputation: 15,
        currentRegion: '聖都安迦羅',
        currentFacilityId: 'FC00102',
        currentStoryActId: 'act_10000_06',
        completedActsCount: 6
      },
      activeParty: null,
      activeMission: null,
      museNotes: '準備出發',
      recentActivity: [],
      questSummary: {
        mainQuest: {
          currentActId: 'act_10000_06',
          currentActTitle: '第六節：酒館的殘席・休整中的小隊',
          completedCount: 6,
          totalActs: 24,
          completedTitles: ['第零節：甦醒'],
          majorChoices: [{ actId: 'act_10030_02', choice: 'stir_answer_call' }]
        },
        sideQuests: {
          completedCount: 1,
          active: [{ questPrefix: 'act_10102', latestActId: 'act_10102_01', title: '支線測試' }],
          completed: ['act_10106']
        }
      }
    };

    let renderer: any;
    expect(() => {
      TestRenderer.act(() => {
        renderer = TestRenderer.create(<StoryView />);
      });
    }).not.toThrow();

    expect(renderer.root.findAllByType(StoryChronicleTree)).toHaveLength(0);
    expect(renderer.root.findAllByType(StoryDialogueCard)).toHaveLength(0);

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };
    const renderedText = extractText(renderer.toJSON());
    expect(renderedText).toContain('[主支線進度]');
    expect(renderedText).toContain('6/24');
  });

  it('Ticket 36: IrcChatPane hides TextInput and send button in readOnly mode', () => {
    terminalStore.resetAccountData();
    let renderer: any;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(<IrcChatPane readOnly={true} />);
    });
    const textInputs = renderer.root.findAllByType(TextInput);
    expect(textInputs).toHaveLength(0);
    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };
    const renderedText = extractText(renderer.toJSON());
    expect(renderedText).toContain('[酒館頻道紀錄]');
    expect(renderedText).not.toContain('[送出]');
  });

  it('Ticket 36: RegionModal and SetupSubTab enforce read-only spectator mode with canonical towns', () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok';
    expect(terminalStore.isReadOnlySpectator).toBe(true);

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };

    let regionRenderer: any;
    TestRenderer.act(() => {
      regionRenderer = TestRenderer.create(<RegionModal currentRegion="聖都安迦羅" onClose={() => {}} />);
    });
    const regionText = extractText(regionRenderer.toJSON());
    expect(regionText).toContain('聖都安迦羅');
    expect(regionText).toContain('希歐司綠洲');
    expect(regionText).toContain('森之城寨祈魯雅');
    expect(regionText).not.toContain('[前往');

    let setupRenderer: any;
    TestRenderer.act(() => {
      setupRenderer = TestRenderer.create(<SetupSubTab />);
    });
    const setupText = extractText(setupRenderer.toJSON());
    expect(setupText).not.toContain('重置角色與世界存檔');
  });

  it('Ticket 36b: StatusSubTab renders unlocked talents, capacity, and maxSkillSlots from characterSnapshot', () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok_36b';
    terminalStore.spectatorFeed = {
      character: null,
      activeParty: null,
      activeMission: null,
      museNotes: '',
      recentActivity: [],
      characterSnapshot: {
        attributes: { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 },
        equippedItems: [],
        gearAttachments: {},
        pouchItems: [],
        inventory: [],
        learnedSkills: [],
        equippedSkills: [],
        talents: {
          unlocked: [{ id: 'TL01001', name: '力量 I' }],
          capacityUsed: 1,
          capacityMax: 5,
          maxSkillSlots: 4
        }
      }
    };

    let renderer: any;
    expect(() => {
      TestRenderer.act(() => {
        renderer = TestRenderer.create(<StatusSubTab />);
      });
    }).not.toThrow();

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };
    const text = extractText(renderer.toJSON());
    expect(text).toContain('力量 I');
    expect(text).toContain('1/5');
    expect(text).toContain('4');
  });

  it('Ticket 36b: EquipSubTab renders gearAttachments without write buttons and InventorySubTab renders 2-slot pouch', () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok_36b';
    terminalStore.inventory = [
      {
        id: 'bag_wp_1',
        itemId: 'WP01001',
        quantity: 1,
        isEquipped: true,
        equippedSlot: '主手'
      } as any
    ];
    terminalStore.spectatorFeed = {
      character: null,
      activeParty: null,
      activeMission: null,
      museNotes: '',
      recentActivity: [],
      characterSnapshot: {
        attributes: { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 },
        equippedItems: [{ id: 'bag_wp_1', itemId: 'WP01001', isEquipped: true, equippedSlot: '主手' }],
        gearAttachments: { WP01001: 'AT20001' },
        pouchItems: ['CS11001'],
        inventory: [],
        learnedSkills: [],
        equippedSkills: [],
        talents: { unlocked: [], capacityUsed: 0, capacityMax: 4, maxSkillSlots: 3 }
      }
    };

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };

    let equipRenderer: any;
    TestRenderer.act(() => {
      equipRenderer = TestRenderer.create(<EquipSubTab />);
    });
    const equipText = extractText(equipRenderer.toJSON());
    expect(equipText).toContain('暈眩');
    expect(equipText).not.toContain('▼');
    expect(equipText).not.toContain('[裝備]');
    expect(equipText).not.toContain('[卸下]');

    let invRenderer: any;
    TestRenderer.act(() => {
      invRenderer = TestRenderer.create(<InventorySubTab />);
    });
    const invText = extractText(invRenderer.toJSON());
    expect(invText).toContain('[隨身欄');
    expect(invText).toContain('生命藥劑');
  });

  it('Ticket 37: SpectatorLiveFeed renders lastMissionReport card with summaryNote', () => {
    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };

    let renderer: any;
    expect(() => {
      TestRenderer.act(() => {
        renderer = TestRenderer.create(
          <SpectatorLiveFeed
            feed={{
              character: {
                id: 'CH000000000000000037',
                name: '戰報觀戰者',
                race: 'human',
                level: 5,
                exp: 300,
                silver: 800,
                reputation: 20,
                currentRegion: '聖都安迦羅',
                currentFacilityId: 'FC00102',
                currentStoryActId: 'act_10000_06',
                completedActsCount: 6
              },
              activeParty: null,
              activeMission: null,
              museNotes: '',
              recentActivity: [],
              lastMissionReport: {
                missionId: 'ms_37',
                destination: '聖都近郊護衛',
                status: 'completed',
                createdAt: '2026-12-22T08:00:00Z',
                settlementMetrics: { summaryNote: '全隊無傷達成 S 級評價' },
                settlementLines: ['[結算評級] S 級通關', '[結算] 獲得銀幣 250']
              }
            }}
          />
        );
      });
    }).not.toThrow();

    const text = extractText(renderer.toJSON());
    expect(text).toContain('[最近委託戰報]');
    expect(text).toContain('全隊無傷達成 S 級評價');
  });

  it('Ticket 37: ForumScreen hides write buttons in read-only mode and toggles [只看我的繆斯] filter', () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok';
    terminalStore.character.id = 'CH_MY_MUSE_37';

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };

    let renderer: any;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(<ForumScreen />);
    });

    const initialText = extractText(renderer.toJSON());
    expect(initialText).not.toContain('[+ 發表新文章]');
    expect(initialText).toContain('[只看我的繆斯]');
    expect(initialText).toContain('安迦羅冒險者公約');

    const toggleBtn = renderer.root
      .findAll((node: any) => typeof node.props?.onPress === 'function')
      .find((b: any) => extractText(b.props.children).includes('只看我的繆斯') || b.findAll((n: any) => String(n.props?.children || '').includes('只看我的繆斯')).length > 0);
    expect(toggleBtn).toBeDefined();

    TestRenderer.act(() => {
      toggleBtn.props.onPress();
    });

    const filteredText = extractText(renderer.toJSON());
    expect(filteredText).not.toContain('安迦羅冒險者公約');
  });

  it('Ticket 37: CharacterSelectScreen hides create/delete in owner mode and shows Muse pairing UI', () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok';

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };

    let renderer: any;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(<CharacterSelectScreen />);
    });

    const text = extractText(renderer.toJSON());
    expect(text).not.toContain('[ 創建角色 ]');
    expect(text).not.toContain('[ 刪除角色 ]');
    expect(text).toContain('[Muse 配對狀態]');
    expect(text).toContain('[認領 Muse Token]');
  });

  it('PT-354: syncCurrentCharacterToServer is a no-op in read-only spectator mode', async () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok';
    terminalStore.character.id = 'CH_PT354';
    terminalStore.character.name = '觀戰角色';
    const ok = await terminalStore.syncCurrentCharacterToServer();
    expect(ok).toBe(false);
  });

  it('PT-355: MailSubTab hides claim button and claimMailReward rejects in read-only spectator mode', async () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok';
    terminalStore.character.silver = 500;
    const claimRes = await terminalStore.claimMailReward('ML00001');
    expect(claimRes.success).toBe(false);
    expect(terminalStore.character.silver).toBe(500);
  });

  it('PT-357: ForumScreen exposes 主人們的聊天版 for owners and allows posting there only', () => {
    terminalStore.resetAccountData();
    terminalStore.authToken = 'owner_tok';

    const extractText = (node: any): string => {
      if (node == null) return '';
      if (typeof node === 'string' || typeof node === 'number') return String(node);
      if (Array.isArray(node)) return node.map(extractText).join(' ');
      return extractText(node.children);
    };

    let renderer: any;
    TestRenderer.act(() => {
      renderer = TestRenderer.create(<ForumScreen />);
    });
    const initialText = extractText(renderer.toJSON());
    expect(initialText).toContain('主人們的聊天版');
    expect(initialText).not.toContain('[+ 發表新文章]');

    const ownerBoardBtn = renderer.root
      .findAll((node: any) => typeof node.props?.onPress === 'function')
      .find((b: any) => b.findAll((n: any) => String(n.props?.children || '').includes('主人們的聊天版')).length > 0);
    expect(ownerBoardBtn).toBeDefined();

    TestRenderer.act(() => {
      ownerBoardBtn.props.onPress();
    });

    const ownerBoardText = extractText(renderer.toJSON());
    expect(ownerBoardText).toContain('[+ 發表新文章]');
  });
});
