import React, { useState } from 'react';
import {
  Calculator,
  CheckSquare,
  Square,
  BarChart3,
  RotateCcw,
  Utensils,
  Compass,
  MapPin,
  Train,
  Bus,
  ExternalLink,
  Sparkles,
  Building2,
  BookOpen,
  Star,
} from 'lucide-react';
import {
  FEE_CALCULATOR_CATEGORIES,
  CAP_DOCUMENTS,
  PLACEMENT_BAR_DATA,
  MESS_WEEKLY_MENU,
  MHT_CET_BRANCH_CUTOFFS,
  PMPML_BUS_ROUTES,
  HOSTEL_WING_OPTIONS,
  RECRUITER_DIRECTORY,
  CAMPUS_FACILITY_TABS,
  BRANCH_EXPLORER_DATA,
  COLLEGE_INFO,
} from '../data/nmietData';
import { UI_TEXT, CATEGORY_LABELS, CAP_DOC_TRANSLATIONS } from '../data/translations';

const formatINR = (num) => '₹' + num.toLocaleString('en-IN');

export function HostelWingInspector() {
  const [selectedId, setSelectedId] = useState(HOSTEL_WING_OPTIONS[0].id);
  const active =
    HOSTEL_WING_OPTIONS.find((w) => w.id === selectedId) || HOSTEL_WING_OPTIONS[0];

  return (
    <div className="data-section" id="hostel-inspector">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Building2 size={17} />
        Interactive Hostel Wing & Room Comparator
      </h3>
      <div className="sort-pills" style={{ marginBottom: 12 }}>
        {HOSTEL_WING_OPTIONS.map((w) => (
          <button
            key={w.id}
            type="button"
            className={`pill ${selectedId === w.id ? 'active' : ''}`}
            onClick={() => setSelectedId(w.id)}
          >
            {w.label}
          </button>
        ))}
      </div>
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div className="info-kv">
          <span>Hostel Fee</span>
          <strong className="mono">{active.hostelFee}</strong>
        </div>
        <div className="info-kv">
          <span>Mandatory Mess Fee</span>
          <strong className="mono">{active.messFee}</strong>
        </div>
        <div className="info-kv">
          <span>Total Annual Package</span>
          <strong className="mono" style={{ color: 'var(--accent)' }}>
            {active.total}
          </strong>
        </div>
        <div className="info-kv">
          <span>Room Configuration</span>
          <strong>{active.roomType}</strong>
        </div>
        <p className="section-note">{active.highlights}</p>
      </div>
    </div>
  );
}

