"use client";

export function AnswerCorrection({ suggestion, disabled, onAccept, onDismiss }: {
  suggestion: string;
  disabled: boolean;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  return <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm" role="status">
    <span>Did you mean <strong>{suggestion}</strong>? The clock is still running.</span>
    <button type="button" className="btn btn-primary" disabled={disabled} onClick={onAccept}>Use {suggestion}</button>
    <button type="button" className="btn btn-ghost" onClick={onDismiss}>Keep typing</button>
  </div>;
}
