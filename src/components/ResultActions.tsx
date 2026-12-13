import React, { useState } from 'react';
import { CopyIcon, CheckIcon, StarIcon } from './Icons';

interface ResultActionsProps {
  copyText: string;
  onSaveFavorite?: () => void;
  isFavorite?: boolean;
}

export const ResultActions: React.FC<ResultActionsProps> = ({
  copyText,
  onSaveFavorite,
  isFavorite = false,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for non-HTTPS or restricted contexts
      const textarea = document.createElement('textarea');
      textarea.value = copyText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="card-actions">
      {onSaveFavorite && (
        <button
          type="button"
          className="btn btn-sm"
          onClick={onSaveFavorite}
          title={isFavorite ? 'Saved to favorites' : 'Save to favorites'}
          aria-label="Save to favorites"
        >
          <StarIcon size={14} filled={isFavorite} />
          <span>{isFavorite ? 'Saved' : 'Save'}</span>
        </button>
      )}
      <button
        type="button"
        className="btn btn-sm btn-primary"
        onClick={handleCopy}
        aria-label="Copy result"
      >
        {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
};
