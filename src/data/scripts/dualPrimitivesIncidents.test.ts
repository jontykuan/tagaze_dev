import { describe, it, expect } from 'vitest';
import { loadIncidentScriptSync } from './loader';

describe('Slice 08: Seeded Incidents Strict Dual-Phase Primitives (E50001~E50004)', () => {
  const incidentCodes = ['E50001', 'E50002', 'E50003', 'E50004'];

  it.each(incidentCodes)('should enforce strict MOVE or OBJECTIVE phase types in incident %s', (code) => {
    const script = loadIncidentScriptSync(`incidents/${code}.toml`);
    expect(script.metadata.incident_code).toBe(code);

    for (const choice of script.choices) {
      if (choice.inserted_phase) {
        expect(['MOVE', 'OBJECTIVE']).toContain(choice.inserted_phase.phase_type);
      }
      if ((choice as any).replacement_phases) {
        for (const phase of (choice as any).replacement_phases) {
          expect(['MOVE', 'OBJECTIVE']).toContain(phase.phase_type);
        }
      }
    }
  });
});
