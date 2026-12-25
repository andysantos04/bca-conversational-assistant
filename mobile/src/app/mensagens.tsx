import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '@/components/header';
import { LogoMark } from '@/components/logo';
import { MovementList } from '@/components/movement-list';
import { Txt } from '@/components/txt';
import type { Card, Movement } from '@/data/mock';
import { FREE_TEXT_NOTICE, replyTo, type IntentId } from '@/lib/assistant';
import { useAppState } from '@/state/app-state';
import { colors, shadow } from '@/theme';

type Message = { from: 'user' | 'assistant'; text: string; movements?: Movement[]; chooseCard?: boolean };

const shortcuts: [IntentId, string][] = [
  ['balance.check', 'Saldo'],
  ['transactions.recent', 'Últimos movimentos'],
  ['transactions.search', 'Gastos do mês'],
  ['remittance.status', 'Remessa do estrangeiro'],
  ['transfer.status', 'Estado da transferência'],
  ['account.health', 'Resumo da conta'],
  ['card.limits', 'Limites do cartão'],
  ['card.block', 'Bloquear cartão'],
  ['fx.rates', 'Câmbio do euro'],
  ['escalate.human', 'Falar com uma pessoa'],
];

/** The shortcut the user tapped, followed by the assistant's answer. */
function exchange(id: IntentId, label: string, cards: Card[], cardId?: string): Message[] {
  const card = cards.find((c) => c.id === cardId) ?? cards[0];
  const question: Message = { from: 'user', text: label };
  if (id === 'card.block') {
    return cards.some((c) => c.active)
      ? [question, { from: 'assistant', text: 'Que cartão pretende bloquear? O cartão deixa de funcionar de imediato.', chooseCard: true }]
      : [question, { from: 'assistant', text: 'Os seus cartões já estão todos bloqueados.' }];
  }
  return [question, { from: 'assistant', ...replyTo(id, card) }];
}

export default function Messages() {
  const params = useLocalSearchParams<{ intent?: string; card?: string }>();
  const { cards, blockCard } = useAppState();
  const { bottom } = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => {
    const opening: Message = { from: 'assistant', text: 'Olá! Sou o assistente virtual do protótipo. Em que posso ajudar?' };
    const start = shortcuts.find(([id]) => id === params.intent);
    return start ? [opening, ...exchange(start[0], start[1], cards, params.card)] : [opening];
  });
  // Any new message closes an open card choice, so only the last one is live.
  const add = (...next: Message[]) => setMessages((all) => [...all, ...next]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    add({ from: 'user', text }, { from: 'assistant', text: FREE_TEXT_NOTICE });
  };

  const block = (card: Card) => {
    blockCard(card.id);
    add({ from: 'user', text: `Bloquear •••• ${card.last4}` }, { from: 'assistant', ...replyTo('card.block', card) });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <StatusBar style="dark" />
      <Header title="Mensagens" back />
      <ScrollView
        ref={scroll}
        style={{ flex: 1, backgroundColor: colors.surface }}
        contentContainerStyle={styles.thread}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((m, i) =>
          m.from === 'user' ? (
            <View key={i} style={[styles.bubble, styles.user]}>
              <Txt color={colors.white}>{m.text}</Txt>
            </View>
          ) : (
            <View key={i} style={styles.assistantRow}>
              <View style={styles.badge}>
                <LogoMark size={18} />
              </View>
              <View style={[styles.bubble, styles.assistant]} accessibilityLiveRegion="polite">
                <Txt style={{ lineHeight: 22 }}>{m.text}</Txt>
                {m.movements && <MovementList items={m.movements} />}
                {m.chooseCard && i === messages.length - 1 && (
                  <View style={styles.choices}>
                    {cards.filter((c) => c.active).map((c) => (
                      <Pressable key={c.id} accessibilityRole="button" style={[styles.choice, { backgroundColor: colors.red }]} onPress={() => block(c)}>
                        <Txt weight="semibold" color={colors.white}>Bloquear {c.type} •••• {c.last4}</Txt>
                      </Pressable>
                    ))}
                    <Pressable
                      accessibilityRole="button"
                      style={[styles.choice, styles.cancel]}
                      onPress={() => add({ from: 'user', text: 'Cancelar' }, { from: 'assistant', text: 'Nenhum cartão foi bloqueado.' })}
                    >
                      <Txt weight="semibold">Cancelar</Txt>
                    </Pressable>
                  </View>
                )}
              </View>
            </View>
          ),
        )}
      </ScrollView>
      <View style={[styles.composer, { paddingBottom: Math.max(bottom, 12) }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.shortcuts}>
          {shortcuts.map(([id, label]) => (
            <Pressable key={id} accessibilityRole="button" style={styles.shortcut} onPress={() => add(...exchange(id, label, cards, params.card))}>
              <Txt size={14} color={colors.navy}>{label}</Txt>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.inputRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
            submitBehavior="submit"
            returnKeyType="send"
            maxLength={500}
            placeholder="Escreva uma mensagem"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Mensagem"
            style={styles.input}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Enviar" disabled={!draft.trim()} onPress={send} style={[styles.send, !draft.trim() && { opacity: 0.4 }]}>
            <Feather name="send" size={20} color={colors.white} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  thread: { padding: 16, gap: 14, flexGrow: 1 },
  bubble: { maxWidth: '86%', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12 },
  user: { alignSelf: 'flex-end', backgroundColor: colors.blue, borderBottomRightRadius: 4 },
  assistantRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  assistant: { flexShrink: 1, backgroundColor: colors.white, borderBottomLeftRadius: 4, ...shadow },
  badge: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  choices: { gap: 8, marginTop: 12 },
  choice: { minHeight: 46, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  cancel: { borderWidth: 1, borderColor: colors.line },
  composer: { backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 12, gap: 12 },
  shortcuts: { gap: 8, paddingHorizontal: 16 },
  shortcut: { minHeight: 40, justifyContent: 'center', borderRadius: 20, borderWidth: 1, borderColor: colors.blue, paddingHorizontal: 14 },
  inputRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  input: { flex: 1, minWidth: 0, height: 48, borderRadius: 24, backgroundColor: colors.surface, paddingHorizontal: 18, fontFamily: 'OpenSans_400Regular', fontSize: 16, color: colors.ink },
  send: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
});
