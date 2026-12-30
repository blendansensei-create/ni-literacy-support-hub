import { splitTrickyPart } from '../data/hfwWords';

interface HighlightedWordProps {
  word: string;
  trickyPart?: string;
  highlight?: boolean;
  variant?: 'teacher' | 'smartboard';
  className?: string;
}

export function HighlightedWord({
  word,
  trickyPart,
  highlight = true,
  variant = 'teacher',
  className = '',
}: HighlightedWordProps) {
  const { before, match, after, hasMatch } = splitTrickyPart(word, trickyPart);

  if (!highlight || !hasMatch) {
    return <span className={className}>{word}</span>;
  }

  const highlightClass =
    variant === 'smartboard'
      ? 'text-rose-700 bg-rose-100/90 rounded-xl px-1.5 pb-0.5 underline decoration-rose-400 decoration-4 underline-offset-8'
      : 'text-rose-700 bg-rose-50 rounded px-0.5 font-semibold underline decoration-rose-300 decoration-2 underline-offset-2';

  return (
    <span className={className}>
      {before}
      <mark className={highlightClass}>{match}</mark>
      {after}
    </span>
  );
}
