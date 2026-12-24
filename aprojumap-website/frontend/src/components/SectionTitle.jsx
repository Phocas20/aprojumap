import React from 'react';

export default function SectionTitle({ eyebrow, title, children, icon: Icon, center = false, light = false }) {
  return (
    <div className={`ap-section-title ${center ? 'text-center mx-auto' : ''} ${light ? 'is-light' : ''}`}>
      {eyebrow && <p className="ap-eyebrow">{Icon && <Icon size={15} strokeWidth={2.3} aria-hidden="true" />}<span>{eyebrow}</span></p>}
      <h2>{title}</h2>
      {children && <p className="ap-section-lead">{children}</p>}
    </div>
  );
}
