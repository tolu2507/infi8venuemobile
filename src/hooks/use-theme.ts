import { Colors } from '@/constants/theme';
import { useAuthStore } from '@/store/auth-store';

export function useTheme() {
  const theme = useAuthStore((state) => state.theme);
  return Colors[theme];
}
