import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TextField } from '../../components';
import { AI_INPUT_LIMIT } from '../../constants/ai';
import { useAIAssistant } from '../../hooks/useAIAssistant';
import type { AppStackParamList } from '../../types/navigation';
import { Btn } from '../../ui/Btn';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { T } from '../../ui/T';
import { C, S } from '../../ui/tokens';
import { ChatBubble } from './components/ChatBubble';

type Props = NativeStackScreenProps<AppStackParamList, 'AIAssistant'>;
export function AIAssistantScreen({ navigation }: Props) {
  const chat = useAIAssistant();
  const [input, setInput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const discard = (action: () => void) => {
    if (chat.pending)
      Alert.alert(
        'Câu trả lời chưa được lưu',
        'Rời cuộc trò chuyện sẽ bỏ nội dung chưa lưu trên màn hình.',
        [
          { text: 'Ở lại', style: 'cancel' },
          { text: 'Tiếp tục', onPress: action },
        ],
      );
    else action();
  };
  return (
    <SafeAreaView style={styles.screen}>
      <ScreenHeader title="VietGo AI Assistant" onBack={navigation.goBack} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.toolbar}>
          <Btn
            label="Cuộc trò chuyện mới"
            light
            disabled={chat.busy}
            onPress={() =>
              discard(() => {
                chat.fresh();
                setInput('');
                setShowHistory(false);
              })
            }
          />
          <Btn
            label={showHistory ? 'Đóng lịch sử' : 'Lịch sử'}
            outline
            disabled={chat.busy}
            onPress={() => {
              setShowHistory(!showHistory);
              if (!showHistory) chat.history();
            }}
          />
        </View>
        {showHistory ? (
          <ScrollView contentContainerStyle={styles.content}>
            <T bold>Lịch sử riêng tư</T>
            {!chat.chats.length && !chat.busy && !chat.historyError ? (
              <T>Chưa có cuộc trò chuyện đã lưu.</T>
            ) : null}
            {chat.chats.map(item => (
              <Btn
                key={item.id}
                label={item.title}
                light
                disabled={chat.busy}
                onPress={() =>
                  discard(async () => {
                    if (await chat.open(item)) setShowHistory(false);
                  })
                }
              />
            ))}
            {chat.historyError ? (
              <>
                <T color={C.red}>{chat.historyError}</T>
                <Btn
                  label="Thử tải lại"
                  disabled={chat.busy}
                  onPress={() => chat.history()}
                />
              </>
            ) : null}
            {chat.moreChats ? (
              <Btn
                label="Tải thêm lịch sử"
                disabled={chat.busy}
                onPress={() => chat.history(true)}
              />
            ) : null}
          </ScrollView>
        ) : (
          <ScrollView
            ref={scroll}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => {
              if (chat.pending)
                scroll.current?.scrollToEnd({ animated: false });
            }}
          >
            <T color={C.muted}>
              Hỏi về du lịch Việt Nam. Nội dung được gửi tới Gemini và lưu riêng
              tư trong tài khoản. Không nhập thông tin cá nhân nhạy cảm. AI có
              thể sai; hãy kiểm tra lại giá và giờ mở cửa.
            </T>
            {chat.moreTurns ? (
              <Btn
                label="Xem các lượt cũ hơn"
                light
                disabled={chat.busy}
                onPress={chat.older}
              />
            ) : null}
            {chat.turns.map(turn => (
              <React.Fragment key={turn.id}>
                <ChatBubble user text={turn.user} />
                <ChatBubble text={turn.model} />
              </React.Fragment>
            ))}
            {chat.pending ? (
              <>
                <ChatBubble user text={chat.pending.user} />
                {chat.pending.model ? (
                  <ChatBubble text={chat.pending.model} />
                ) : null}
              </>
            ) : null}
            {chat.error ? (
              <View accessibilityLiveRegion="polite">
                <T color={C.red}>{chat.error}</T>
                {chat.pending ? (
                  <Btn
                    label="Thử lại"
                    disabled={chat.busy}
                    onPress={chat.retry}
                  />
                ) : null}
              </View>
            ) : null}
          </ScrollView>
        )}
        {chat.busy ? (
          <View style={styles.loading}>
            <ActivityIndicator color={C.primary} />
            <T>Đang xử lý…</T>
          </View>
        ) : null}
        {!showHistory ? (
          <View style={styles.composer}>
            <TextField
              label={`Tin nhắn (${input.length}/${AI_INPUT_LIMIT})`}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={AI_INPUT_LIMIT}
              editable={!chat.busy && !chat.pending}
              placeholder="Gợi ý du lịch Đà Nẵng cho cuối tuần…"
            />
            <Btn
              label="Gửi"
              icon="send"
              disabled={chat.busy || !!chat.pending || !input.trim()}
              onPress={() => {
                chat.send(input);
                setInput('');
              }}
            />
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  flex: { flex: 1 },
  toolbar: { paddingHorizontal: S.gutter, gap: S.sm },
  content: { padding: S.gutter, gap: S.sm },
  composer: { paddingHorizontal: S.gutter, paddingBottom: S.sm },
  loading: {
    flexDirection: 'row',
    gap: S.sm,
    justifyContent: 'center',
    padding: S.sm,
  },
});
