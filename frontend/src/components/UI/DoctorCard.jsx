import React from 'react';
import { CalendarCheck, Euro, Star } from 'lucide-react';

export default function DoctorCard({
  photo,
  name,
  specialty,
  price,
  availability,
  rating = '4.9',
  selected = false,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`care-card w-full overflow-hidden text-left transition hover:-translate-y-0.5 hover:border-primary ${selected ? 'border-primary ring-4 ring-primary/10' : ''}`}
    >
      <div className="flex gap-4 p-4">
        <img
          src={photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=E8F1FF&color=0D6EFD`}
          alt={name}
          className="h-16 w-16 rounded-md object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-text-primary">{name}</h3>
              <p className="text-sm text-text-secondary">{specialty}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-1 text-xs font-semibold text-warning">
              <Star className="h-3.5 w-3.5 fill-current" />
              {rating}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            {price && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary">
                <Euro className="h-3.5 w-3.5" />
                {price}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-success">
              <CalendarCheck className="h-3.5 w-3.5" />
              {availability}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
