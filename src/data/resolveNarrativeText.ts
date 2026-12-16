import { compileNounTemplate } from '../domain/text/nounCompiler';
import { defaultNounRegistry } from './nounDataAggregator';

/**
 * Resolves noun template tokens (e.g. `{{tab:...}}`, `{{item:...}}`) in narrative text.
 */
export function resolveNarrativeText(text: string): string {
  return compileNounTemplate(text, defaultNounRegistry, 'zh-TW').text;
}
