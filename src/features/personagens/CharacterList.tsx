// Lista de fichas da campanha (usada na tela do mestre e do jogador).
import { Card, Heading, Muted } from '@/components/ui';
import { colors } from '@/theme';
import { Text } from 'react-native';
import type { CharacterListItem } from './types';

export function CharacterList({ itens, onOpen }: { itens: CharacterListItem[]; onOpen: (id: string) => void }) {
  return (
    <>
      <Heading>Fichas ({itens.length})</Heading>
      {itens.length === 0 && <Muted>Nenhuma ficha ainda.</Muted>}
      {itens.map((c) => (
        <Card key={c.id} onPress={() => onOpen(c.id)}>
          <Text style={{ color: colors.text, fontSize: 17, fontWeight: '600' }}>{c.name}</Text>
          <Muted>{c.playbook_name} · jogador: {c.player_name}</Muted>
        </Card>
      ))}
    </>
  );
}
