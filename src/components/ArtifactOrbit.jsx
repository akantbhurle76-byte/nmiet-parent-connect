import React, { useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { UI_TEXT } from '../data/translations';

const SHORT_LABELS = {
  en: {
    'hostel-management': 'Hostel',
    'mess-menu': 'Mess Menu',
    'fees-scholarships': 'Fees & EBC',
    'training-placement': 'Placements',
    'academics-departments': 'Academics',
    'mht-cet-predictor': 'CET Predictor',
    'campus-transport': 'Campus',
    'bus-directions-desk': 'Bus & Map',
    'admissions-helpdesk': 'CAP Docs',
  },
  hi: {
    'hostel-management': 'हॉस्टल',
    'mess-menu': 'मेस मेनू',
    'fees-scholarships': 'फीस व EBC',
    'training-placement': 'प्लेसमेंट',
    'academics-departments': 'शैक्षणिक',
    'mht-cet-predictor': 'CET प्रिडिक्टर',
    'campus-transport': 'कैंपस',
    'bus-directions-desk': 'बस व नक्शा',
    'admissions-helpdesk': 'CAP दस्तावेज़',
  },
  mr: {
    'hostel-management': 'वसतिगृह',
    'mess-menu': 'मेस मेनू',
    'fees-scholarships': 'फी व EBC',
    'training-placement': 'प्लेसमेंट',
    'academics-departments': 'शिक्षण',
    'mht-cet-predictor': 'CET अंदाजक',
    'campus-transport': 'कॅम्पस',
    'bus-directions-desk': 'बस व नकाशा',
    'admissions-helpdesk': 'CAP कागदपत्रे',
  },
};

export default function ArtifactOrbit({ artifacts, onOpenArtifact, lang = 'en' }) {
  const [paused, setPaused] = useState(false);
  const [hoveredArt, setHoveredArt] = useState(null);
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const labels = SHORT_LABELS[lang] || SHORT_LABELS.en;

  const centerTitle = hoveredArt
    ? labels[hoveredArt.id] || hoveredArt.flair
    : 'NMIET 6310';
  const centerSub = hoveredArt
    ? hoveredArt.highlights?.[0]?.value || hoveredArt.subreddit
    : `${artifacts.length} Live Artifacts`;

  return (
    <div className={`orbit-stage ${paused ? 'is-paused' : ''}`}>
      <button
        type="button"
        className="orbit-toggle-btn"
        onClick={() => setPaused((p) => !p)}
        title={paused ? t.playOrbit : t.pauseOrbit}
      >
        {paused ? <Play size={12} /> : <Pause size={12} />}
        {paused ? t.playOrbit : t.pauseOrbit}
      </button>

      <div className="orbit-track-outer" aria-hidden="true" />
      <div className="orbit-track-inner" aria-hidden="true" />

      <div className="orbit-core">
        <span className="orbit-core-badge">
          <Sparkles size={11} /> {hoveredArt ? t.orbitClickToOpen : t.orbitAutonomous}
        </span>
        <strong className="orbit-core-title">{centerTitle}</strong>
        <span className="orbit-core-sub">{centerSub}</span>
      </div>

      <div className="orbit-wheel">
        {artifacts.map((art, index) => {
          const deg = (360 / artifacts.length) * index;
          return (
            <div
              key={art.id}
              className="orbit-arm"
              style={{ '--arm-deg': `${deg}deg` }}
            >
              <div className="orbit-carrier">
                <button
                  type="button"
                  className={`orbit-node flair-${art.flairColor}`}
                  onMouseEnter={() => setHoveredArt(art)}
                  onMouseLeave={() => setHoveredArt(null)}
                  onFocus={() => setHoveredArt(art)}
                  onBlur={() => setHoveredArt(null)}
                  onClick={() => onOpenArtifact(art.id, 0)}
                  title={art.title}
                >
                  <span className="orbit-dot" />
                  <span className="orbit-node-label">
                    {labels[art.id] || art.flair}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
