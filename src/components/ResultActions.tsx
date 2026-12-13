import React, { useState } from 'react';
import { CopyIcon, CheckIcon, StarIcon, ShareIcon } from './Icons';

export type CopyFormat = 'text' | 'markdown' | 'json';

interface ResultActionsProps {
  copyText: string;
  structuredData?: object;
  onSaveFavorite?: () => void;
  onShareLink?: () => string;
  isFavorite?: boolean;
}

function copyToClipboard(value: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(value);
  }
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  return Promise.resolve();
}

export const ResultActions: React.FC<ResultActionsProps> = ({
  copyText,
  structuredData,
  onSaveFavorite,
  onShareLink,
  isFavorite = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [format, setFormat] = useState<CopyFormat>('text');

  const getFormattedCopy = (): string => {
    if (format === 'markdown') {
      return `**Result:** ${copyText}`;
    }
    if (format === 'json' && structuredData) {
      return JSON.stringify(structuredData, null, 2);
    }
    return copyText;
  };

  const handleCopy = async () => {
    await copyToClipboard(getFormattedCopy());
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleShare = async () => {
    if (!onShareLink) return;
    const url = onShareLink();
    await copyToClipboard(url);
    setShared(true);
    setTimeout(() => setShared(false), 1600);
  };

  return (
    <div className="card-actions">
      {structuredData && (
        <button
          type="button"
          className="btn btn-sm btn-ghost mono"
          onClick={() =>
            setFormat((f) => (f === 'text' ? 'markdown' : f === 'markdown' ? 'json' : 'text'))
          }
          title="Cycle copy format (Text / Markdown / JSON)"
          aria-label={`Copy format: ${format}`}
        >
          {format === 'text' ? 'TXT' : format === 'markdown' ? 'MD' : 'JSON'}
        </button>
      )}
      {onShareLink && (
        <button
          type="button"
          className="btn btn-sm"
          onClick={handleShare}
          title="Copy shareable link"
          aria-label="Copy shareable link"
        >
          {shared ? <CheckIcon size={15} /> : <ShareIcon size={15} />}
          <span>{shared ? 'Linked' : 'Share'}</span>
        </button>
      )}
      {onSaveFavorite && (
        <button
          type="button"
          className="btn btn-sm"
          onClick={onSaveFavorite}
          title={isFavorite ? 'Saved to favorites' : 'Save to favorites'}
          aria-label="Save to favorites"
        >
          <StarIcon size={15} filled={isFavorite} />
          <span>{isFavorite ? 'Saved' : 'Save'}</span>
        </button>
      )}
      <button
        type="button"
        className="btn btn-sm btn-primary"
        onClick={handleCopy}
        aria-label="Copy result"
      >
        {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
};
