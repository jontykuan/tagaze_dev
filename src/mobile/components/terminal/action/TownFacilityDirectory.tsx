import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import { SEEDED_FACILITIES, SEEDED_QUEST_ACTS, SEEDED_REGIONS, MasterFacility, MasterNpcEntry, TownDistrictDefinition } from '../../../../server/db/gameData';
import { evaluateEventLock } from '../../../../domain/event/eventLock';

interface TownFacilityDirectoryProps {
  selectedDistrict: string;
  onSelectDistrict: (districtId: string) => void;
  selectedFacility: MasterFacility | null;
  onSelectFacility: (fac: MasterFacility) => void;
  selectedNpc: MasterNpcEntry | null;
  onSelectNpc: (npc: MasterNpcEntry) => void;
}

export const TownFacilityDirectory: React.FC<TownFacilityDirectoryProps> = ({
  selectedDistrict,
  onSelectDistrict,
  selectedFacility,
  onSelectFacility,
  selectedNpc,
  onSelectNpc
}) => {
  const currentRegion = SEEDED_REGIONS.find(r => r.id === terminalStore.currentRegion) || SEEDED_REGIONS[0];
  const districts: TownDistrictDefinition[] = currentRegion.districts || [
    { id: 'upper', name: '上城區', description: '主要城區' }
  ];

  const facilitiesList: MasterFacility[] = terminalStore.dbFacilities && terminalStore.dbFacilities.length > 0
    ? terminalStore.dbFacilities
    : SEEDED_FACILITIES;

  const districtFacilities = facilitiesList.filter(f => {
    if (f.districtId !== selectedDistrict) return false;
    if (f.requiredAct) {
      const isActMet = terminalStore.completedActs.includes(f.requiredAct) ||
                       terminalStore.currentStoryActId === f.requiredAct;
      if (!isActMet) return false;
    }
    if (f.id === 'FC00111' || f.id === 'pigeon_hideout') {
      const flags = (terminalStore.character as any)?.flags || {};
      if (!flags.pigeon_hideout_unlocked || flags.pigeon_hideout_closed) {
        return false;
      }
    }
    return true;
  });

  // Evaluate active quest target for trailing * indicator
  const currentActId = terminalStore.currentStoryActId || 'act_10000_00';
  const activeAct = SEEDED_QUEST_ACTS.find(a => a.id === currentActId) || SEEDED_QUEST_ACTS[0];
  const currentNode = activeAct?.nodes?.[terminalStore.currentStoryNodeIndex] || activeAct?.nodes?.[activeAct.nodes.length - 1];
  const activeLockNode = currentNode?.eventLock ? currentNode : (activeAct?.nodes?.find(n => n.eventLock) || activeAct?.nodes?.[activeAct.nodes.length - 1]);
  const lockResult = evaluateEventLock(activeLockNode?.eventLock, terminalStore.getBlackboardContext());

  const activeTarget = lockResult.isLocked ? lockResult.target : undefined;
  const targetDistrict: string = activeTarget?.district || 'lower';
  const targetFacilityId = activeTarget?.facilityId;

  const facilityNpcs = selectedFacility ? terminalStore.getFacilityNpcs(selectedFacility.id) : [];

  // Visible facilities: if one is selected, only show the selected one (Exclusive Focus)
  const visibleFacilities = selectedFacility
    ? districtFacilities.filter(f => f.id === selectedFacility.id)
    : districtFacilities;

  // Visible NPCs: if one is selected, only show the selected one
  const visibleNpcs = selectedNpc
    ? facilityNpcs.filter(n => n.id === selectedNpc.id)
    : facilityNpcs;

  return (
    <View style={styles.panelBox}>
      <Text style={styles.sectionHeader}>=== 行動 ===</Text>
      <Text style={styles.line}>所在地點：[{currentRegion.name}]</Text>

      {/* Dynamic District Selector */}
      <View style={styles.districtRow}>
        {districts.map(d => {
          const isSelected = selectedDistrict === d.id;
          const isTargetDistrict = targetDistrict === d.id;

          return (
            <TouchableOpacity
              key={d.id}
              style={[
                styles.districtBtn,
                isSelected && styles.districtBtnActive,
                isTargetDistrict && styles.districtBtnTarget
              ]}
              onPress={() => onSelectDistrict(d.id)}
            >
              <Text style={[styles.districtBtnText, isSelected && styles.districtBtnTextActive]}>
                [{d.name}]{isTargetDistrict ? ' *' : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {(() => {
        const activeDistrictDef = districts.find(d => d.id === selectedDistrict);
        return activeDistrictDef ? (
          <Text style={styles.subNote}>分區位置：[{activeDistrictDef.name}] {activeDistrictDef.description}</Text>
        ) : null;
      })()}

      {/* Facility List (Exclusive Focus: only selected facility is rendered when open) */}
      <View style={styles.facilityList}>
        {visibleFacilities.map((fac, idx) => {
          const isSelected = selectedFacility?.id === fac.id;
          const isTargetFac = targetFacilityId === fac.id;

          return (
            <View key={fac.id} style={[styles.facilityCard, isSelected && styles.facilityCardActive]}>
              <TouchableOpacity
                style={styles.facilityTouchHeader}
                onPress={() => onSelectFacility(isSelected ? (null as any) : fac)}
              >
                <View style={styles.facilityTitleRow}>
                  <Text style={[styles.facilityTitle, isSelected && styles.facilityTitleActive]}>
                    {idx + 1}. [{fac.name}]{isTargetFac ? ' *' : ''}
                  </Text>
                  <Text style={styles.expandHintText}>{isSelected ? '▲ [返回設施清單]' : '▼ [進入]'}</Text>
                </View>
                <Text style={styles.facilityDesc}>{fac.description}</Text>
              </TouchableOpacity>

              {/* Resident NPCs of this facility when expanded */}
              {isSelected && (
                <View style={styles.selectedFacilityBox}>
                  <View style={styles.facilityNpcHeaderRow}>
                    <Text style={styles.selectedFacilityHeader}>
                      -- 駐留人員 --
                    </Text>
                    {selectedNpc && (
                      <TouchableOpacity onPress={() => onSelectNpc(null as any)}>
                        <Text style={styles.reselectNpcBtn}>[重選人員]</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {visibleNpcs.length === 0 ? (
                    <Text style={styles.noNpcText}>目前此設施暫無常駐人員。</Text>
                  ) : (
                    <View style={styles.npcList}>
                      {visibleNpcs.map((npc, nIdx) => {
                        const isSelectedNpc = selectedNpc?.id === npc.id;
                        const isTargetNpc = activeTarget?.npcName && (npc.name.includes(activeTarget.npcName) || activeTarget.npcName.includes(npc.name));

                        return (
                          <TouchableOpacity
                            key={npc.id || nIdx}
                            style={[styles.npcCard, isSelectedNpc && styles.npcCardActive]}
                            onPress={() => onSelectNpc(isSelectedNpc ? (null as any) : npc)}
                          >
                            <Text style={[styles.npcName, isSelectedNpc && styles.npcNameActive]}>
                              {nIdx + 1}. [{npc.name}]{isTargetNpc ? ' *' : ''}
                            </Text>
                            <Text style={styles.npcDefaultDialogue} numberOfLines={1}>
                              「{npc.defaultDialogue || '...'}」
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  panelBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgCard,
    padding: 10,
    marginBottom: 12,
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
  },
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4,
  },
  subNote: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginVertical: 4,
  },
  districtRow: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 6,
  },
  districtBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  districtBtnActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
  },
  districtBtnTarget: {
    borderColor: TERMINAL_COLORS.accent,
  },
  districtBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  districtBtnTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  facilityList: {
    gap: 8,
    marginTop: 6,
  },
  facilityCard: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
    padding: 8,
  },
  facilityCardActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.08)',
  },
  facilityHeaderTouch: {
    marginBottom: 4,
  },
  facilityTouchHeader: {
    paddingVertical: 2,
  },
  facilityTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  facilityTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  facilityTitleActive: {
    color: TERMINAL_COLORS.accent,
  },
  expandHintText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#8b949e',
  },
  facilityDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 2,
  },
  selectedFacilityBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#282828',
  },
  selectedFacilityHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 6,
  },
  facilityNpcHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  reselectNpcBtn: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#8b949e',
  },
  noNpcText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    fontStyle: 'italic',
  },
  npcList: {
    gap: 6,
  },
  npcCard: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#0a0d12',
    padding: 8,
  },
  npcCardActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
  },
  npcName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 2,
  },
  npcNameActive: {
    color: TERMINAL_COLORS.accent,
  },
  npcDefaultDialogue: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
  }
});
