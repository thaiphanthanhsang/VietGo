import React, { useRef, useState } from 'react';
import {
  Pressable,
  TextInput,
  Keyboard,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ic } from '../../ui/Ic';
import { ChatbotMascot } from './components/ChatbotMascot';
import { AIThinking } from './components/AIThinking';
import { AI_INPUT_LIMIT } from '../../constants/ai';
import { useAIAssistant } from '../../hooks/useAIAssistant';
import type { AppStackParamList } from '../../types/navigation';
import { Btn } from '../../ui/Btn';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { T } from '../../ui/T';
import { C, F, HIT, R, S, fieldBox } from '../../ui/tokens';
import { ChatBubble } from './components/ChatBubble';

type Props = NativeStackScreenProps<AppStackParamList, 'AIAssistant'>;
export function AIAssistantScreen({ navigation }: Props) {
  const chat = useAIAssistant();
  const [input, setInput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const nearBottom = useRef(true);
  const empty = !chat.turns.length && !chat.pending;
  const send = (message: string) => {
    if (!message.trim() || chat.busy || chat.pending) return;
    nearBottom.current = true;
    chat.send(message);
    setInput('');
    Keyboard.dismiss();
  };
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
      <ScreenHeader
        title="VietGo Chatbot"
        subtitle="Bạn đồng hành khám phá Việt Nam"
        onBack={navigation.goBack}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.toolbar}>
          <Btn
            label="Trò chuyện mới"
            icon="add"
            style={styles.tool}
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
            label={showHistory ? 'Về trò chuyện' : 'Lịch sử'}
            icon="time-outline"
            style={styles.tool}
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
              <Pressable
                key={item.id}
                accessibilityRole="button"
                disabled={chat.busy}
                style={styles.historyRow}
                onPress={() =>
                  discard(async () => {
                    if (await chat.open(item)) {
                      nearBottom.current = true;
                      setShowHistory(false);
                    }
                  })
                }
              >
                <Ic name="chatbubble-outline" color={C.primary} />
                <View style={styles.flex}>
                  <T bold color={C.navy} lines={2}>
                    {item.title}
                  </T>
                  <T size={F.small} color={C.muted}>
                    {new Date(item.updatedAt).toLocaleDateString('vi-VN')}
                  </T>
                </View>
                <Ic name="chevron-forward" size={18} color={C.muted} />
              </Pressable>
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
            keyboardDismissMode="on-drag"
            scrollEventThrottle={100}
            onScroll={({
              nativeEvent: { contentOffset, contentSize, layoutMeasurement },
            }) => {
              nearBottom.current =
                contentOffset.y + layoutMeasurement.height >=
                contentSize.height - 100;
            }}
            onContentSizeChange={() => {
              if (!empty && nearBottom.current)
                scroll.current?.scrollToEnd({ animated: false });
            }}
          >
            {empty ? (
              <View style={styles.welcome}>
                <ChatbotMascot size={112} state="greeting" />
                <T bold size={F.h1} color={C.navy}>
                  Bạn muốn đi đâu?
                </T>
                <T color={C.muted}>
                  Một nơi mới, một món ngon hay một cuối tuần thật khác. Cùng
                  VietGo tìm cảm hứng cho chuyến đi nhé.
                </T>
                <View style={styles.suggestions}>
                  {[
                    'Đà Nẵng cuối tuần nên đi đâu?',
                    'Gợi ý món ngon nhất định thử ở Huế',
                    'Đi Đà Lạt mùa mưa cần chuẩn bị gì?',
                  ].map(question => (
                    <Pressable
                      key={question}
                      accessibilityRole="button"
                      disabled={chat.busy}
                      style={styles.suggestion}
                      onPress={() => send(question)}
                    >
                      <T style={styles.flex} color={C.navy}>
                        {question}
                      </T>
                      <Ic name="arrow-up-outline" size={18} color={C.primary} />
                    </Pressable>
                  ))}
                </View>
                <T size={F.small} color={C.muted}>
                  Nội dung được gửi tới Gemini và lưu riêng trong tài khoản.
                  Đừng nhập thông tin cá nhân nhạy cảm.
                </T>
              </View>
            ) : null}
            {chat.moreTurns ? (
              <Btn
                label="Xem các lượt cũ hơn"
                light
                disabled={chat.busy}
                onPress={() => {
                  nearBottom.current = false;
                  chat.older();
                }}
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
            {chat.busy ? (
              <AIThinking
                label={
                  chat.pending?.model
                    ? 'Đang lưu cuộc trò chuyện…'
                    : !chat.pending
                    ? 'Đang tải hội thoại…'
                    : undefined
                }
              />
            ) : null}
            {chat.error ? (
              <View accessibilityLiveRegion="polite">
                <ChatbotMascot state="sorry" size={72} />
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
        {showHistory && chat.busy ? (
          <View style={styles.loading}>
            <AIThinking label="Đang tải lịch sử…" />
          </View>
        ) : null}
        {!showHistory ? (
          <View style={styles.composer}>
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="Tin nhắn cho VietGo AI"
                value={input}
                onChangeText={setInput}
                multiline
                maxLength={AI_INPUT_LIMIT}
                editable={!chat.busy && !chat.pending}
                placeholder="Hỏi VietGo về chuyến đi…"
                placeholderTextColor={C.muted}
                style={styles.input}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Gửi tin nhắn"
                accessibilityState={{
                  disabled: chat.busy || !!chat.pending || !input.trim(),
                }}
                disabled={chat.busy || !!chat.pending || !input.trim()}
                style={[
                  styles.send,
                  (chat.busy || !!chat.pending || !input.trim()) &&
                    styles.disabled,
                ]}
                onPress={() => send(input)}
              >
                <Ic name="arrow-up" size={22} color={C.white} />
              </Pressable>
            </View>
            <T size={F.caption} color={C.muted} style={styles.hint}>
              {input.length > AI_INPUT_LIMIT * 0.8
                ? `${input.length}/${AI_INPUT_LIMIT} · `
                : ''}
              AI có thể sai. Hãy kiểm tra giá và giờ mở cửa.
            </T>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream },
  flex: { flex: 1 },
  toolbar: {
    paddingHorizontal: S.gutter,
    gap: S.sm,
    flexDirection: 'row',
    paddingBottom: S.sm,
  },
  tool: { flex: 1 },
  content: { padding: S.gutter, gap: S.sm },
  composer: {
    paddingHorizontal: S.gutter,
    paddingVertical: S.sm,
    backgroundColor: C.cream,
  },
  inputRow: { ...fieldBox, alignItems: 'flex-end', padding: S.sm },
  input: {
    flex: 1,
    color: C.text,
    fontSize: F.title,
    minHeight: HIT,
    maxHeight: 144,
    paddingHorizontal: S.sm,
    paddingVertical: S.md,
    textAlignVertical: 'top',
  },
  send: {
    width: HIT,
    height: HIT,
    borderRadius: R.pill,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  hint: { textAlign: 'center', marginTop: S.sm },
  welcome: { paddingVertical: S.xl, gap: S.lg },
  suggestions: { gap: S.sm, marginVertical: S.sm },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    padding: S.lg,
    borderRadius: R.m,
    backgroundColor: C.white,
    minHeight: HIT,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    paddingVertical: S.lg,
    borderBottomWidth: 1,
    borderColor: C.line,
  },
  loading: {
    flexDirection: 'row',
    gap: S.sm,
    justifyContent: 'center',
    padding: S.sm,
  },
});
