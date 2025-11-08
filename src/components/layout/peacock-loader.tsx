"use client";
import React from 'react';

export default function PeacockLoader({ className }: { className?: string }) {
  // Simple inline animated peacock SVG. Lightweight, no external assets.
  return (
    <div className={className} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="40" height="40" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden>
        <g transform="translate(24,24)">
          {/* Body */}
          <circle cx="0" cy="0" r="6" fill="#0ea5a4" />

          {/* Feathers: 7 feathers rotated around the body with subtle scale/opacity animation */}
          {[ -60, -30, 0, 30, 60, 90, 120 ].map((angle, i) => (
            <g key={angle} transform={`rotate(${angle}) translate(12,0)`}>
              <ellipse cx="0" cy="0" rx="6" ry="10" fill={i % 2 === 0 ? '#2563eb' : '#7c3aed'} opacity="0.9">
                <animateTransform attributeName="transform" type="scale" values="0.75;1.05;0.85" dur="1.2s" repeatCount="indefinite" begin={`${i * 0.12}s`} />
                <animate attributeName="opacity" values="0.5;1;0.6" dur="1.2s" repeatCount="indefinite" begin={`${i * 0.12}s`} />
              </ellipse>
            </g>
          ))}

          {/* small head dot */}
          <circle cx="8" cy="-6" r="2.2" fill="#fde68a" />
        </g>
      </svg>
    </div>
  );
}
