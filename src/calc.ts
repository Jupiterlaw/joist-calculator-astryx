// 計算邏輯由舊版 index.html 嘅 calculate() 逐字移植 —— 公式、常數、
// 驗證順序、錯誤訊息全部原樣保留，只係將 DOM 讀寫改成純函數回傳值。
// 顯示取位按 Jupiter 13/12/2026 要求改為四捨五入到整數 mm
// （內部計算仍用精確值，只係輸出嗰陣先取整）。
// 原始碼對照：original/index.html（repo Jupiterlaw/joist_calculater）

export const MAX_BOARDS = 200;

/** 四捨五入到整數 mm（負數按絕對值取整，同 Excel ROUND 一致） */
const roundMm = (v: number): string => String(Math.sign(v) * Math.round(Math.abs(v)));

export interface JoistInputs {
  lengthSite: number;
  lengthBoard: number;
  widthJoist: number;
  maxSpacing: number;
  edgeOffset: number;
  boardGap: number;
}

export type JoistRow = {
  boardIndex: number;
  segIndex: number;
  number: number;
  left: string;
  center: string;
  right: string;
  isJoint: boolean;
};

export interface CalcResult {
  rows: JoistRow[];
  /** 舊版 showError() 顯示嘅訊息（可與 rows 同時存在：超過 MAX_BOARDS 時） */
  error: string | null;
  /** 結果區狀態文字：舊版 tableMeta */
  meta: string;
  /** 無結果時表格區顯示嘅文字；有結果時為 null */
  emptyMessage: string | null;
  segmentLength: number | null;
  nSeg: number | null;
  boardCount: number | null;
  spacingOk: boolean | null;
  jointCount: number;
}

const noResult = (error: string | null, meta: string, emptyMessage: string): CalcResult => ({
  rows: [],
  error,
  meta,
  emptyMessage,
  segmentLength: null,
  nSeg: null,
  boardCount: null,
  spacingOk: null,
  jointCount: 0,
});

export function calculateJoistLayout(input: JoistInputs): CalcResult {
  const {lengthSite, lengthBoard, widthJoist, maxSpacing, edgeOffset, boardGap} = input;

  const inputs = [lengthSite, lengthBoard, widthJoist, maxSpacing, edgeOffset, boardGap];
  if (inputs.some(v => isNaN(v) || v < 0)) {
    return noResult('請輸入所有欄位嘅有效數值（≥ 0）。', 'Invalid input', '輸入不完整。');
  }

  if (lengthSite <= 0 || lengthBoard <= 0 || widthJoist <= 0 || maxSpacing <= 0) {
    return noResult('L / B / W / Max spacing 必須大於 0。', 'Invalid input', '參數必須為正數。');
  }

  if (widthJoist >= lengthBoard) {
    return noResult('Joist width 不能大於或等於 floorboard length。', 'Invalid config', '龍骨闊度異常。');
  }

  const nSeg = Math.ceil(lengthBoard / maxSpacing);
  const segmentLength = lengthBoard / nSeg;
  const rows: JoistRow[] = [];

  let m = 0;
  while (m < MAX_BOARDS) {
    const blockOffset = m * (lengthBoard + boardGap);
    if (blockOffset > lengthSite + 1e-9) break;

    for (let k = 0; k < nSeg; k++) {
      const center = segmentLength * k + edgeOffset + blockOffset;
      const left = center - widthJoist / 2;
      const right = center + widthJoist / 2;

      if (left > lengthSite + 1e-9) break;

      const boardEnd = (m + 1) * lengthBoard + m * boardGap + boardGap;
      const isJoint = Math.abs(center - boardEnd) < segmentLength * 0.55;

      rows.push({
        boardIndex: m,
        segIndex: k,
        number: rows.length + 1,
        left: roundMm(left),
        center: roundMm(center),
        right: roundMm(right),
        isJoint,
      });
    }
    m++;
  }

  let error: string | null = null;
  if (m >= MAX_BOARDS) {
    error = '超過最大 board 數量上限（' + MAX_BOARDS + '），請檢查參數。';
  }

  if (!rows.length) {
    return {...noResult(error, 'No joists', '場地長度不足以放置任何龍骨。')};
  }

  const spacingOk = segmentLength <= maxSpacing + 1e-9;
  const jointCount = rows.filter(r => r.isJoint).length;

  return {
    rows,
    error,
    meta: rows.length + ' joists · ' + m + ' boards',
    emptyMessage: null,
    segmentLength,
    nSeg,
    boardCount: m,
    spacingOk,
    jointCount,
  };
}

/** CSV 匯出 —— 由舊版 copyCSV() 逐字移植 */
export function rowsToCSV(rows: JoistRow[]): string {
  const header = 'Joist #,Board #,Seg #,Left (mm),Center (mm),Right (mm),Joint';
  const lines = rows.map(function (r) {
    return [r.number, r.boardIndex, r.segIndex, r.left, r.center, r.right, r.isJoint ? '★' : ''].join(',');
  });
  return header + '\n' + lines.join('\n');
}
