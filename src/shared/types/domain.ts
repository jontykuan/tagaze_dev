export type TacticalPosition = 'scout' | 'work' | 'support' | 'rearguard' | 'forward' | 'vanguard' | 'flank' | 'guerrilla' | 'center' | 'midfielder' | string;
export type TacticalAction = 'combat' | 'search' | 'rest' | 'interact' | 'move' | 'work' | string;
export type CharacterOrigin = string;
export type { Character, Attributes, Gender } from '../../domain/character/types';
