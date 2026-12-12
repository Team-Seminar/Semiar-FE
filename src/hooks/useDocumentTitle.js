import { useEffect } from "react";

// 현재 페이지에 맞춰 브라우저 문서 제목을 갱신하는 함수이다.
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