export function FeeCalculator({ lang = 'en' }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const catNames = CATEGORY_LABELS[lang] || {};

  const [catId, setCatId] = useState('open');
  const [hostelOption, setHostelOption] = useState('new');
  const [includeBus, setIncludeBus] = useState(false);

  const category =
    FEE_CALCULATOR_CATEGORIES.find((c) => c.id === catId) || FEE_CALCULATOR_CATEGORIES[0];

  const hostelCost =
    hostelOption === 'old' ? 114000 : hostelOption === 'new' ? 126000 : 0;
  const busCost = hostelOption === 'none' && includeBus ? 22000 : 0;
  const grandTotal = category.totalCollege + hostelCost + busCost;

  return (
    <div className="data-section" id="fee-calculator">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Calculator size={17} />
        {t.calcTitle}
      </h3>
      <div className="calc-grid">
        <div>
          <label
            htmlFor="calc-category"
            style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}
          >
            {t.calcCatLabel}
          </label>
          <select
            id="calc-category"
            className="form-select"
            value={catId}
            onChange={(e) => setCatId(e.target.value)}
          >
            {FEE_CALCULATOR_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {catNames[c.id] || c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="calc-hostel"
            style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}
          >
            {t.calcHostelLabel}
          </label>
          <select
            id="calc-hostel"
            className="form-select"
            value={hostelOption}
            onChange={(e) => setHostelOption(e.target.value)}
          >
            <option value="new">{t.calcHostelNew}</option>
            <option value="old">{t.calcHostelOld}</option>
            <option value="none">{t.calcHostelNone}</option>
          </select>
        </div>
      </div>

      {hostelOption === 'none' && (
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginTop: 10,
            fontSize: 12.5,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={includeBus}
            onChange={(e) => setIncludeBus(e.target.checked)}
          />
          {t.calcBusCheck}
        </label>
      )}

      <div
        style={{
          marginTop: 14,
          padding: 14,
          borderRadius: 10,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
        }}
      >
        <div className="info-kv">
          <span>{t.tuitionFee}</span>
          <strong className="mono">{formatINR(category.tuition)}</strong>
        </div>
        <div className="info-kv">
          <span>{t.devFee}</span>
          <strong className="mono">{formatINR(category.development)}</strong>
        </div>
        <div className="info-kv">
          <span>{t.sppuFee}</span>
          <strong className="mono">{formatINR(category.universityMisc)}</strong>
        </div>
        <div className="info-kv">
          <span>{t.hostelMessFee}</span>
          <strong className="mono">{formatINR(hostelCost)}</strong>
        </div>
        {busCost > 0 && (
          <div className="info-kv">
            <span>{t.busFee}</span>
            <strong className="mono">{formatINR(busCost)}</strong>
          </div>
        )}
        <div
          className="info-kv"
          style={{
            marginTop: 6,
            paddingTop: 10,
            borderTop: '2px solid var(--border)',
            fontSize: 15,
          }}
        >
          <strong>{t.estTotal}</strong>
          <strong className="mono" style={{ color: 'var(--accent)', fontSize: 17 }}>
            {formatINR(grandTotal)}
          </strong>
        </div>
        <p className="section-note" style={{ marginTop: 8 }}>
          <strong>{t.scholarshipNoteLabel}</strong> {category.scholarshipNote}
        </p>
      </div>
    </div>
  );
}

