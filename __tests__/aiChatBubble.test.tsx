import React from 'react';
import { Image, ScrollView } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ChatBubble } from '../src/screens/ai/components/ChatBubble';

beforeAll(() => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
});

test('renders Markdown and gives wide tables their own horizontal scroll', async () => {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <ChatBubble
        text={
          '## Lịch trình\n\n**Buổi sáng**\n\n- Ăn sáng\n\n| Giờ | Địa điểm |\n| --- | --- |\n| 08:00 | Hà Nội |'
        }
      />,
    );
  });
  const rendered = JSON.stringify(tree.toJSON());
  expect(rendered).toContain('Lịch trình');
  expect(rendered).not.toContain('## Lịch trình');
  expect(rendered).not.toContain('**Buổi sáng**');
  expect(tree.root.findByType(ScrollView).props.horizontal).toBe(true);
  await act(async () => tree.unmount());
});

test('keeps AI image URLs disabled after styling changes', async () => {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <ChatBubble text="![ảnh](https://example.com/untrusted.jpg)" />,
    );
  });
  const images = tree.root.findAllByType(Image);
  expect(images).toHaveLength(1); // Bundled mascot only, never an AI-supplied URL.
  expect(JSON.stringify(images[0].props.source)).not.toContain('untrusted.jpg');
  await act(async () => tree.unmount());
});
