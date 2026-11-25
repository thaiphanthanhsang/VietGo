import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Markdown, { type RenderRules } from 'react-native-markdown-display';
import { ChatbotMascot } from './ChatbotMascot';
import { T } from '../../../ui/T';
import { C, F, R, S } from '../../../ui/tokens';

/** Không tải ảnh/link do AI sinh: tránh yêu cầu mạng ngoài ý muốn và URL không tin cậy. */
export function ChatBubble({
  text,
  user = false,
}: {
  text: string;
  user?: boolean;
}) {
  return (
    <View style={[styles.bubble, user && styles.user]}>
      {!user ? <ChatbotMascot size={48} state="avatar" /> : null}
      <T bold size={F.small} color={user ? C.primary : C.coral}>
        {user ? 'Bạn' : 'VietGo AI'}
      </T>
      {user ? (
        <T>{text}</T>
      ) : (
        <Markdown
          style={markdownStyles}
          onLinkPress={() => false}
          rules={chatRules}
        >
          {text}
        </Markdown>
      )}
    </View>
  );
}
const markdownStyles = StyleSheet.create({
  body: { color: C.text, fontSize: F.title, lineHeight: F.title * 1.6 },
  paragraph: { marginTop: S.sm, marginBottom: S.md },
  heading1: {
    fontSize: F.h2,
    lineHeight: F.h2 * 1.4,
    color: C.navy,
    fontWeight: '700',
    marginTop: S.lg,
    marginBottom: S.sm,
  },
  heading2: {
    fontSize: F.h3,
    lineHeight: F.h3 * 1.4,
    color: C.navy,
    fontWeight: '700',
    marginTop: S.lg,
    marginBottom: S.sm,
  },
  heading3: {
    fontSize: F.title,
    color: C.navy,
    fontWeight: '700',
    marginTop: S.md,
    marginBottom: S.sm,
  },
  strong: { fontWeight: '700', color: C.navy },
  bullet_list: { marginBottom: S.md },
  ordered_list: { marginBottom: S.md },
  list_item: { marginBottom: S.sm },
  blockquote: {
    backgroundColor: C.primarySoft,
    borderColor: C.primary,
    borderLeftWidth: 3,
    paddingHorizontal: S.md,
    marginVertical: S.sm,
  },
  table: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: R.s,
    marginVertical: S.sm,
    overflow: 'hidden',
  },
  tr: { flexDirection: 'row', borderBottomWidth: 1, borderColor: C.line },
  thead: { backgroundColor: C.primarySoft },
  th: { flex: 0, width: 160, padding: S.md, fontWeight: '700' },
  td: { flex: 0, width: 160, padding: S.md },
  link: { color: C.primary },
  code_inline: { backgroundColor: C.cream },
  fence: { backgroundColor: C.cream },
});
const styles = StyleSheet.create({
  bubble: {
    paddingVertical: S.md,
    gap: S.xs,
    marginBottom: S.sm,
  },
  user: {
    backgroundColor: C.primarySoft,
    marginLeft: S.xl,
    padding: S.lg,
    borderRadius: R.l,
    alignSelf: 'flex-end',
    maxWidth: '90%',
  },
});

const chatRules: RenderRules = {
  image: () => null,
  table: (node, children) => (
    <ScrollView key={node.key} horizontal showsHorizontalScrollIndicator>
      <View style={markdownStyles.table}>{children}</View>
    </ScrollView>
  ),
};
