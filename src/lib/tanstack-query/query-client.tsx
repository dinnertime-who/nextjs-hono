import { isServer, QueryClient } from "@tanstack/react-query";
import { TANSTACK_QUERY_DEFAULT_STALE_TIME_SEC, TANSTACK_QUERY_MIN_STALE_TIME } from "@/lib/tanstack-query/constants";

function makeQueryClient(staleTimeSec: number) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        // SSR(서버 사이드 렌더링)에서는 일반적으로 기본 staleTime을
        // 0보다 크게 설정하여 클라이언트에서 즉시 다시 가져오는 것을 방지하고자 합니다.
        // 최소 500ms 이상 설정하여 데이터 캐시 유지 시간을 보장합니다.
        staleTime: Math.max(staleTimeSec * 1000, TANSTACK_QUERY_MIN_STALE_TIME),
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(staleTimeSec: number = TANSTACK_QUERY_DEFAULT_STALE_TIME_SEC) {
  if (isServer) {
    // Server: always make a new query client
    return makeQueryClient(staleTimeSec);
  }

  // 브라우저: 새로운 쿼리 클라이언트를 아직 가지고 있지 않다면 생성합니다.
  // React가 초기 렌더링 중에 suspend될 경우 새로운 클라이언트를 다시 만들지 않도록
  // 하는 것이 매우 중요합니다. 쿼리 클라이언트 생성 아래에 suspense 경계가 있다면
  // 필요하지 않을 수도 있습니다.
  if (!browserQueryClient) browserQueryClient = makeQueryClient(staleTimeSec);
  return browserQueryClient;
}
