'use client';

import { useState, useEffect, useRef } from 'react';

interface TextRevealProps {
  word?: string;
  className?: string;
  tag?: 'h1' | 'h2' | 'h3' | 'span';
}

export default function TextReveal({ word = "Cinematic Reveal", className = "", tag: Tag = 'h2' }: TextRevealProps) {
  const [key, setKey] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); setKey(k => k + 1); } },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      <Tag aria-label={word} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', margin: 0 }}>
        {word.split("").map((char, i) => (
          <span
            key={`${key}-${i}`}
            style={{
              display: 'inline-block',
              opacity: visible ? 1 : 0,
              filter: visible ? 'blur(0)' : 'blur(12px)',
              transform: visible ? 'translateY(0) scale(1)' : 'translateY(40%) scale(1.1)',
              transition: `opacity 0.8s cubic-bezier(0.16,1,0.3,1) ${i * 0.04}s, filter 0.8s cubic-bezier(0.16,1,0.3,1) ${i * 0.04}s, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${i * 0.04}s`,
            }}
          >
            {char === " " ? " " : char}
          </span>
        ))}
      </Tag>
    </div>
  );
}
