// Tela da raiz ("/"): só mostra "carregando"; a proteção de rotas redireciona logo em seguida.
import { colors } from '@/theme';
import { ActivityIndicator, View } from 'react-native';

export default function Inicio() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}
