'use client';

/**
 * PM Mayors Floater Badge v3
 * 
 * Drop-in React/Next.js component.
 * Requires logo.png in the public/ folder.
 * 
 * Link: https://pmmayors.com
 * Tagline: Your AI PM Ambassador
 * 
 * Usage:
 *   import PMMayorsFloater from './PMMayorsFloater';
 *   <PMMayorsFloater />
 */
export default function PMMayorsFloater() {
  return (
    <>
      <style>{`
        .pm-brand-badge {
          position: fixed;
          bottom: 1.5rem;
          right: 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1.25rem;
          background: rgba(30, 41, 59, 0.95);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-radius: 50px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          text-decoration: none;
          color: #f8fafc;
          transition: all 0.3s ease;
          z-index: 1000;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        }
        .pm-brand-badge:hover {
          transform: translateY(-4px);
          border-color: #0ea5e9;
          box-shadow: 0 15px 50px rgba(14, 165, 233, 0.3);
        }
        .pm-brand-badge img {
          width: 36px;
          height: 36px;
          border-radius: 10px;
        }
        .pm-brand-badge-text {
          display: flex;
          flex-direction: column;
        }
        .pm-brand-badge-text strong {
          font-size: 0.9rem;
          font-weight: 600;
          background: linear-gradient(135deg, #e63946 0%, #f4a261 25%, #2a9d8f 50%, #264653 75%, #e76f51 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .pm-brand-badge-text span {
          font-size: 0.75rem;
          color: #94a3b8;
        }
        .pm-globe-icon {
          width: 22px;
          height: 22px;
          fill: #0ea5e9;
        }
        @media (max-width: 768px) {
          .pm-brand-badge {
            bottom: 1rem;
            right: 1rem;
            padding: 0.6rem 1rem;
          }
          .pm-brand-badge-text {
            display: none;
          }
        }
      `}</style>
      <a
        href="https://pmmayors.com"
        target="_blank"
        rel="noopener noreferrer"
        className="pm-brand-badge"
      >
        <img src="/logo.png" alt="PM Mayors" />
        <div className="pm-brand-badge-text">
          <strong>PM Mayors</strong>
          <span>Your AI PM Ambassador</span>
        </div>
        <svg className="pm-globe-icon" viewBox="0 0 24 24">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1 17.93V18c0-.55-.45-1-1-1H8v-2c0-.55-.45-1-1-1H5.07C4.4 12.68 4 11.38 4 10c0-2.1.8-4 2.1-5.45C6.7 6.02 8 7 8 8v1c0 1.1.9 2 2 2 .55 0 1 .45 1 1v2c0 1.1.9 2 2 2s2-.9 2-2v-1c.55 0 1-.45 1-1 0-.55.45-1 1-1h.93c.42 1.3.57 2.73.35 4.22-.31 2.08-1.38 3.97-3 5.33-.55.46-1.14.86-1.78 1.18C12.75 19.91 12.38 19.97 11 19.93z" />
        </svg>
      </a>
    </>
  );
}
