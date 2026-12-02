// Pergunta "tem certeza?" e devolve true/false. Funciona na web e no celular.
import { Alert, Platform } from 'react-native';

export function confirmar(msg: string, texto = 'Confirmar'): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(msg));
  return new Promise((resolve) => {
    Alert.alert('Confirmar', msg, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: texto, style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}
