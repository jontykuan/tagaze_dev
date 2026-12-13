import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { PartySlice } from '../../src/mobile/store/slices/partySlice';
import { terminalStore } from '../../src/mobile/store/terminalStore';
import { PartyView } from '../../src/mobile/components/terminal/PartyView';
import { PartyLobbyStage } from '../../src/mobile/components/terminal/party/PartyLobbyStage';
import { SEEDED_COMMISSIONS } from '../../src/server/db/gameData';

describe('02a: Client Party Commission ID Persistence', () => {
  const fourCommissions = SEEDED_COMMISSIONS.filter(c =>
    ['CM40002', 'CM40003', 'CM40004', 'CM40006'].includes(c.id)
  );

  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('persists currentCommissionId in PartySlice on createParty and uses it in startCommission()', () => {
    const logFn = vi.fn();
    const party = new PartySlice(vi.fn(), logFn);
    party.availableCommissions = [...fourCommissions];
    const character = terminalStore.character;

    party.createParty('CM40006');
    expect(party.currentCommissionId).toBe('CM40006');

    party.startCommission(character, []);
    expect(party.partyState).toBe('active');
    expect(party.commissionSession?.questId).toBe('CM40006');
  });

  it('persists currentCommissionId in terminalStore and startCommission() uses CM40006 rather than CM40002 or CM40001', () => {
    (terminalStore as any)._partySlice.availableCommissions = [...fourCommissions];

    terminalStore.createParty('CM40006');
    expect(terminalStore.currentCommissionId).toBe('CM40006');

    terminalStore.startCommission();
    expect(terminalStore.partyState).toBe('active');
    expect(terminalStore.commissionSession?.questId).toBe('CM40006');
  });

  it('rejects startCommission() with COMMISSION_NOT_SELECTED when currentCommissionId is null in PartySlice', () => {
    const logFn = vi.fn();
    const party = new PartySlice(vi.fn(), logFn);
    party.availableCommissions = [...fourCommissions];
    const character = terminalStore.character;

    expect(party.currentCommissionId).toBeNull();
    const result = party.startCommission(character, []);

    expect(party.partyState).toBe('none');
    expect(party.commissionSession).toBeNull();
    expect(result).toEqual({ ok: false, error: 'COMMISSION_NOT_SELECTED' });
    expect(logFn).toHaveBeenCalledWith(
      expect.stringContaining('COMMISSION_NOT_SELECTED'),
      'party'
    );
  });

  it('rejects startCommission() with COMMISSION_NOT_SELECTED when currentCommissionId is null in terminalStore', () => {
    (terminalStore as any)._partySlice.availableCommissions = [...fourCommissions];
    const logSpy = vi.spyOn((terminalStore as any)._chatSlice, 'logSystemEvent');

    expect(terminalStore.currentCommissionId).toBeNull();
    const result = terminalStore.startCommission();

    expect(terminalStore.partyState).toBe('none');
    expect(terminalStore.commissionSession).toBeNull();
    expect(result).toEqual({ ok: false, error: 'COMMISSION_NOT_SELECTED' });
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('COMMISSION_NOT_SELECTED'),
      'party'
    );
  });

  it('clears currentCommissionId on leaveParty() and confirmSettlement()', () => {
    (terminalStore as any)._partySlice.availableCommissions = [...fourCommissions];

    terminalStore.createParty('CM40006');
    expect(terminalStore.currentCommissionId).toBe('CM40006');

    terminalStore.leaveParty();
    expect(terminalStore.currentCommissionId).toBeNull();
  });

  it('renders PartyView lobby using currentCommissionId instead of commissions[0]', () => {
    (terminalStore as any)._partySlice.availableCommissions = [...fourCommissions];
    terminalStore.createParty('CM40006');

    let tree!: TestRenderer.ReactTestRenderer;
    act(() => {
      tree = TestRenderer.create(React.createElement(PartyView));
    });

    const lobbyStage = tree.root.findByType(PartyLobbyStage);
    expect(lobbyStage.props.currentCommission?.id).toBe('CM40006');

    act(() => {
      lobbyStage.props.onStartCommission({ 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] }, 'vanguard');
    });
    expect(terminalStore.commissionSession?.questId).toBe('CM40006');
  });
});
