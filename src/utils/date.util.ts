import { format, isAfter, isBefore, isWithinInterval } from "date-fns";
import { ko } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";

/**
 * 날짜 포맷 옵션
 */
export type FormatDateOptions = {
  /**
   * 시간 포함 여부 (기본값: false)
   * true일 경우 "2025년 01월 17일 오후 2시 30분" 형식으로 표시
   */
  includeTime?: boolean;
  /**
   * 초 포함 여부 (includeTime이 true일 때만 적용, 기본값: false)
   */
  includeSeconds?: boolean;
  /**
   * 요일 포함 여부 (기본값: false)
   * true일 경우 "2025년 01월 17일 (금)" 형식으로 표시
   */
  includeDayOfWeek?: boolean;
};

/**
 * 한국 시간대로 변환된 Date 반환
 * UTC 시간을 한국 시간대(Asia/Seoul)로 변환
 */
export function getKoreaDate(date?: Date | string): Date {
  const targetDate = date ? new Date(date) : new Date();
  // date-fns-tz를 사용하여 UTC 시간을 한국 시간대로 변환
  return toZonedTime(targetDate, "Asia/Seoul");
}

/**
 * 이벤트가 진행중인지 확인 (한국 시간대 기준)
 * 신청 시작일 <= 현재 날짜 <= 신청 종료일
 */
export function isEventOngoing(
  applyStart: Date | string | null | undefined,
  applyEnd: Date | string | null | undefined,
): boolean {
  if (!applyStart || !applyEnd) return false;

  const start = getKoreaDate(applyStart);
  const end = getKoreaDate(applyEnd);
  end.setHours(23, 59, 59, 999); // 종료일은 하루 종료까지 포함

  const now = getKoreaDate();

  return start <= now && now <= end;
}

/**
 * date-fns를 사용하여 날짜를 년월일 형식으로 포맷하는 유틸 함수
 * 한국 시간대로 변환 후 포맷팅
 *
 * 기본적으로 년월일 형식으로 표시하며, 시간을 포함하면 오전/오후 형식으로 자동 표시됩니다.
 *
 * @param date - Date 객체 또는 ISO 문자열
 * @param options - 포맷 옵션
 * @returns 포맷된 날짜 문자열
 *
 * @example
 * formatDate(new Date()) // "2025년 01월 17일"
 * formatDate(new Date(), { includeTime: true }) // "2025년 01월 17일 오후 2시 30분"
 * formatDate(new Date(), { includeTime: true, includeSeconds: true }) // "2025년 01월 17일 오후 2시 30분 00초"
 * formatDate(new Date(), { includeDayOfWeek: true }) // "2025년 01월 17일 (금)"
 * formatDate(new Date(), { includeTime: true, includeDayOfWeek: true }) // "2025년 01월 17일 (금) 오후 2시 30분"
 */
export function formatDate(date: Date | string | null | undefined, options?: FormatDateOptions): string {
  if (!date) return "";

  try {
    const koreaDate = getKoreaDate(date);
    const { includeTime = false, includeSeconds = false, includeDayOfWeek = false } = options || {};

    let formatString = "yyyy년 MM월 dd일";

    // 요일 포함
    if (includeDayOfWeek) {
      formatString += " (E)";
    }

    // 시간 포함
    if (includeTime) {
      formatString += ` ${includeSeconds ? "a h시 mm분 ss초" : "a h시 mm분"}`;
    }

    return format(koreaDate, formatString, { locale: ko });
  } catch (error) {
    console.error("날짜 포맷 오류:", error, date);
    return "";
  }
}

/**
 * 날짜 범위를 포맷하는 유틸 함수
 *
 * 기본적으로 년월일 형식으로 표시하며, 시간을 포함하면 오전/오후 형식으로 자동 표시됩니다.
 *
 * @param startDate - 시작 날짜
 * @param endDate - 종료 날짜
 * @param options - 포맷 옵션
 * @param separator - 날짜 사이 구분자 (기본값: ' ~ ')
 * @returns 포맷된 날짜 범위 문자열
 *
 * @example
 * formatDateRange(new Date('2025-01-17'), new Date('2025-01-20')) // "2025년 01월 17일 ~ 2025년 01월 20일"
 * formatDateRange(new Date('2025-01-17'), new Date('2025-01-20'), { includeTime: true }) // "2025년 01월 17일 오후 2시 30분 ~ 2025년 01월 20일 오후 5시 30분"
 * formatDateRange(new Date('2025-01-17'), new Date('2025-01-20'), { includeDayOfWeek: true }) // "2025년 01월 17일 (금) ~ 2025년 01월 20일 (월)"
 * formatDateRange(new Date('2025-01-17'), new Date('2025-01-20'), { includeTime: true }, ' - ') // "2025년 01월 17일 오후 2시 30분 - 2025년 01월 20일 오후 5시 30분"
 */
export function formatDateRange(
  startDate: Date | string | null | undefined,
  endDate: Date | string | null | undefined,
  options?: FormatDateOptions,
  separator: string = " ~ ",
): string {
  if (!startDate) return "";

  const start = formatDate(startDate, options);
  if (!endDate) return start;

  const end = formatDate(endDate, options);
  return `${start}${separator}${end}`;
}

export function compareDateWith(
  range: { start: Date; end: Date },
  date: Date = new Date(),
): "before" | "after" | "in-range" {
  const now = getKoreaDate(date);
  const start = getKoreaDate(range.start);
  const end = getKoreaDate(range.end);

  if (isWithinInterval(now, { start, end })) {
    return "in-range";
  }
  if (isBefore(now, start)) {
    return "before";
  }
  if (isAfter(now, end)) {
    return "after";
  }
  throw new Error("Invalid params: " + JSON.stringify({ start, end, now }));
}
