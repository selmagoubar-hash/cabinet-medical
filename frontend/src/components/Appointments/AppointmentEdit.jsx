import React, { useState } from 'react';
import { Save, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DoctorCard from '../UI/DoctorCard';
import Button from '../UI/Button';
import FormDatePicker from '../UI/FormDatePicker';
import ConfirmDialog from '../UI/ConfirmDialog';
import PatientSearch from '../Patients/PatientSearch';
import AvailabilitySlots from './AvailabilitySlots';
import { logAction } from '../../utils/audit';
import { maskMedicalData } from '../../utils/security';

const doctors = [
  { id: 1, name: 'Dr. Sarah Alaoui', specialty: 'Médecine générale', price: '250 MAD', availability: 'Disponible aujourd’hui' },
  { id: 2, name: 'Dr. Amine Tazi', specialty: 'Cardiologie', price: '450 MAD', availability: '3 créneaux libres' },
  { id: 3, name: 'Dr. Lina Bennani', specialty: 'Dermatologie', price: '350 MAD', availability: 'Disponible demain' },
];

const slots = ['09:00', '09:30', '10:15', '11:00', '14:30', '15:00', '16:15'];

export default function AppointmentEdit() {
  const [selectedDoctor, setSelectedDoctor] = useState(doctors[0]);
  const [selectedSlot, setSelectedSlot] = useState('14:30');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [comment, setComment] = useState('Contrôle diabète et renouvellement ordonnance');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSave = (event) => {
    event.preventDefault();
    logAction('APPOINTMENT_UPDATE', {
      doctorId: selectedDoctor.id,
      patientId: selectedPatient?.id,
      comment: maskMedicalData(comment),
    });
    toast.success('Rendez-vous enregistré');
  };

  const handleDelete = () => {
    logAction('APPOINTMENT_DELETE', { doctorId: selectedDoctor.id, patientId: selectedPatient?.id });
    setConfirmOpen(false);
    toast.success('Rendez-vous supprimé');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="doc-page-title">Modifier le rendez-vous</h1>
        <p className="mt-2 text-sm text-text-secondary">Les actions sensibles sont journalisées et les données médicales restent masquées dans les logs.</p>
      </div>

      <form onSubmit={handleSave} className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="space-y-6">
          <div className="care-card p-5">
            <h2 className="mb-4 text-lg font-semibold text-text-primary">Liste des docteurs</h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {doctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  {...doctor}
                  selected={selectedDoctor.id === doctor.id}
                  onClick={() => setSelectedDoctor(doctor)}
                />
              ))}
            </div>
          </div>

          <div className="care-card grid gap-5 p-5 md:grid-cols-2">
            <FormDatePicker label="Date début" defaultValue="2026-05-15T14:30" />
            <FormDatePicker label="Date fin" defaultValue="2026-05-15T15:00" />
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-text-primary">Commentaire</span>
              <textarea
                className="care-input min-h-28"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </label>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="care-card p-5">
            <PatientSearch onSelect={setSelectedPatient} />
            {selectedPatient && (
              <p className="mt-3 rounded-md bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
                Patient sélectionné: {selectedPatient.name}
              </p>
            )}
          </div>

          <div className="care-card p-5">
            <h2 className="mb-2 text-lg font-semibold text-text-primary">Disponibilités du jour</h2>
            <p className="mb-4 text-sm text-text-secondary">{selectedDoctor.name}</p>
            <AvailabilitySlots slots={slots} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
          </div>

          <div className="care-card flex flex-wrap justify-end gap-3 p-5">
            <Button variant="danger" onClick={() => setConfirmOpen(true)}><Trash2 className="h-4 w-4" />Supprimer</Button>
            <Button variant="secondary"><X className="h-4 w-4" />Annuler</Button>
            <Button type="submit"><Save className="h-4 w-4" />Enregistrer</Button>
          </div>
        </aside>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title="Supprimer le rendez-vous"
        message="Cette action sera ajoutée au journal d’audit."
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
