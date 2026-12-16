export interface ParsedAuditState {
  type: StateType;
  value: any;
  isPrimitiveArray?: boolean;
}

export type StateType = 'empty' | 'string' | 'object' | 'array';

export class AuditTrailHelper {
  public static parseState(rawState: any): ParsedAuditState {
    if (rawState === null || rawState === undefined || rawState === '' || rawState === '--') {
      return { type: 'empty', value: '--' };
    }

    let state = rawState;

    if (typeof state === 'string') {
      const trimmed = state.trim();
      if (
        (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))
      ) {
        try {
          state = JSON.parse(trimmed);
        } catch {
          // If JSON parse fails, keep as plain string
        }
      }
    }

    if (state === null || state === undefined) {
      return { type: 'empty', value: '--' };
    }

    if (Array.isArray(state)) {
      if (state.length === 0) {
        return { type: 'empty', value: '--' };
      }
      const isPrimitive = state.every((item) => typeof item !== 'object' || item === null);
      return { type: 'array', value: state, isPrimitiveArray: isPrimitive };
    }

    if (typeof state === 'object') {
      if (Object.keys(state).length === 0) {
        return { type: 'empty', value: '--' };
      }
      return { type: 'object', value: state };
    }

    if (typeof state === 'boolean' || typeof state === 'number') {
      return { type: 'string', value: String(state) };
    }

    if (typeof state === 'string') {
      const trimmed = state.trim();
      if (!trimmed || trimmed === '--') {
        return { type: 'empty', value: '--' };
      }
      return { type: 'string', value: trimmed };
    }

    return { type: 'string', value: String(state) };
  }

  public static isObject(val: any): boolean {
    return val !== null && typeof val === 'object' && !Array.isArray(val);
  }

  public static isArray(val: any): boolean {
    return Array.isArray(val);
  }

  public static formatValue(val: any): string {
    if (val === null || val === undefined || val === '') return '--';
    if (typeof val === 'boolean') return val ? 'True' : 'False';
    if (typeof val === 'object') {
      try {
        return JSON.stringify(val);
      } catch {
        return String(val);
      }
    }
    return String(val);
  }

  public static formatJson(val: any): string {
    try {
      return JSON.stringify(val, null, 2);
    } catch {
      return String(val);
    }
  }
}
