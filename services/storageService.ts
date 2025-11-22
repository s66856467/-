
import { UserProfile, UserRecord } from '../types';

const STORAGE_KEY = 'destiny_compass_records';

export const saveRecord = (profile: UserProfile): void => {
  const records = getRecords();
  const newRecord: UserRecord = {
    ...profile,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  records.push(newRecord);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

export const getRecords = (): UserRecord[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Error reading from local storage", e);
    return [];
  }
};

export const clearRecords = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
