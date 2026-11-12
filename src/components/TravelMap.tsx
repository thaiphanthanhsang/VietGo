import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { MAP_BG, MAP_HTML } from '../map/mapHtml';
import type {
  MapCommand,
  MapEvent,
  MapInit,
  TravelMapHandle,
} from '../map/mapTypes';

// Typings của react-native-webview 14 suy ra props là `never` với RN 0.88,
// nên khai báo lại phần props đang dùng.
type WebViewLikeProps = {
  ref?: React.Ref<WebView>;
  originWhitelist?: string[];
  source: { html: string; baseUrl?: string };
  style?: object;
  scrollEnabled?: boolean;
  bounces?: boolean;
  overScrollMode?: 'never' | 'always' | 'auto';
  setSupportMultipleWindows?: boolean;
  onMessage?: (event: WebViewMessageEvent) => void;
  onError?: () => void;
};
const MapWebView = WebView as unknown as React.ComponentType<WebViewLikeProps>;

type TravelMapProps = {
  init: MapInit;
  onEvent: (event: MapEvent) => void;
};

/**
 * Bản đồ MapLibre (nền OpenFreeMap, không cần API key) chạy trong WebView.
 * Lệnh gửi trước khi bản đồ sẵn sàng được xếp hàng và gửi khi trang báo `ready`.
 */
export const TravelMap = forwardRef<TravelMapHandle, TravelMapProps>(
  function TravelMap({ init, onEvent }, ref) {
    const webView = useRef<WebView>(null);
    const isReady = useRef(false);
    const pendingCommands = useRef<MapCommand[]>([]);
    const onEventRef = useRef(onEvent);
    onEventRef.current = onEvent;

    const post = (message: object) =>
      webView.current?.injectJavaScript(
        `window.__onMsg(${JSON.stringify(message)});true;`,
      );

    useImperativeHandle(
      ref,
      () => ({
        send: command =>
          isReady.current
            ? post(command)
            : pendingCommands.current.push(command),
      }),
      [],
    );

    const handleMessage = (event: WebViewMessageEvent) => {
      let mapEvent: MapEvent;
      try {
        mapEvent = JSON.parse(event.nativeEvent.data);
      } catch {
        return;
      }
      if (mapEvent.type === 'ready') {
        isReady.current = true;
        post({ type: 'init', ...init });
        pendingCommands.current.splice(0).forEach(post);
      }
      onEventRef.current(mapEvent);
    };

    return (
      <MapWebView
        ref={webView}
        originWhitelist={['*']}
        source={{ html: MAP_HTML, baseUrl: 'https://vietgo.local/' }}
        style={{ flex: 1, backgroundColor: MAP_BG }}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        onMessage={handleMessage}
        onError={() =>
          onEventRef.current({
            type: 'error',
            message: 'WebView không tải được bản đồ',
          })
        }
      />
    );
  },
);