export function PlacementChart({ lang = 'en' }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const [tierFilter, setTierFilter] = useState('All');
  const maxPackage = 32;

  const filteredRecruiters =
    tierFilter === 'All'
      ? RECRUITER_DIRECTORY
      : RECRUITER_DIRECTORY.filter((r) => r.tier === tierFilter);

  return (
    <div className="data-section">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <BarChart3 size={17} />
        {t.placementChartTitle}
      </h3>
      <div>
        {PLACEMENT_BAR_DATA.map((item) => (
          <div key={item.branch} className="bar-row">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 12.5,
                fontWeight: 600,
                marginBottom: 4,
              }}
            >
              <span>
                {item.branch}{' '}
                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                  ({item.label})
                </span>
              </span>
              <span className="mono">
                Peak ₹{item.highest} LPA · Avg ₹{item.average} LPA
              </span>
            </div>
            <div className="bar-track">
              <div
                className="bar-fill-high"
                style={{ width: `${Math.max(12, (item.highest / maxPackage) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 16, borderTop: '1px dashed var(--border)', paddingTop: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
          Interactive Recruiter Tier Filter
        </div>
        <div className="sort-pills" style={{ marginBottom: 10 }}>
          {['All', 'Product / Global', 'IT Services', 'Core Engineering'].map((tier) => (
            <button
              key={tier}
              type="button"
              className={`pill ${tierFilter === tier ? 'active' : ''}`}
              onClick={() => setTierFilter(tier)}
            >
              {tier}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
          {filteredRecruiters.map((rec) => (
            <div
              key={rec.name}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: 10,
                fontSize: 12.5,
              }}
            >
              <strong>{rec.name}</strong>
              <div style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 11.5 }}>{rec.ctc}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{rec.branches}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BranchExplorer() {
  const [activeId, setActiveId] = useState(BRANCH_EXPLORER_DATA[0].id);
  const active =
    BRANCH_EXPLORER_DATA.find((b) => b.id === activeId) || BRANCH_EXPLORER_DATA[0];

  return (
    <div className="data-section" id="branch-explorer">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <BookOpen size={17} />
        Interactive Department & Autonomous Curriculum Explorer
      </h3>
      <div className="sort-pills" style={{ marginBottom: 12 }}>
        {BRANCH_EXPLORER_DATA.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`pill ${activeId === b.id ? 'active' : ''}`}
            onClick={() => setActiveId(b.id)}
          >
            {b.name}
          </button>
        ))}
      </div>
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div className="info-kv">
          <span>DTE Choice Code</span>
          <strong className="mono">{active.code}</strong>
        </div>
        <div className="info-kv">
          <span>Sanctioned Intake</span>
          <strong>{active.seats}</strong>
        </div>
        <div className="info-kv">
          <span>Open MHT-CET Range</span>
          <strong className="mono">{active.cutoff}</strong>
        </div>
        <p className="section-note" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {active.focus}
        </p>
      </div>
    </div>
  );
}

export function FacilityTour() {
  const [tabId, setTabId] = useState(CAMPUS_FACILITY_TABS[0].id);
  const active =
    CAMPUS_FACILITY_TABS.find((f) => f.id === tabId) || CAMPUS_FACILITY_TABS[0];

  return (
    <div className="data-section" id="facility-tour">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Sparkles size={17} />
        Interactive Campus Facility Explorer
      </h3>
      <div className="sort-pills" style={{ marginBottom: 12 }}>
        {CAMPUS_FACILITY_TABS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`pill ${tabId === f.id ? 'active' : ''}`}
            onClick={() => setTabId(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          {active.summary}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {active.highlights.map((h) => (
            <span key={h} className="verified-chip">
              {h}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CapChecklist({ checkedIds, onToggle, onReset, lang = 'en' }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const docTranslations = CAP_DOC_TRANSLATIONS[lang] || {};
  const completed = checkedIds.length;
  const total = CAP_DOCUMENTS.length;
  const percent = Math.round((completed / total) * 100);

  return (
    <div className="data-section" id="cap-checklist">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 10,
          flexWrap: 'wrap',
        }}
      >
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckSquare size={17} />
          {t.capChecklistTitle} ({completed}/{total} {t.readyWord} · {percent}%)
        </h3>
        {completed > 0 && (
          <button type="button" className="btn btn-sm" onClick={onReset}>
            <RotateCcw size={13} /> {t.clearWord}
          </button>
        )}
      </div>

      <div className="bar-track" style={{ marginBottom: 12, height: 8 }}>
        <div
          className="bar-fill-high"
          style={{ width: `${percent}%`, transition: 'width 0.25s ease' }}
        />
      </div>

      <div>
        {CAP_DOCUMENTS.map((doc) => {
          const isChecked = checkedIds.includes(doc.id);
          const localizedDoc = docTranslations[doc.id];
          return (
            <button
              key={doc.id}
              type="button"
              className={`checklist-item ${isChecked ? 'checked' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onToggle(doc.id);
              }}
            >
              <span
                style={{
                  color: isChecked ? 'var(--verified-text)' : 'var(--text-muted)',
                  marginTop: 1,
                }}
              >
                {isChecked ? <CheckSquare size={17} /> : <Square size={17} />}
              </span>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    textDecoration: isChecked ? 'line-through' : 'none',
                  }}
                >
                  {localizedDoc ? localizedDoc.label : doc.label}
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {t.requiredFor} {localizedDoc ? localizedDoc.requiredFor : doc.requiredFor}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function MessMenuWidget({ lang = 'en' }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const [selectedDay, setSelectedDay] = useState(0);
  const [fullWeek, setFullWeek] = useState(false);
  const [dietFilter, setDietFilter] = useState('all');
  const activeDay = MESS_WEEKLY_MENU[selectedDay] || MESS_WEEKLY_MENU[0];

  const sanitizeVeg = (text) =>
    dietFilter === 'veg'
      ? text
          .replace(/,?\s*Boiled Eggs/gi, '')
          .replace(/,?\s*Eggs Curry/gi, ' (Pure Veg Sev Bhaji Counter)')
          .replace(/Chicken Curry \(Non-Veg\) \/ /gi, '')
      : text;

  return (
    <div className="data-section" id="mess-schedule">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Utensils size={17} />
          {t.messTitle}
        </h3>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill ${dietFilter === 'all' ? 'active' : ''}`}
            onClick={() => setDietFilter('all')}
          >
            All Meals
          </button>
          <button
            type="button"
            className={`pill ${dietFilter === 'veg' ? 'active' : ''}`}
            onClick={() => setDietFilter('veg')}
          >
            Pure Veg View
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setFullWeek((w) => !w)}
          >
            {fullWeek ? t.dayViewBtn : t.fullWeekBtn}
          </button>
        </div>
      </div>

      {!fullWeek ? (
        <>
          <div className="sort-pills" style={{ marginBottom: 12 }}>
            {MESS_WEEKLY_MENU.map((m, idx) => (
              <button
                key={m.day}
                type="button"
                className={`pill ${selectedDay === idx ? 'active' : ''}`}
                onClick={() => setSelectedDay(idx)}
              >
                {m.short}
              </button>
            ))}
          </div>

          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 14,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent)', marginBottom: 4 }}>
                {t.breakfastLabel}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                {sanitizeVeg(activeDay.breakfast)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--navy)', marginBottom: 4 }}>
                {t.lunchLabel}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                {sanitizeVeg(activeDay.lunch)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--verified-text)', marginBottom: 4 }}>
                {t.snacksLabel}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                {sanitizeVeg(activeDay.snacks)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent)', marginBottom: 4 }}>
                {t.dinnerLabel}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                {sanitizeVeg(activeDay.dinner)}
              </div>
            </div>
          </div>
          <p className="section-note">
            Official Nutan College Weekly Menu ({activeDay.day} · {activeDay.date}). Separate pure-veg serving counters maintained daily.
          </p>
        </>
      ) : (
        <div className="table-scroll">
          <table className="official-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>{t.breakfastLabel}</th>
                <th>{t.lunchLabel}</th>
                <th>{t.snacksLabel}</th>
                <th>{t.dinnerLabel}</th>
              </tr>
            </thead>
            <tbody>
              {MESS_WEEKLY_MENU.map((m) => (
                <tr key={m.day}>
                  <td style={{ fontWeight: 700 }}>{m.day}</td>
                  <td>{sanitizeVeg(m.breakfast)}</td>
                  <td>{sanitizeVeg(m.lunch)}</td>
                  <td>{sanitizeVeg(m.snacks)}</td>
                  <td>{sanitizeVeg(m.dinner)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function CetPredictor({ lang = 'en' }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const [examMode, setExamMode] = useState('cet'); // 'cet' | 'jee'
  const [jeeInputType, setJeeInputType] = useState('rank'); // 'rank' | 'pct'
  const [percentile, setPercentile] = useState(89.5);
  const [jeeRank, setJeeRank] = useState(21500);
  const [jeePct, setJeePct] = useState(82.0);
  const [category, setCategory] = useState('open');
  const [shortlisted, setShortlisted] = useState(['631024510']);

  const parsedCet = Math.max(0, Math.min(100, Number(percentile) || 0));
  const parsedJeeRank = Math.max(1, Number(jeeRank) || 1);
  const parsedJeePct = Math.max(0, Math.min(100, Number(jeePct) || 0));

  const getCetStatus = (cutoff) => {
    if (parsedCet >= cutoff) return { label: t.cetHigh, cls: 'flair-emerald' };
    if (parsedCet >= cutoff - 3.5) return { label: t.cetBorder, cls: 'flair-amber' };
    return { label: t.cetStretch, cls: 'flair-terracotta' };
  };

  const getJeeStatus = (jee) => {
    if (jeeInputType === 'rank') {
      if (parsedJeeRank <= jee.rankLow) return { label: t.cetHigh, cls: 'flair-emerald' };
      if (parsedJeeRank <= jee.rankHigh) return { label: t.cetBorder, cls: 'flair-amber' };
      return { label: t.cetStretch, cls: 'flair-terracotta' };
    }
    if (parsedJeePct >= jee.pctMin) return { label: t.cetHigh, cls: 'flair-emerald' };
    if (parsedJeePct >= jee.pctMin - 4.0) return { label: t.cetBorder, cls: 'flair-amber' };
    return { label: t.cetStretch, cls: 'flair-terracotta' };
  };

  const toggleShortlist = (code) => {
    setShortlisted((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  return (
    <div className="data-section" id="cet-predictor">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={17} />
          {t.cetTitle}
        </h3>
        <div className="sort-pills">
          <button
            type="button"
            className={`pill ${examMode === 'cet' ? 'active' : ''}`}
            onClick={() => setExamMode('cet')}
          >
            {t.cetExamModeMht}
          </button>
          <button
            type="button"
            className={`pill ${examMode === 'jee' ? 'active' : ''}`}
            onClick={() => setExamMode('jee')}
          >
            {t.cetExamModeJee}
          </button>
        </div>
      </div>

      {examMode === 'cet' ? (
        <div className="calc-grid" style={{ marginBottom: 14 }}>
          <div>
            <label
              htmlFor="cet-percentile-input"
              style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}
            >
              {t.cetPercentileLabel}: <strong className="mono">{parsedCet.toFixed(1)}%ile</strong>
            </label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                id="cet-percentile-input"
                type="range"
                min="40"
                max="99.9"
                step="0.1"
                value={parsedCet}
                onChange={(e) => setPercentile(e.target.value)}
                style={{ flex: 1, accentColor: 'var(--accent)' }}
              />
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                className="form-input mono"
                style={{ width: 88 }}
                value={percentile}
                onChange={(e) => setPercentile(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cet-category-select"
              style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}
            >
              {t.cetCategoryLabel}
            </label>
            <select
              id="cet-category-select"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="open">OPEN / OMS</option>
              <option value="obc">OBC / EWS / SEBC</option>
              <option value="tfws">TFWS</option>
              <option value="scst">SC / ST</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="calc-grid" style={{ marginBottom: 14 }}>
          <div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
              <button
                type="button"
                className={`pill ${jeeInputType === 'rank' ? 'active' : ''}`}
                onClick={() => setJeeInputType('rank')}
              >
                {t.jeeByRank}
              </button>
              <button
                type="button"
                className={`pill ${jeeInputType === 'pct' ? 'active' : ''}`}
                onClick={() => setJeeInputType('pct')}
              >
                {t.jeeByPct}
              </button>
            </div>
            {jeeInputType === 'rank' ? (
              <div>
                <label
                  htmlFor="jee-rank-input"
                  style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}
                >
                  {t.jeeRankLabel}: <strong className="mono">#{parsedJeeRank.toLocaleString('en-IN')}</strong>
                </label>
                <input
                  id="jee-rank-input"
                  type="number"
                  min="1"
                  max="300000"
                  step="500"
                  className="form-input mono"
                  value={jeeRank}
                  onChange={(e) => setJeeRank(e.target.value)}
                />
              </div>
            ) : (
              <div>
                <label
                  htmlFor="jee-pct-input"
                  style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}
                >
                  {t.jeePctLabel}: <strong className="mono">{parsedJeePct.toFixed(1)}%ile</strong>
                </label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input
                    type="range"
                    min="35"
                    max="99"
                    step="0.5"
                    value={parsedJeePct}
                    onChange={(e) => setJeePct(e.target.value)}
                    style={{ flex: 1, accentColor: 'var(--accent)' }}
                  />
                  <input
                    id="jee-pct-input"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    className="form-input mono"
                    style={{ width: 88 }}
                    value={jeePct}
                    onChange={(e) => setJeePct(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 12,
              fontSize: 12.5,
              color: 'var(--text-secondary)',
            }}
          >
            <strong>All-India JEE Main CAP Quota</strong>
            <div style={{ marginTop: 4 }}>
              JEE Main candidates compete for All-India (AI) CAP seats across all 6 branches regardless of state category.
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
        {MHT_CET_BRANCH_CUTOFFS.map((item) => {
          const reqCet = item.cutoffs[category] ?? item.cutoffs.open;
          const st = examMode === 'cet' ? getCetStatus(reqCet) : getJeeStatus(item.jeeMain);
          const isSaved = shortlisted.includes(item.code);
          return (
            <div
              key={item.code}
              style={{
                background: 'var(--bg-surface)',
                border: `1px solid ${isSaved ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 10,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className={`flair-badge ${st.cls}`}>{st.label}</span>
                <button
                  type="button"
                  className="inline-action"
                  onClick={() => toggleShortlist(item.code)}
                  title="Bookmark branch for CAP Option Form"
                >
                  <Star size={13} fill={isSaved ? 'var(--accent)' : 'none'} color={isSaved ? 'var(--accent)' : 'currentColor'} />
                  <span className="mono">{item.code}</span>
                </button>
              </div>
              <strong style={{ fontSize: 13.5 }}>{item.branch}</strong>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                <span>{item.seats} {t.cetSeats}</span>
                <span className="mono">
                  {examMode === 'cet'
                    ? `CET: ~${reqCet}%ile`
                    : jeeInputType === 'rank'
                    ? `JEE: ${item.jeeMain.rankLabel}`
                    : `JEE: ~${item.jeeMain.pctMin}%+`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="section-note">
        {t.cetDisclaimer} · CAP Option Form Shortlist ({shortlisted.length}): <span className="mono">{shortlisted.join(', ') || 'None'}</span>
      </p>
    </div>
  );
}

export function CampusDirectionsCard({ lang = 'en' }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const [mapMode, setMapMode] = useState('google');
  const [busFilter, setBusFilter] = useState('All');

  const visibleRoutes =
    busFilter === 'All'
      ? PMPML_BUS_ROUTES
      : PMPML_BUS_ROUTES.filter((r) =>
          r.area.toLowerCase().includes(busFilter.toLowerCase())
        );

  return (
    <div className="data-section" id="campus-directions">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Compass size={17} />
          {t.directionsTitle}
        </h3>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`pill ${mapMode === 'google' ? 'active' : ''}`}
            onClick={() => setMapMode('google')}
          >
            Google Map
          </button>
          <button
            type="button"
            className={`pill ${mapMode === 'osm' ? 'active' : ''}`}
            onClick={() => setMapMode('osm')}
          >
            Street Map
          </button>
          <a
            href={COLLEGE_INFO.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary btn-sm"
          >
            <ExternalLink size={13} /> {t.openGoogleMaps}
          </a>
        </div>
      </div>

      <div className="calc-grid">
        <div
          style={{
            borderRadius: 10,
            overflow: 'hidden',
            border: '1px solid var(--border)',
            background: 'var(--bg-surface)',
            minHeight: 245,
          }}
        >
          <iframe
            title="NMIET Talegaon Campus Location Map"
            src={mapMode === 'google' ? COLLEGE_INFO.mapEmbedUrl : COLLEGE_INFO.osmEmbedUrl}
            style={{ width: '100%', height: 255, border: 0, display: 'block' }}
            loading="lazy"
          />
        </div>

        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <MapPin size={16} style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }} />
            <div>
              <strong>NMIET Campus Address (18.7291° N, 73.6647° E)</strong>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{COLLEGE_INFO.address}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Train size={16} style={{ color: 'var(--navy)', marginTop: 2, flexShrink: 0 }} />
            <div style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{t.landmark1}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Compass size={16} style={{ color: 'var(--verified-text)', marginTop: 2, flexShrink: 0 }} />
            <div style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{t.landmark2}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <Bus size={16} style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }} />
            <div style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{t.landmark3}</div>
          </div>
          <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 8, fontSize: 12 }}>
            <strong>{t.transportDeskLabel}:</strong>
            <div>{COLLEGE_INFO.phones.transport1}</div>
            <div>{COLLEGE_INFO.phones.transport2}</div>
          </div>
        </div>
      </div>

      {/* Interactive PMPML & Campus Bus Route Finder */}
      <div style={{ marginTop: 14, borderTop: '1px dashed var(--border)', paddingTop: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
          Interactive PMPML Public Bus & Area Route Finder
        </div>
        <div className="sort-pills" style={{ marginBottom: 10 }}>
          {['All', 'Bhosari', 'Nigdi', 'Pune City', 'Lonavala'].map((area) => (
            <button
              key={area}
              type="button"
              className={`pill ${busFilter === area ? 'active' : ''}`}
              onClick={() => setBusFilter(area)}
            >
              {area}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8 }}>
          {visibleRoutes.map((r) => (
            <div
              key={r.route}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: 10,
                fontSize: 12.5,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span className="flair-badge flair-navy">{r.route}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.area}</span>
              </div>
              <strong>{r.corridor}</strong>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                Stop: {r.stop}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
