/**
 * Livestock module for dynamic seeding
 */
import { Animal, Livestock } from '@prisma/client';
import { DATA_VOLUME } from '../config';
import { prisma } from '../utils/helpers';
import { LIVESTOCK_TYPES } from '../utils/randomData';

type SeederConfig = { DATA_VOLUME?: { livestockCount?: number } };

/**
 * Create livestock items if they don't exist
 */
export async function createLivestockItems() {
  console.log('Creating livestock items...');
  
  const livestockItems = [] as Livestock[];
  
  for (const item of LIVESTOCK_TYPES) {
    // Check if livestock item exists
    const existingItem = await prisma.livestock.findFirst({
      where: {
        name: item.name,
      },
    });
    
    if (existingItem) {
      livestockItems.push(existingItem);
      console.log(`Livestock item ${item.name} already exists`);
    } else {
      // Create livestock item
      const newItem = await prisma.livestock.create({
        data: {
          name: item.name,
          icon: item.icon,
          description: item.description,
        },
      });
      
      livestockItems.push(newItem);
      console.log(`Created livestock item: ${newItem.name}`);
    }
  }
  
  return livestockItems;
}

/**
 * Associate livestock items with a team
 */
export async function associateLivestockWithTeam(teamId: string, cfg?: SeederConfig) {
  console.log(`Associating livestock with team ${teamId}...`);
  
  // Get all livestock items
  const livestockItems = await prisma.livestock.findMany();
  
  // Select a subset of items to be active based on configuration
  const itemsToActivate = Math.min(
    (cfg?.DATA_VOLUME?.livestockCount ?? DATA_VOLUME.livestockCount),
    livestockItems.length
  );
  const shuffledItems = [...livestockItems].sort(() => Math.random() - 0.5);
  const activeItems = shuffledItems.slice(0, itemsToActivate);
  
  // Associate selected items with team using upsert to avoid unique constraint violations
  for (const item of activeItems) {
    await prisma.teamLivestockItem.upsert({
      where: {
        teamId_livestockId: {
          teamId,
          livestockId: item.id
        }
      },
      update: {
        active: true
      },
      create: {
        teamId,
        livestockId: item.id,
        active: true
      }
    });
    
    console.log(`Associated livestock ${item.name} with team`);
  }
  
  return activeItems;
}

/**
 * Create animal counts for farm locations
 */
export async function createAnimalCounts(locations: any[], livestockItems: any[]) {
  console.log(`Creating animal counts for ${locations.length} locations...`);
  
  const animals = [] as Animal[];
  
  for (const location of locations) {
    // Each location gets a subset of the livestock types
    const locationAnimalCount = Math.min(Math.floor(Math.random() * 3) + 2, livestockItems.length);
    const shuffledLivestock = [...livestockItems].sort(() => Math.random() - 0.5);
    const locationAnimals = shuffledLivestock.slice(0, locationAnimalCount);
    
    for (const livestock of locationAnimals) {
      // Generate random counts for active and inactive animals
      const activeCount = Math.floor(Math.random() * 150) + 50; // 50-200 active
      const inactiveCount = Math.floor(Math.random() * 20) + 1; // 1-20 inactive
      
      const animal = await prisma.animal.create({
        data: {
          name: livestock.name,
          icon: livestock.icon || '',
          locationId: location.id,
          activeAnimal: activeCount,
          inactiveAnimal: inactiveCount,
        },
      });
      
      animals.push(animal);
      console.log(`Created animal data: ${animal.name} (${activeCount} active) at ${location.name}`);
    }
  }
  
  return animals;
}
