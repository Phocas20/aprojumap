import React from 'react';

export default function PageHero({ eyebrow, title, children }) {
  return (
    <section className="ap-pagehero">
      <div className="container">
        {eyebrow && <p className="ap-eyebrow ap-eyebrow-light mb-3">{eyebrow}</p>}
        <h1>{title}</h1>
        {children && <p className="lead">{children}</p>}
      </div>
    </section>
  );
}
