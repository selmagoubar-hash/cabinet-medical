import React from 'react';
import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({ open, title = 'Confirmer', message, onCancel, onConfirm }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-text-secondary">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        <Button variant="danger" onClick={onConfirm}>Confirmer</Button>
      </div>
    </Modal>
  );
}
