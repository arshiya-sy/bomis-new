// Small line icons for each sport (same rounded stroke language as the site).
const PATHS = {
  swimming: (
    <>
      <circle cx="16.5" cy="6" r="2" />
      <path d="M6 12.5l4.2-5 3.8 3" />
      <path d="M3 15.5c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 2-1.5" />
      <path d="M3 19.5c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5" />
    </>
  ),
  football: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.6l4 2.9-1.5 4.6h-5L8 10.5z" />
      <path d="M12 3v4.6M16 10.5l4.4-1.4M14.5 15.1l2.7 3.7M9.5 15.1l-2.7 3.7M8 10.5L3.6 9.1" />
    </>
  ),
  basketball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3v18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8" />
    </>
  ),
  cricket: (
    <>
      <path d="M14.5 3.5l6 6-8.6 8.6a2 2 0 0 1-2.8 0l-.7-.7a2 2 0 0 1 0-2.8z" />
      <path d="M8 17.4l-4 3.6" />
      <circle cx="6" cy="6" r="2.2" />
    </>
  ),
  pickleball: (
    <>
      <rect x="4.5" y="2.5" width="10" height="12.5" rx="5" />
      <path d="M9.5 15v6" />
      <circle cx="18" cy="17" r="2.6" />
    </>
  ),
  badminton: (
    <>
      <path d="M12 21.5a2.6 2.6 0 0 0 2.6-2.6H9.4a2.6 2.6 0 0 0 2.6 2.6z" />
      <path d="M9.4 18.9L6 3.5h12l-3.4 15.4" />
      <path d="M9.2 3.5l1.4 15.4M14.8 3.5l-1.4 15.4M12 3.5v15.4" />
    </>
  ),
  skating: (
    <>
      <path d="M5 3.5h5.2v7.2l6.8 2.4a2.6 2.6 0 0 1 2 2.5v1.2H5z" />
      <circle cx="7.6" cy="20" r="1.6" />
      <circle cx="16.4" cy="20" r="1.6" />
    </>
  ),
}

export default function SportIcon({ id, className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[id]}
    </svg>
  )
}
