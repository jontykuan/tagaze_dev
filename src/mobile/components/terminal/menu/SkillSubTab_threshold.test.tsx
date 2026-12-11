import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import TestRenderer, { act } from 'react-test-renderer';
import { terminalStore } from '../../../../mobile/store/terminalStore';
import { SkillSubTab } from './SkillSubTab';
import { SetupSubTab } from './SetupSubTab';

describe('SkillSubTab & SetupSubTab Dual-Mode Integration Test (Slice A4)', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
    terminalStore.learnedSkills = ['SK10101'];
    terminalStore.skillThresholdMode = 'simple';
    terminalStore.skillThresholds = {
      'SK10101': { type: 'ALWAYS' }
    };
    terminalStore.formulaSlots = [null, null, null];
  });

  it('renders simple mode and allows setting threshold condition and adjusting value', () => {
    let renderer: any;
    act(() => {
      renderer = TestRenderer.create(<SkillSubTab />);
    });

    const root = renderer.root;
    const allButtons = root.findAll((node: any) => typeof node.props?.onPress === 'function');
    const hpLtBtn = allButtons.find((b: any) => {
      const texts = b.findAll((n: any) => {
        const text = Array.isArray(n.props?.children) ? n.props.children.join('') : String(n.props?.children || '');
        return text.includes('[自身HP<]');
      });
      return texts.length > 0;
    });
    expect(hpLtBtn).toBeDefined();

    act(() => {
      hpLtBtn.props.onPress();
    });

    expect(terminalStore.skillThresholds['SK10101']).toEqual({
      type: 'SELF_HP_LT',
      value: 50
    });
  });

  it('switches to advanced mode via SetupSubTab and creates formula components in SkillSubTab', () => {
    let setupRenderer: any;
    act(() => {
      setupRenderer = TestRenderer.create(<SetupSubTab />);
    });

    const setupButtons = setupRenderer.root.findAll((node: any) => typeof node.props?.onPress === 'function');
    const advancedBtn = setupButtons.find((b: any) => {
      const texts = b.findAll((n: any) => {
        const text = Array.isArray(n.props?.children) ? n.props.children.join('') : String(n.props?.children || '');
        return text.includes('[進階公式模式]');
      });
      return texts.length > 0;
    });
    expect(advancedBtn).toBeDefined();

    act(() => {
      advancedBtn.props.onPress();
    });

    expect(terminalStore.skillThresholdMode).toBe('advanced');
    expect(terminalStore.skillThresholds['SK10101']).toBeNull();

    // Now render SkillSubTab in advanced mode
    let skillRenderer: any;
    act(() => {
      skillRenderer = TestRenderer.create(<SkillSubTab />);
    });

    const skillButtons = skillRenderer.root.findAll((node: any) => typeof node.props?.onPress === 'function');
    const addNodeBtn = skillButtons.find((b: any) => {
      const texts = b.findAll((n: any) => {
        const text = Array.isArray(n.props?.children) ? n.props.children.join('') : String(n.props?.children || '');
        return text.includes('[+ 元件]');
      });
      return texts.length > 0;
    });
    expect(addNodeBtn).toBeDefined();

    act(() => {
      addNodeBtn.props.onPress();
    });

    expect(terminalStore.formulaSlots[0]).toBeDefined();
    expect(terminalStore.formulaSlots[0]?.length).toBe(1);
    expect(terminalStore.formulaSlots[0]?.[0].metric).toBe('HP_PCT');

    // Re-render and assign Slot 1 to skill_power_strike
    act(() => {
      skillRenderer = TestRenderer.create(<SkillSubTab />);
    });
    const updatedButtons = skillRenderer.root.findAll((node: any) => typeof node.props?.onPress === 'function');
    const assignSlot1Btn = updatedButtons.find((b: any) => {
      const texts = b.findAll((n: any) => {
        const text = Array.isArray(n.props?.children) ? n.props.children.join('') : String(n.props?.children || '');
        return text === '[公式 1]';
      });
      return texts.length > 0;
    });
    expect(assignSlot1Btn).toBeDefined();

    act(() => {
      assignSlot1Btn.props.onPress();
    });

    expect(terminalStore.skillThresholds['SK10101']).toEqual({ slot: 1 });
  });
});
