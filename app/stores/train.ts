import { defineStore } from 'pinia';

export interface Train {
  number: string;
  origin: string;
  destination: string;
  route: string;
  openingTime: string;
  zone: 'EAST' | 'WEST';
  name: string;
}

export interface TrainRoute {
  city: string;
  arrivalTime: string | null;
  departureTime: string | null;
  halt: string | null;
  duration: string | null;
}

export interface TrainSchedule {
  trainName: string;
  days: string[];
  totalDuration: string;
  routes: TrainRoute[];
}

const CACHE_KEY = 'trains_cache';
const SCHEDULE_CACHE_KEY = 'schedule_cache';
const CACHE_DURATION = 24 * 60 * 60 * 1000;

interface CacheData {
  timestamp: number;
  trains: Train[];
}

export const useTrainStore = defineStore('train', () => {
  const trains = ref<Train[]>([]);
  const selectedTrain = ref<Train | null>(null);
  const schedule = ref<TrainSchedule | null>(null);
  const loading = ref(false);
  const scheduleLoading = ref(false);
  const error = ref<string | null>(null);

  function loadCache(): CacheData | null {
    if (import.meta.client) {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) return JSON.parse(raw);
      } catch {
        /* ignore */
      }
    }
    return null;
  }

  function saveCache(data: CacheData) {
    if (import.meta.client) {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {
        /* ignore */
      }
    }
  }

  function isCacheValid(cache: CacheData): boolean {
    if (!cache.trains.length || !cache.trains[0].name) return false;
    return Date.now() - cache.timestamp < CACHE_DURATION;
  }

  function loadScheduleCache(trainNumber: string): TrainSchedule | null {
    if (import.meta.client) {
      try {
        const raw = localStorage.getItem(`${SCHEDULE_CACHE_KEY}:${trainNumber}`);
        if (raw) {
          const cached = JSON.parse(raw);
          if (Date.now() - cached.timestamp < CACHE_DURATION) {
            return cached.data;
          }
        }
      } catch {
        /* ignore */
      }
    }
    return null;
  }

  function saveScheduleCache(trainNumber: string, data: TrainSchedule) {
    if (import.meta.client) {
      try {
        localStorage.setItem(
          `${SCHEDULE_CACHE_KEY}:${trainNumber}`,
          JSON.stringify({ timestamp: Date.now(), data })
        );
      } catch {
        /* ignore */
      }
    }
  }

  async function fetchTrains(force = false) {
    if (!force) {
      const cached = loadCache();
      if (cached && isCacheValid(cached)) {
        trains.value = cached.trains;
        return;
      }
    }

    if (trains.value.length && !force) return;

    loading.value = true;
    error.value = null;
    try {
      const data = await $fetch<Train[]>('/api/trains-info');
      trains.value = data;
      saveCache({ timestamp: Date.now(), trains: data });
    } catch (e) {
      error.value = 'Failed to load train information';
      console.error(e);
    } finally {
      loading.value = false;
    }
  }

  async function fetchSchedule(trainNumber: string) {
    const cached = loadScheduleCache(trainNumber);
    if (cached) {
      schedule.value = cached;
      return;
    }

    scheduleLoading.value = true;
    schedule.value = null;
    try {
      const data = await $fetch<TrainSchedule>('/api/train-routes', {
        method: 'POST',
        body: { model: trainNumber },
      });
      schedule.value = data;
      saveScheduleCache(trainNumber, data);
    } catch (e) {
      console.error(e);
    } finally {
      scheduleLoading.value = false;
    }
  }

  function selectTrain(train: Train) {
    selectedTrain.value = train;
  }

  async function refreshTrains() {
    await fetchTrains(true);
  }

  return {
    trains,
    selectedTrain,
    schedule,
    loading,
    scheduleLoading,
    error,
    fetchTrains,
    fetchSchedule,
    selectTrain,
    refreshTrains,
  };
});
