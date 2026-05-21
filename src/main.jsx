import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen,
  Check,
  ChevronRight,
  ClipboardList,
  Factory,
  FileText,
  Home,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from 'lucide-react';
import './styles.css';

const observationOptions = [
  '온도',
  '압력',
  '속도',
  '시간',
  '소리',
  '진동',
  '냄새',
  '색상',
  '표면 상태',
  '치수',
  '중량',
  '불량 유형',
];

const defectTags = ['미충전', '버', '광택 저하', '치수 불량', '소음', '진동', '온도 문제', '압력 문제'];

const resultOptions = ['개선됨', '변화 없음', '악화됨', '다른 불량 발생', '추가 확인 필요'];

const initialRecord = {
  processName: '사출 성형',
  productName: '',
  materialName: '',
  machineName: '',
  workerName: '',
  sensoryExpression: '',
  observationSignals: [],
  conditionMemo: '',
  beforeValues: '',
  actionTaken: '',
  afterValues: '',
  actionReason: '',
  result: '개선됨',
  confidence: 3,
  memo: '',
  tags: [],
};

const sampleCards = [
  {
    id: 'sample-1',
    title: '수지 흐름이 무겁고 끝단 미충전이 있을 때 보압 조정',
    processName: '사출 성형',
    problemType: '미충전',
    ifCondition: ['제품 끝단 충전이 부족하다.', '수지 흐름이 평소보다 무겁게 느껴진다.', '표면 광택이 떨어진다.'],
    thenAction: ['보압을 3~5% 단계적으로 올린다.', '금형 온도와 수지 건조 상태를 함께 확인한다.'],
    becauseReason: '수지 유동성이 낮아져 충전과 압력 유지가 부족할 가능성이 있다.',
    expectedResult: '끝단 충전이 개선되고 표면 상태가 안정된다.',
    actualResult: '보압 5% 상승 후 미충전 현상이 감소했다.',
    exceptionCase: '버가 발생하면 보압 상승을 멈추고 온도 조건과 냉각 시간을 함께 점검한다.',
    cautionForBeginner: '수지가 차갑게 느껴진다고 무조건 온도만 올리지 말고 압력, 충전 시간, 표면 상태를 함께 본다.',
    confidenceScore: 4,
    verifiedCount: 2,
    tags: ['미충전', '광택 저하', '보압'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    title: '기계 소음과 표면 흔들림 발생 시 속도 조정',
    processName: '가공',
    problemType: '진동',
    ifCondition: ['기계 작동음이 평소보다 거칠다.', '진동이 증가한다.', '제품 표면에 흔들림 자국이 보인다.'],
    thenAction: ['작동 속도를 5~10% 낮춘다.', '윤활 상태와 체결부를 확인한다.'],
    becauseReason: '과도한 속도나 기계적 저항으로 인해 진동과 품질 편차가 발생할 수 있다.',
    expectedResult: '진동이 감소하고 표면 품질이 안정된다.',
    actualResult: '속도 조정 후 표면 흔들림이 줄었다.',
    exceptionCase: '소음이 계속되면 설비를 정지하고 체결부와 베어링 상태를 점검한다.',
    cautionForBeginner: '소리가 거칠 때 속도만 낮추지 말고 진동 위치와 표면 흔적을 같이 확인한다.',
    confidenceScore: 3,
    verifiedCount: 1,
    tags: ['소음', '진동', '속도'],
    createdAt: new Date().toISOString(),
  },
];

function loadCards() {
  const stored = localStorage.getItem('sensation-note-cards');
  return stored ? JSON.parse(stored) : sampleCards;
}

function buildKnowhowCard(record) {
  const primaryTag = record.tags[0] || record.observationSignals[0] || '이상 징후';
  const signalSentences = record.observationSignals.length
    ? record.observationSignals.map((signal) => `${signal} 관련 이상 신호가 관찰된다.`)
    : ['작업자가 평소와 다른 감각을 느낀다.'];

  return {
    id: crypto.randomUUID(),
    title: `${primaryTag} 발생 시 ${extractActionKeyword(record.actionTaken)} 조치 규칙`,
    processName: record.processName || '미지정 공정',
    problemType: primaryTag,
    ifCondition: [cleanSentence(record.sensoryExpression), ...signalSentences].filter(Boolean),
    thenAction: [cleanSentence(record.actionTaken) || '현장 기준에 따라 조건을 단계적으로 조정한다.'],
    becauseReason:
      cleanSentence(record.actionReason) ||
      '숙련자의 감각과 관찰 신호가 기존 정상 조건에서 벗어났기 때문에 조치가 필요하다고 판단했다.',
    expectedResult: `${primaryTag} 징후가 줄고 공정 상태가 정상 범위로 회복된다.`,
    actualResult: `${record.result}: ${cleanSentence(record.memo) || cleanSentence(record.afterValues) || '조치 후 결과를 저장했다.'}`,
    exceptionCase: '같은 조치 후 다른 불량이 생기면 조정을 멈추고 조건값을 다시 비교한다.',
    cautionForBeginner: '하나의 감각만 보고 판단하지 말고 공정 조건, 관찰 신호, 조치 전후 값을 함께 확인한다.',
    confidenceScore: Number(record.confidence),
    verifiedCount: record.result === '개선됨' ? 1 : 0,
    tags: unique([...record.tags, ...record.observationSignals.slice(0, 3), record.processName].filter(Boolean)),
    createdAt: new Date().toISOString(),
    sourceRecord: record,
  };
}

function cleanSentence(value) {
  if (!value.trim()) return '';
  return value.trim().replace(/[.。]+$/, '') + '.';
}

function extractActionKeyword(action) {
  if (!action.trim()) return '조건 조정';
  return action.trim().split(/\s+/).slice(0, 3).join(' ');
}

function unique(items) {
  return [...new Set(items)];
}

function App() {
  const [screen, setScreen] = useState('home');
  const [record, setRecord] = useState(initialRecord);
  const [cards, setCards] = useState(loadCards);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    localStorage.setItem('sensation-note-cards', JSON.stringify(cards));
  }, [cards]);

  const draftCard = useMemo(() => buildKnowhowCard(record), [record]);
  const selectedCard = cards.find((card) => card.id === selectedCardId) || cards[0];
  const filteredCards = cards.filter((card) => {
    const text = [card.title, card.processName, card.problemType, card.becauseReason, card.actualResult, ...card.tags].join(' ');
    return text.toLowerCase().includes(query.toLowerCase());
  });

  function updateField(name, value) {
    setRecord((prev) => ({ ...prev, [name]: value }));
  }

  function toggleListValue(field, value) {
    setRecord((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((item) => item !== value) : [...prev[field], value],
      };
    });
  }

  function saveCard() {
    const card = buildKnowhowCard(record);
    setCards((prev) => [card, ...prev]);
    setSelectedCardId(card.id);
    setRecord(initialRecord);
    setScreen('cards');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">제조 현장 노하우 수집 MVP</p>
          <h1>감각노트</h1>
        </div>
        <Factory size={28} aria-hidden="true" />
      </header>

      <main>
        {screen === 'home' && <HomeScreen cards={cards} onStart={() => setScreen('record')} onOpenCards={() => setScreen('cards')} />}
        {screen === 'record' && (
          <RecordScreen
            record={record}
            updateField={updateField}
            toggleListValue={toggleListValue}
            draftCard={draftCard}
            onSave={saveCard}
          />
        )}
        {screen === 'cards' && (
          <CardsScreen
            cards={filteredCards}
            selectedCard={selectedCard}
            query={query}
            setQuery={setQuery}
            onSelect={setSelectedCardId}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="주요 화면">
        <NavButton active={screen === 'home'} icon={<Home size={19} />} label="홈" onClick={() => setScreen('home')} />
        <NavButton active={screen === 'record'} icon={<Plus size={19} />} label="기록" onClick={() => setScreen('record')} />
        <NavButton active={screen === 'cards'} icon={<BookOpen size={19} />} label="카드" onClick={() => setScreen('cards')} />
      </nav>
    </div>
  );
}

function HomeScreen({ cards, onStart, onOpenCards }) {
  const weekCount = cards.filter((card) => Date.now() - new Date(card.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000).length;
  const topTags = unique(cards.flatMap((card) => card.tags)).slice(0, 6);

  return (
    <section className="screen">
      <button className="primary-action" onClick={onStart}>
        <Plus size={22} />
        오늘 기록하기
      </button>

      <div className="metric-grid">
        <Metric label="이번 주 기록" value={`${weekCount}개`} />
        <Metric label="노하우 카드" value={`${cards.length}개`} />
      </div>

      <section className="panel">
        <div className="section-title">
          <ClipboardList size={18} />
          <h2>최근 노하우 카드</h2>
        </div>
        {cards.slice(0, 3).map((card) => (
          <button className="list-row" key={card.id} onClick={onOpenCards}>
            <span>{card.title}</span>
            <ChevronRight size={18} />
          </button>
        ))}
      </section>

      <section className="panel">
        <div className="section-title">
          <Tag size={18} />
          <h2>자주 발생한 이상 징후</h2>
        </div>
        <div className="chips">
          {topTags.map((tag) => (
            <span className="chip" key={tag}>{tag}</span>
          ))}
        </div>
      </section>
    </section>
  );
}

function RecordScreen({ record, updateField, toggleListValue, draftCard, onSave }) {
  const canSave = record.sensoryExpression.trim() && record.actionTaken.trim();

  return (
    <section className="screen record-layout">
      <section className="panel">
        <div className="section-title">
          <FileText size={18} />
          <h2>1. 감각 기록</h2>
        </div>
        <label className="field">
          <span>오늘 느낀 이상 감각</span>
          <textarea
            value={record.sensoryExpression}
            onChange={(event) => updateField('sensoryExpression', event.target.value)}
            placeholder="예: 수지가 평소보다 차갑고 흐름이 무겁게 느껴졌다."
          />
        </label>
        <div className="chips selectable">
          {observationOptions.map((signal) => (
            <button
              className={record.observationSignals.includes(signal) ? 'chip selected' : 'chip'}
              key={signal}
              onClick={() => toggleListValue('observationSignals', signal)}
            >
              {signal}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-title">
          <SlidersHorizontal size={18} />
          <h2>2. 공정 조건</h2>
        </div>
        <div className="field-grid">
          <TextInput label="공정명" value={record.processName} onChange={(value) => updateField('processName', value)} />
          <TextInput label="제품명" value={record.productName} onChange={(value) => updateField('productName', value)} />
          <TextInput label="소재명" value={record.materialName} onChange={(value) => updateField('materialName', value)} />
          <TextInput label="설비명" value={record.machineName} onChange={(value) => updateField('machineName', value)} />
        </div>
        <label className="field">
          <span>조건값 메모</span>
          <textarea
            value={record.conditionMemo}
            onChange={(event) => updateField('conditionMemo', event.target.value)}
            placeholder="예: 금형 온도 65도, 보압 40%, 냉각 12초, 습도 높음"
          />
        </label>
      </section>

      <section className="panel">
        <div className="section-title">
          <Check size={18} />
          <h2>3. 조치와 결과</h2>
        </div>
        <TextInput label="조치 전 값" value={record.beforeValues} onChange={(value) => updateField('beforeValues', value)} />
        <TextInput label="실제 조치" value={record.actionTaken} onChange={(value) => updateField('actionTaken', value)} placeholder="예: 보압을 5% 올림" />
        <TextInput label="조치 후 값" value={record.afterValues} onChange={(value) => updateField('afterValues', value)} />
        <label className="field">
          <span>조정 이유</span>
          <textarea
            value={record.actionReason}
            onChange={(event) => updateField('actionReason', event.target.value)}
            placeholder="예: 유동성이 낮아져 충전 압력 유지가 부족하다고 판단함"
          />
        </label>
        <div className="segmented">
          {resultOptions.map((result) => (
            <button
              className={record.result === result ? 'active' : ''}
              key={result}
              onClick={() => updateField('result', result)}
            >
              {result}
            </button>
          ))}
        </div>
        <label className="field">
          <span>신뢰도 {record.confidence}/5</span>
          <input
            type="range"
            min="1"
            max="5"
            value={record.confidence}
            onChange={(event) => updateField('confidence', event.target.value)}
          />
        </label>
        <label className="field">
          <span>작업자 코멘트</span>
          <textarea
            value={record.memo}
            onChange={(event) => updateField('memo', event.target.value)}
            placeholder="예: 보압 상승 후 끝단 충전과 광택이 함께 개선됨"
          />
        </label>
        <div className="chips selectable">
          {defectTags.map((tag) => (
            <button
              className={record.tags.includes(tag) ? 'chip selected' : 'chip'}
              key={tag}
              onClick={() => toggleListValue('tags', tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      <KnowledgeCardPreview card={draftCard} />

      <button className="primary-action sticky-save" disabled={!canSave} onClick={onSave}>
        <BookOpen size={20} />
        If-Then 카드 저장
      </button>
    </section>
  );
}

function CardsScreen({ cards, selectedCard, query, setQuery, onSelect }) {
  return (
    <section className="screen cards-layout">
      <section className="panel">
        <div className="search-box">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="공정, 불량, 감각, 조치 검색" />
        </div>
        <div className="card-list">
          {cards.map((card) => (
            <button className="knowledge-list-item" key={card.id} onClick={() => onSelect(card.id)}>
              <strong>{card.title}</strong>
              <span>{card.processName} · 신뢰도 {card.confidenceScore}/5 · 검증 {card.verifiedCount}회</span>
            </button>
          ))}
        </div>
      </section>
      {selectedCard && <KnowledgeCardPreview card={selectedCard} expanded />}
    </section>
  );
}

function KnowledgeCardPreview({ card, expanded = false }) {
  return (
    <section className="knowhow-card">
      <div className="card-header">
        <div>
          <p className="eyebrow">If-Then 노하우 카드</p>
          <h2>{card.title}</h2>
        </div>
        <Sparkles size={22} />
      </div>
      <RuleBlock title="If" lines={card.ifCondition} />
      <RuleBlock title="Then" lines={card.thenAction} />
      <InfoBlock title="Because" text={card.becauseReason} />
      <InfoBlock title="Expected Result" text={card.expectedResult} />
      <InfoBlock title="Actual Result" text={card.actualResult} />
      {expanded && (
        <>
          <InfoBlock title="Exception" text={card.exceptionCase} />
          <InfoBlock title="Beginner Caution" text={card.cautionForBeginner} />
        </>
      )}
      <div className="card-footer">
        <span>신뢰도 {card.confidenceScore}/5</span>
        <span>검증 {card.verifiedCount}회</span>
      </div>
      <div className="chips">
        {card.tags.map((tag) => (
          <span className="chip" key={tag}>{tag}</span>
        ))}
      </div>
    </section>
  );
}

function RuleBlock({ title, lines }) {
  return (
    <div className="rule-block">
      <strong>{title}</strong>
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

function InfoBlock({ title, text }) {
  return (
    <div className="info-block">
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function TextInput({ label, value, onChange, placeholder = '' }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }) {
  return (
    <button className={active ? 'active' : ''} onClick={onClick}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

createRoot(document.getElementById('root')).render(<App />);
