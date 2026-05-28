import React from 'react';
import { 
  ShieldCheckIcon, 
  FingerPrintIcon, 
  ClockIcon, 
  KeyIcon,
  ShieldExclamationIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const badgeStyles = {
  verified: { bg: 'rgba(34, 197, 94, 0.1)', text: '#4ade80', border: 'rgba(34, 197, 94, 0.2)', icon: ShieldCheckIcon },
  warning: { bg: 'rgba(245, 158, 11, 0.1)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.2)', icon: ExclamationTriangleIcon },
  error: { bg: 'rgba(220, 38, 38, 0.1)', text: '#f87171', border: 'rgba(220, 38, 38, 0.2)', icon: ShieldExclamationIcon },
  info: { bg: 'rgba(6, 182, 212, 0.1)', text: '#67e8f9', border: 'rgba(6, 182, 212, 0.2)', icon: FingerPrintIcon },
};

export const SecurityBadge = ({ type = 'info', label, icon: CustomIcon, showLabel = true }) => {
  const style = badgeStyles[type] || badgeStyles.info;
  const Icon = CustomIcon || style.icon;

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      padding: '0.2rem 0.5rem',
      borderRadius: '6px',
      fontSize: '0.7rem',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.025em',
      backgroundColor: style.bg,
      color: style.text,
      border: `1px solid ${style.border}`,
      whiteSpace: 'nowrap'
    }} title={label}>
      <Icon style={{ width: '14px' }} />
      {showLabel && <span>{label}</span>}
    </div>
  );
};

export const SecurityIndicatorGroup = ({ 
  signatureVerified, 
  timestampValid, 
  nonceUnique,
  isExpired
}) => {
  return (
    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
      <SecurityBadge 
        type={signatureVerified ? 'verified' : 'error'} 
        label={signatureVerified ? 'Signed' : 'Untrusted'} 
        icon={FingerPrintIcon}
      />
      <SecurityBadge 
        type={timestampValid ? 'verified' : 'warning'} 
        label={timestampValid ? 'Fresh' : 'Replay?'} 
        icon={ClockIcon}
      />
      <SecurityBadge 
        type={nonceUnique ? 'verified' : 'warning'} 
        label={nonceUnique ? 'Unique' : 'Duplicate'} 
        icon={ShieldCheckIcon}
      />
      {isExpired && (
        <SecurityBadge type="error" label="Expired" />
      )}
    </div>
  );
};
