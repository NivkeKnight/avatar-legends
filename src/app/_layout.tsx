// Raiz do site: fornece o login para todas as telas e aplica a proteção de rotas.
import { SessionProvider, useProtectedRoute } from '@/features/auth';
import { colors, fonts, FONTES_URL } from '@/theme';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

function Navegador() {
  useProtectedRoute();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}

// Na web, carrega as fontes (Cinzel nos títulos, Crimson Pro no texto).
function useFontes() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONTES_URL;
    document.head.appendChild(link);
    const st = document.createElement('style');
    st.textContent = `body, body * { font-family: ${fonts.corpo}; } body { background: ${colors.bg}; }`;
    document.head.appendChild(st);
  }, []);
}

export default function RootLayout() {
  useFontes();
  return (
    <SessionProvider>
      <StatusBar style="light" />
      <Navegador />
    </SessionProvider>
  );
}
