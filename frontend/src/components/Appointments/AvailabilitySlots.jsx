import React from 'react';

export default function AvailabilitySlots({ slots = [], selectedSlot, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      {slots.map((slot) => (
        <button
          key={slot}
          type="button"
          onClick={() => onSelect?.(slot)}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
            selectedSlot === slot
              ? 'border-primary bg-primary text-white'
              : 'border-border bg-white text-text-secondary hover:border-primary hover:text-primary'
          }`}
        >
          {slot}
        </button>
      ))}
    </div>
  );
}
