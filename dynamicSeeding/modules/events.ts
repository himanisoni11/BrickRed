/**
 * Events module for dynamic seeding
 */
import { AnimalEventType, AnimalEvent, BatchEvent } from '@prisma/client';
import { prisma, getDateDaysAgo, distributeTimestampsThroughoutDay } from '../utils/helpers';
import { TIME_RANGE, HERD_MANAGEMENT } from '../config';

/**
 * Seed randomized animal events for a team
 */
export async function seedAnimalEvents(teamId: string, animals: any[]): Promise<AnimalEvent[]> {
  console.log(`Seeding randomized animal events for team ${teamId}...`);
  
  // Check if animal events are enabled
  if (!HERD_MANAGEMENT.animalEvents.enabled) {
    console.log('Animal event generation is disabled in configuration');
    return [];
  }
  
  const events: AnimalEvent[] = [];
  const eventTypes = Object.values(AnimalEventType);

  for (let day = 0; day < TIME_RANGE.daysOfData; day++) {
    const date = getDateDaysAgo(TIME_RANGE.daysOfData - 1 - day);
    
    // Use config for events per day
    const entriesForDay = Math.floor(Math.random() * 
      (HERD_MANAGEMENT.animalEvents.eventsPerDay.max - HERD_MANAGEMENT.animalEvents.eventsPerDay.min + 1)) + 
      HERD_MANAGEMENT.animalEvents.eventsPerDay.min;
    
    const timestamps = distributeTimestampsThroughoutDay(date, entriesForDay);

    for (let i = 0; i < entriesForDay; i++) {
      const animal = animals[Math.floor(Math.random() * animals.length)];
      const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
      const cost = Math.random() < 0.3 ? Math.round(Math.random() * 100) : undefined;
      const revenue = Math.random() < 0.1 ? Math.round(Math.random() * 200) : undefined;

      const event = await prisma.animalEvent.create({
        data: {
          eventDate: timestamps[i],
          eventType,
          notes: `Random event: ${eventType}`,
          cost,
          revenue,
          animalId: animal.id,
          teamId,
        },
      });
      events.push(event);
    }
  }
  console.log(`Seeded ${events.length} animal events`);
  return events;
}

/**
 * Seed randomized batch events for a team
 */
export async function seedBatchEvents(teamId: string, pastures: any[]): Promise<BatchEvent[]> {
  console.log(`Seeding randomized batch events for team ${teamId}...`);
  
  // Use the same config as animal events
  if (!HERD_MANAGEMENT.animalEvents.enabled) {
    console.log('Batch event generation is disabled in configuration (follows animalEvents.enabled)');
    return [];
  }
  
  const batchEvents: BatchEvent[] = [];
  const eventTypes = Object.values(AnimalEventType);

  // Create fewer batch events - one per week
  for (let day = 0; day < TIME_RANGE.daysOfData / 7; day++) {
    const date = getDateDaysAgo(TIME_RANGE.daysOfData - 1 - day * 7);
    const pasture = pastures[Math.floor(Math.random() * pastures.length)];
    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];

    const batchEvent = await prisma.batchEvent.create({
      data: {
        eventDate: date,
        eventType,
        description: `Batch event: ${eventType}`,
        notes: `Random batch event in ${pasture.name}`,
        pastureId: pasture.id,
        teamId,
      },
    });
    batchEvents.push(batchEvent);
  }
  console.log(`Seeded ${batchEvents.length} batch events`);
  return batchEvents;
}
