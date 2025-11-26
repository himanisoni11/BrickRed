import React, { useEffect } from 'react';
import { ExtendedAnimal } from '@saas-monorepo/core';
import { TimelineEvent } from '@saas-monorepo/core';

interface AnimalTimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  animal: ExtendedAnimal | null;
  timeline: TimelineEvent[];
  isLoading: boolean;
}

const AnimalTimelineModal: React.FC<AnimalTimelineModalProps> = ({
  isOpen,
  onClose,
  animal,
  timeline,
  isLoading,
}) => {
  const modalId = 'animal-timeline-modal';

  useEffect(() => {
    const modalCheckbox = document.getElementById(
      modalId
    ) as HTMLInputElement | null;
    if (modalCheckbox) {
      modalCheckbox.checked = isOpen;
    }
  }, [isOpen, modalId]);

  const getEventBadgeClass = (eventType: string) => {
    switch (eventType) {
      case 'HealthRecord':
        return 'badge-info';
      case 'MedicationAdministered':
        return 'badge-info';
      case 'WeightRecord':
        return 'badge-success';
      case 'BreedingRecord':
        return 'badge-secondary';
      case 'Created':
        return 'badge-warning';
      case 'Updated':
        return 'badge-warning';
      case 'StatusChange':
        return 'badge-error';
      case 'ClassificationChange':
        return 'badge-accent';
      case 'PastureChange':
        return 'badge-accent';
      case 'HerdChange':
        return 'badge-primary';
      case 'Offspring':
        return 'badge-success';
      case 'ParentageUpdate':
        return 'badge-neutral';
      case 'HerdAssignment':
        return 'badge-accent';
      default:
        return 'badge-ghost';
    }
  };

  const groupedTimeline = timeline.reduce(
    (groups: Record<string, TimelineEvent[]>, event) => {
      const date = new Date(event.date).toLocaleDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(event);
      return groups;
    },
    {}
  );

  const sortedDates = Object.keys(groupedTimeline).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  Object.keys(groupedTimeline).forEach((date) => {
    groupedTimeline[date].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  });

  // Download PDF handler
  const handleDownloadPdf = async () => {
    if (!animal) return;
    // Use various ways to find the team ID
    const teamId =
      (animal as any).team?.id ||
      (animal as any).teamId ||
      (animal as any).team_slug ||
      null;
    if (!teamId) {
      alert('Team ID not available for this animal.');
      return;
    }
    try {
      // Use the original animals endpoint with downloadPdf parameter
      const res = await fetch(
        `/api/teams/${teamId}/manage/animals?downloadPdf=${animal.id}`
      );
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to download PDF: ${errorText}`);
      }
      const blob = await res.blob();
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `Animal_${animal.tagNumber}_Timeline.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err: any) {
      alert('Failed to download PDF: ' + (err?.message || 'Unknown error'));
    }
  };

  return (
    <>
      <input type="checkbox" id={modalId} className="modal-toggle" />
      <div className="modal overflow-visible">
        <div className="modal-box w-11/12 max-w-4xl overflow-visible">
          <h3 className="font-bold text-lg mb-4">
            {animal
              ? `${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} Timeline`
              : 'Animal Timeline'}
          </h3>
          {/* Only the timeline list scrolls, not the modal itself */}
          <div className="space-y-8 max-h-[70vh] overflow-y-auto">
            {isLoading ? (
              <div className="flex justify-center items-center p-8">
                <div className="animate-pulse">Loading timeline...</div>
              </div>
            ) : timeline.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                No timeline events found for this animal
              </div>
            ) : (
              <>
                {sortedDates.map((date) => (
                  <div key={date} className="mb-6">
                    <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 py-2 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold">{date}</h3>
                    </div>
                    <div className="relative pl-8 border-l-2 border-gray-200 dark:border-gray-700 space-y-8 py-2 mt-2">
                      {groupedTimeline[date].map((event) => (
                        <div key={event.id} className="relative">
                          <div className="absolute -left-10 mt-1.5 h-4 w-4 rounded-full border border-white ring-2 ring-primary bg-primary/20"></div>
                          <div className="mb-2 flex flex-col sm:flex-row sm:justify-between">
                            <h3 className="text-lg font-semibold">
                              {event.title}
                            </h3>
                            <time className="text-sm text-gray-500 dark:text-gray-400">
                              {new Date(event.date).toLocaleTimeString()}
                            </time>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300">
                            {event.description}
                          </p>
                          <span
                            className={`badge mt-2 ${getEventBadgeClass(event.eventType)}`}
                          >
                            {event.eventType}
                          </span>
                          {event.eventType === 'MedicationAdministered' &&
                            event.metadata?.withdrawalDate && (
                              <div className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                                Withdrawal until:{' '}
                                {new Date(
                                  event.metadata.withdrawalDate
                                ).toLocaleDateString()}
                              </div>
                            )}
                          {event.eventType === 'BreedingRecord' &&
                            event.metadata?.calvingNotes && (
                              <div className="mt-2 text-sm">
                                Notes: {event.metadata.calvingNotes}
                              </div>
                            )}
                          {event.eventType === 'ClassificationChange' &&
                            event.metadata?.newClassification && (
                              <div className="mt-2 text-sm text-blue-600 dark:text-blue-400 font-medium">
                                New Classification:{' '}
                                {event.metadata.newClassification
                                  .replace('_', ' ')
                                  .toLowerCase()
                                  .replace(/\b\w/g, (l) => l.toUpperCase())}
                                {event.metadata.oldClassification && (
                                  <span className="text-gray-500 ml-2">
                                    (was:{' '}
                                    {event.metadata.oldClassification
                                      .replace('_', ' ')
                                      .toLowerCase()
                                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                                    )
                                  </span>
                                )}
                              </div>
                            )}
                          {event.eventType === 'HerdAssignment' &&
                            event.metadata?.herdName && (
                              <div className="mt-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                                Herd: {event.metadata.herdName}
                              </div>
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="modal-action">
            <button
              className="btn btn-secondary mr-2"
              onClick={handleDownloadPdf}
              disabled={!animal}
              type="button"
            >
              Download PDF
            </button>
            <button className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AnimalTimelineModal;
