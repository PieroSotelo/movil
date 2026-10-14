import { Platform } from 'react-native';

export const Theme = {
  colors: {
    background: '#F4FAF4',
    surface: '#FFFFFF',
    primary: '#2E9E4F',
    primaryDark: '#14532D',
    primarySoft: '#E4F4E7',
    gold: '#D5A43A',
    text: '#163322',
    muted: '#718178',
    border: '#E4EEE5',
    danger: '#C95252',
    dangerSoft: '#FCECEC',
  },
  radius: { sm: 10, md: 14, lg: 20, full: 999 },
  shadow: Platform.select({
    web: { boxShadow: '0px 5px 18px rgba(20, 83, 45, 0.08)' },
    default: { elevation: 3, shadowColor: '#14532D', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  }),
} as const;
