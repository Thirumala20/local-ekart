import React from 'react';

const DietBadge = ({ type = 'veg', compact = false }) => {
  const isNonVeg = type === 'nonveg';
  const color = isNonVeg ? '#d32f2f' : '#2e7d32';
  const label = isNonVeg ? 'Non Veg' : 'Veg';

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      color,
      fontSize: compact ? '11px' : '12px',
      fontWeight: '700'
    }}>
      <span style={{
        width: compact ? '13px' : '15px',
        height: compact ? '13px' : '15px',
        border: `2px solid ${color}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'white'
      }}>
        <span style={{
          width: compact ? '6px' : '7px',
          height: compact ? '6px' : '7px',
          borderRadius: '50%',
          background: color
        }} />
      </span>
      {label}
    </span>
  );
};

export default DietBadge;
