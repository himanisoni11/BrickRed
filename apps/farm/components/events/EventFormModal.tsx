import React, { useState, useEffect } from 'react';
import { ModalRightScreen } from '@saas-monorepo/ui';
import { ButtonFromTheme } from '@saas-monorepo/ui';
import { AnimalEventType } from '@saas-monorepo/database';
import dynamic from 'next/dynamic';

// Dynamically import with no SSR to prevent crashes
const VoiceTextArea = dynamic(() => import('../shared/VoiceTextArea'), {
  ssr: false,
});

interface EventFormValues {
  eventDate: string;
  eventType: AnimalEventType;
  animalId: string;
  notes: string;
  cost?: number;
  pastureId?: string;
}

interface EventFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialValues: EventFormValues;
  onSubmit: (values: EventFormValues) => Promise<void>;
  animals: { id: string; name: string }[];
  pastures: { id: string; name: string }[];
  eventTypes: { value: string; label: string }[];
  isLoading?: boolean;
}

const EventFormModal: React.FC<EventFormModalProps> = ({
  isOpen,
  onClose,
  initialValues,
  onSubmit,
  animals,
  pastures,
  eventTypes,
  isLoading = false,
}) => {
  const [form, setForm] = useState<EventFormValues>(initialValues);
  const [submitting, setSubmitting] = useState(false);
  // Add client-side detection to prevent SSR issues
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Reset form state when modal opens or initialValues change
  React.useEffect(() => {
    if (isOpen) setForm(initialValues);
  }, [isOpen, initialValues]);

  const labelStyle = 'text-sm font-medium mb-1 block text-headerColor';
  const inputStyle =
    'w-full p-2 h-10 border border-borderColor rounded-md bg-backgroundColor dark:bg-surfaceColor text-textColor dark:text-textColor focus:outline-none focus:ring-2 focus:ring-opacity-50';
  const fieldGroupStyle = 'relative';

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    if (name === 'cost') {
      setForm((prev) => ({
        ...prev,
        cost: value === '' ? undefined : Number(value),
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFormikChange = (name: string, value: any) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await onSubmit(form);
    setSubmitting(false);
  };

  return (
    <ModalRightScreen isOpen={isOpen} onClose={onClose} width="md:w-1/3 w-full">
      <ModalRightScreen.Header>
        <ModalRightScreen.Title>
          {initialValues.animalId ? 'Edit Event' : 'Add New Event'}
        </ModalRightScreen.Title>
        <ModalRightScreen.Subtitle>
          {initialValues.animalId
            ? 'Update event details'
            : 'Add a new event for your animals'}
        </ModalRightScreen.Subtitle>
      </ModalRightScreen.Header>
      <ModalRightScreen.Content>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 pb-20">
          <div className={fieldGroupStyle}>
            <label className={labelStyle}>Date *</label>
            <input
              type="date"
              name="eventDate"
              value={form.eventDate}
              onChange={handleChange}
              className={inputStyle}
              required
            />
          </div>
          <div className={fieldGroupStyle}>
            <label className={labelStyle}>Type *</label>
            <select
              name="eventType"
              value={form.eventType}
              onChange={handleChange}
              className={inputStyle}
              required
            >
              {eventTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          <div className={fieldGroupStyle}>
            <label className={labelStyle}>Animal *</label>
            <select
              name="animalId"
              value={form.animalId}
              onChange={handleChange}
              className={inputStyle}
              required
            >
              <option value="">Select Animal</option>
              {animals.map((animal) => (
                <option key={animal.id} value={animal.id}>
                  {animal.name}
                </option>
              ))}
            </select>
          </div>
          <div className={fieldGroupStyle}>
            <label className={labelStyle}>Pasture</label>
            <select
              name="pastureId"
              value={form.pastureId || ''}
              onChange={handleChange}
              className={inputStyle}
            >
              <option value="">None</option>
              {pastures.map((pasture) => (
                <option key={pasture.id} value={pasture.id}>
                  {pasture.name}
                </option>
              ))}
            </select>
          </div>
          <div className={fieldGroupStyle}>
            <label className={labelStyle}>Notes</label>
            {isClient ? (
              <VoiceTextArea
                placeholder="Enter any notes about this event"
                label=""
                rows={3}
                value={form.notes}
                onChange={(value) => handleFormikChange('notes', value)}
              />
            ) : (
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                className={`${inputStyle} h-20`}
                rows={2}
                placeholder="Enter any notes about this event"
              />
            )}
          </div>
          <div className={fieldGroupStyle}>
            <label className={labelStyle}>Cost</label>
            <input
              type="number"
              name="cost"
              value={form.cost ?? ''}
              onChange={handleChange}
              className={inputStyle}
              min={0}
              step={0.01}
            />
          </div>

          <ModalRightScreen.Footer className="mt-6 border-t pt-4 border-borderColor fixed bottom-0 right-0 bg-white dark:bg-surfaceColor w-full md:w-1/3 px-4">
            <ButtonFromTheme
              type="button"
              outline
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </ButtonFromTheme>
            <ButtonFromTheme
              type="submit"
              disabled={submitting || isLoading}
              loading={submitting || isLoading}
              className="flex-1"
            >
              {submitting || isLoading
                ? 'Saving...'
                : initialValues.animalId
                  ? 'Update Event'
                  : 'Add Event'}
            </ButtonFromTheme>
          </ModalRightScreen.Footer>
        </form>
      </ModalRightScreen.Content>
    </ModalRightScreen>
  );
};
export default EventFormModal;
