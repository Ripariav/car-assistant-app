export const Colors = {
  bg: '#0A0A0F',
  sheet: '#12121A',
  glass: 'rgba(255,255,255,0.04)',
  glassBorder: 'rgba(255,255,255,0.08)',
  blue: '#4A9EFF',
  blueAlpha10: 'rgba(74,158,255,0.10)',
  blueAlpha20: 'rgba(74,158,255,0.20)',
  blueAlpha30: 'rgba(74,158,255,0.30)',
  blueAlpha40: 'rgba(74,158,255,0.40)',
  green: '#2ECC71',
  greenAlpha10: 'rgba(46,204,113,0.10)',
  amber: '#F59E0B',
  amberAlpha10: 'rgba(245,158,11,0.10)',
  amberAlpha20: 'rgba(245,158,11,0.20)',
  red: '#EF4444',
  redAlpha10: 'rgba(239,68,68,0.10)',
  redAlpha20: 'rgba(239,68,68,0.20)',
  text: '#FFFFFF',
  text2: 'rgba(255,255,255,0.60)',
  text3: 'rgba(255,255,255,0.35)',
} as const;

export function statusColor(status: string): string {
  switch (status) {
    case 'ok': return Colors.green;
    case 'soon': return Colors.amber;
    case 'overdue': return Colors.red;
    default: return Colors.text3;
  }
}

export function statusBgColor(status: string): string {
  switch (status) {
    case 'ok': return Colors.greenAlpha10;
    case 'soon': return Colors.amberAlpha10;
    case 'overdue': return Colors.redAlpha10;
    default: return Colors.glass;
  }
}

export function statusBorderColor(status: string): string {
  switch (status) {
    case 'soon': return Colors.amberAlpha20;
    case 'overdue': return Colors.redAlpha20;
    default: return Colors.glassBorder;
  }
}
