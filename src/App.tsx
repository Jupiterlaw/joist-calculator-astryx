import {useMemo, useState} from 'react';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Table, proportional} from '@astryxdesign/core/Table';
import type {TableColumn} from '@astryxdesign/core/Table';
import {TextInput} from '@astryxdesign/core/TextInput';
import {calculateJoistLayout, rowsToCSV} from './calc';
import type {JoistRow} from './calc';

interface FieldDef {
  key: 'lengthSite' | 'lengthBoard' | 'widthJoist' | 'maxSpacing' | 'edgeOffset' | 'boardGap';
  label: string;
  description: string;
}

const FIELDS: FieldDef[] = [
  {key: 'lengthSite', label: 'Site length (mm)', description: 'L — 施工場地總長度'},
  {key: 'lengthBoard', label: 'Board length (mm)', description: 'B — 每塊地板長度'},
  {key: 'widthJoist', label: 'Joist width (mm)', description: 'W — 龍骨闊度'},
  {key: 'maxSpacing', label: 'Max spacing (mm)', description: '≤ — 最大允許間距'},
  {key: 'edgeOffset', label: 'Edge offset (mm)', description: '↔ — 第一條龍骨離板端邊距'},
  {key: 'boardGap', label: 'Board gap (mm)', description: '␣ — 板與板之間隙'},
];

const DEFAULTS: Record<FieldDef['key'], string> = {
  lengthSite: '9005',
  lengthBoard: '3000',
  widthJoist: '45',
  maxSpacing: '400',
  edgeOffset: '5',
  boardGap: '5',
};

export default function App() {
  const [values, setValues] = useState<Record<FieldDef['key'], string>>(DEFAULTS);
  const [copied, setCopied] = useState(false);
  const [, setCalcTick] = useState(0);

  // 即時計算：參數一改，結果即刻更新（parseFloat 與舊版讀值方式一致）
  const result = useMemo(
    () =>
      calculateJoistLayout({
        lengthSite: parseFloat(values.lengthSite),
        lengthBoard: parseFloat(values.lengthBoard),
        widthJoist: parseFloat(values.widthJoist),
        maxSpacing: parseFloat(values.maxSpacing),
        edgeOffset: parseFloat(values.edgeOffset),
        boardGap: parseFloat(values.boardGap),
      }),
    [values],
  );

  const copyCSV = () => {
    if (!result.rows.length) return;
    const csv = rowsToCSV(result.rows);
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(csv).then(done).catch(() => fallbackCopy(csv, done));
    } else {
      fallbackCopy(csv, done);
    }
  };

  const num = (r: JoistRow, v: string) =>
    r.isJoint ? <span className="joint-num">{v}</span> : <span className="num">{v}</span>;

  const columns: TableColumn<JoistRow>[] = [
    {
      key: 'number',
      header: 'Joist #',
      width: proportional(1),
      renderCell: r =>
        r.isJoint ? (
          <span className="joint-num">★ {r.number}</span>
        ) : (
          <span className="num">{r.number}</span>
        ),
    },
    {key: 'boardIndex', header: 'Board #', width: proportional(1), renderCell: r => num(r, String(r.boardIndex))},
    {key: 'segIndex', header: 'Seg #', width: proportional(1), renderCell: r => num(r, String(r.segIndex))},
    {key: 'left', header: 'Left (mm)', width: proportional(1), renderCell: r => num(r, r.left)},
    {key: 'center', header: 'Center (mm)', width: proportional(1), renderCell: r => num(r, r.center)},
    {key: 'right', header: 'Right (mm)', width: proportional(1), renderCell: r => num(r, r.right)},
  ];

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Joist Layout Calculator</h1>
          <p className="app-sub">龍骨佈局計算器 — Jupiter's Design Limited</p>
        </div>
        <Badge variant="neutral" label="Formula Mode" />
      </header>
      <div className="tiffany-rule" />
      <p className="formula-line">
        center(m,k) = (segmentLength × k + edgeOffset) + m × (boardLength + gap)
      </p>

      <div className="layout">
        <div className="no-print">
          <Card padding={4}>
            <h2 className="card-title">輸入參數</h2>
            <div className="form-grid">
              {FIELDS.map(f => (
                <TextInput
                  key={f.key}
                  label={f.label}
                  description={f.description}
                  value={values[f.key]}
                  inputMode="decimal"
                  onChange={v => setValues(prev => ({...prev, [f.key]: v}))}
                />
              ))}
            </div>
            <div className="btn-row">
              <Button
                label={copied ? '✅ Copied!' : '📋 Copy CSV'}
                variant="secondary"
                isDisabled={!result.rows.length}
                onClick={copyCSV}
              />
              <Button label="▶ Calculate" variant="primary" onClick={() => setCalcTick(t => t + 1)} />
              <Button label="🖨 列印" variant="secondary" onClick={() => window.print()} />
            </div>
            {result.rows.length > 0 && result.segmentLength !== null && (
              <div className="pill-row">
                <Badge
                  variant={result.spacingOk ? 'success' : 'warning'}
                  label={`Segment ${result.segmentLength.toFixed(1)} mm (n=${result.nSeg})`}
                />
                <Badge variant="neutral" label={`Max ${parseFloat(values.maxSpacing).toFixed(0)} mm`} />
                <Badge variant="neutral" label={`Joists ${result.rows.length}`} />
                <Badge variant="neutral" label={`Boards ${result.boardCount}`} />
                <Badge variant={result.jointCount > 0 ? 'warning' : 'neutral'} label={`Joints ★ ${result.jointCount}`} />
              </div>
            )}
            {result.error && (
              <div className="error-box">
                <Banner status="error" title={result.error} collapsible={false} />
              </div>
            )}
            <p className="live-note">參數改完即刻自動計，唔使㩒 Calculate（個掣保留俾習慣用）。</p>
          </Card>
        </div>

        <Card padding={4}>
          <div className="results-head">
            <h2 className="card-title">Layout Table — Joist Positions</h2>
            <span className="results-meta">{result.meta}</span>
          </div>
          {result.rows.length > 0 ? (
            <>
              <div className="print-summary">
                {FIELDS.map(f => (
                  <span key={f.key}>
                    {f.label}: {values[f.key]}{' '}
                  </span>
                ))}
                <span>
                  Segment: {result.segmentLength?.toFixed(2)} mm · {result.meta}
                </span>
              </div>
              <Table data={result.rows} columns={columns} idKey="number" hasHover />
              <div className="summary-footer">
                <span>
                  <span className="joint-num">★ Board Joint</span> — joists near board ends highlighted
                </span>
                <span>
                  Segment <strong>{result.segmentLength?.toFixed(2)} mm</strong>
                </span>
              </div>
            </>
          ) : (
            <p className="empty-state">{result.emptyMessage ?? '請輸入參數。'}</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function fallbackCopy(text: string, done: () => void) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  ta.style.top = '-9999px';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand('copy');
    done();
  } catch {
    alert('Copy failed. Please select and copy manually.');
  }
  document.body.removeChild(ta);
}
