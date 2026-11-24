import React from 'react';
import { StyleSheet, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { T } from '../../../ui/T';
import { C, S } from '../../../ui/tokens';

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
      <T bold color={user ? C.primary : C.coral}>
        {user ? 'Bạn' : 'VietGo AI'}
      </T>
      {user ? (
        <T>{text}</T>
      ) : (
        <Markdown
          style={markdownStyles}
          onLinkPress={() => false}
          rules={{ image: () => null }}
        >
          {text}
        </Markdown>
      )}
    </View>
  );
}
const markdownStyles = StyleSheet.create({
  body: { color: C.text, fontSize: 14 },
  link: { color: C.primary },
  code_inline: { backgroundColor: C.cream },
  fence: { backgroundColor: C.cream },
});
const styles = StyleSheet.create({
  bubble: {
    padding: S.md,
    borderRadius: 18,
    backgroundColor: C.white,
    marginBottom: S.md,
    borderWidth: 1,
    borderColor: C.line,
  },
  user: { backgroundColor: C.primarySoft, marginLeft: S.xl },
});
