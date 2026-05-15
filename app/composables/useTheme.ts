export const useTheme = () => {
  type ThemeMode = 'system' | 'light' | 'dark';

  const colorMode = useCookie<ThemeMode>('theme', {
    default: () => 'system',
    maxAge: 60 * 60 * 24 * 365,
  });

  const applyTheme = () => {
    if (typeof document === 'undefined') return;

    if (colorMode.value === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (colorMode.value === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', prefersDark);
    }
  };

  const toggle = () => {
    const modes: ThemeMode[] = ['system', 'light', 'dark'];
    const currentIndex = modes.indexOf(colorMode.value ?? 'system');
    colorMode.value = modes[(currentIndex + 1) % modes.length];
  };

  return { colorMode, toggle, applyTheme };
};
