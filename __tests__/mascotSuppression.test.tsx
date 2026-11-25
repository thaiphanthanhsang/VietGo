import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import {
  useMascotSuppressed,
  useSuppressMascot,
} from '../src/hooks/useMascotSuppression';

let suppressed = false;
function Sheet({ visible }: { visible: boolean }) {
  useSuppressMascot(visible);
  return null;
}
function Harness({ first, second }: { first: boolean; second: boolean }) {
  suppressed = useMascotSuppressed();
  return (
    <>
      <Sheet visible={first} />
      <Sheet visible={second} />
    </>
  );
}
test('the mascot stays hidden until every sheet is closed and subscriptions clean up', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(<Harness first second />);
  });
  expect(suppressed).toBe(true);
  await act(async () => tree.update(<Harness first={false} second />));
  expect(suppressed).toBe(true);
  await act(async () => tree.update(<Harness first={false} second={false} />));
  expect(suppressed).toBe(false);
  await act(async () => tree.unmount());
});
