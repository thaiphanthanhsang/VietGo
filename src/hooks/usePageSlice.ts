import { useCallback, useEffect, useMemo, useState } from 'react';

export const DEFAULT_PAGE_SIZE = 10;

/**
 * Hiện danh sách theo từng trang: `visible` là `pageSize` phần tử đầu, mỗi lần `loadMore` thêm một trang.
 * Quay về trang đầu khi `resetKey` đổi (ví dụ đổi tỉnh hoặc bộ lọc).
 */
export function usePageSlice<T>(
  items: T[],
  resetKey: string,
  pageSize = DEFAULT_PAGE_SIZE,
) {
  const [count, setCount] = useState(pageSize);

  useEffect(() => {
    setCount(pageSize);
  }, [resetKey, pageSize]);

  const loadMore = useCallback(
    () => setCount(current => current + pageSize),
    [pageSize],
  );
  const visible = useMemo(() => items.slice(0, count), [items, count]);

  return {
    visible,
    hasMore: items.length > count,
    total: items.length,
    loadMore,
  };
}
