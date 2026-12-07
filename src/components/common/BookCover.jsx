import React, { useState } from 'react';

export default function BookCover({ book, width = 96, height = 138 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [c1, c2] = book?.gradient || ['#7C3AED', '#4C1D95'];
  const title = book?.title || 'Untitled Book';
  const author = book?.author || 'BookVerse Reader';

  if (book?.coverUrl && !imgFailed) {
    return (
      <div className="book-cover-frame" style={{ width, height }}>
        <img
          src={book.coverUrl}
          alt={`Cover of ${title}`}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className="book-cover-frame"
      style={{
        width,
        height,
        background: `linear-gradient(150deg, ${c1} 0%, ${c2} 100%)`,
        color: '#ffffff',
        padding: width < 90 ? '8px' : '12px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
      }}
      aria-label={`Illustrated cover for ${title}`}
    >
      {/* Subtle spine highlight */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: 7,
          background: 'rgba(255,255,255,0.16)',
        }}
      />
      <div
        style={{
          fontSize: width < 90 ? '0.56rem' : '0.62rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          opacity: 0.82,
          paddingLeft: 4,
        }}
      >
        {book?.genre || 'Book'}
      </div>

      <div style={{ paddingLeft: 4 }}>
        <div
          style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            fontSize: width < 90 ? '0.7rem' : width > 130 ? '0.96rem' : '0.8rem',
            lineHeight: 1.2,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: width < 90 ? '0.58rem' : '0.68rem',
            opacity: 0.84,
            marginTop: 4,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {author}
        </div>
      </div>
    </div>
  );
}
