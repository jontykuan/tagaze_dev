import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import TestRenderer, { act } from 'react-test-renderer';
import { ErrorBoundary } from './ErrorBoundary';
import { terminalStore } from '../store/terminalStore';

describe('ErrorBoundary Gauntlet', () => {
  it('catches render error, renders recovery card, and resets on click', () => {
    let shouldThrow = true;
    const TestComponent: React.FC = () => {
      if (shouldThrow) {
        throw new Error('Test crash in child component');
      }
      return <>{'Normal Content'}</>;
    };

    // Suppress React error boundary console noise
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    // Mock fetch for telemetry
    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) } as any)
    );

    let renderer: any;
    act(() => {
      renderer = TestRenderer.create(
        <ErrorBoundary>
          <TestComponent />
        </ErrorBoundary>
      );
    });

    const rootStr = JSON.stringify(renderer.toJSON());
    expect(rootStr).toContain('系統異常');
    expect(rootStr).toContain('重置狀態並返回冒險公會');
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/telemetry/error'),
      expect.objectContaining({ method: 'POST' })
    );

    // Find recovery button and trigger onPress after fixing cause
    const actionBtns = renderer.root.findAll((el: any) => typeof el.props.onPress === 'function');
    expect(actionBtns.length).toBeGreaterThan(0);

    shouldThrow = false;
    act(() => {
      actionBtns[0].props.onPress();
    });

    expect(terminalStore.activeTopTab).toBe('action');

    const recoveredStr = JSON.stringify(renderer.toJSON());
    expect(recoveredStr).not.toContain('系統異常');
    expect(recoveredStr).toContain('Normal Content');

    consoleSpy.mockRestore();
    fetchSpy.mockRestore();
  });
});

