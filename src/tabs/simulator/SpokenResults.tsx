import { useEffect, useRef, useState } from 'react';

/** Tells screen readers about new results once the sliders have been still for a
 *  moment, so dragging doesn't produce a stream of announcements. */
export function SpokenResults({ text }: { text: string }) {
  const [spoken, setSpoken] = useState('');
  const initial = useRef(text);
  useEffect(() => {
    // Nothing to announce until the visitor changes something.
    if (text === initial.current) return;
    initial.current = '';
    const timer = setTimeout(() => setSpoken(text), 700);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <div role="status" className="visually-hidden" data-testid="spoken-results">
      {spoken}
    </div>
  );
}
