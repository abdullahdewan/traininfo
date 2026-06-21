import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TrainRoute } from '~/stores/train';
import { useTrainTracker, parseTime, getBDDateParts } from '~/composables/useTrainTracker';

vi.mock('#app', () => ({ useI18n: vi.fn(() => ({ t: (k: string) => k })) }));

const DAY_MAP: Record<string, number> = {
  Sun: 0,
  Sunday: 0,
  Mon: 1,
  Monday: 1,
  Tue: 2,
  Tuesday: 2,
  Wed: 3,
  Wednesday: 3,
  Thu: 4,
  Thursday: 4,
  Fri: 5,
  Friday: 5,
  Sat: 6,
  Saturday: 6,
  সোমবার: 1,
  মঙ্গলবার: 2,
  বুধবার: 3,
  বৃহস্পতিবার: 4,
  শুক্রবার: 5,
  শনিবার: 6,
  রবিবার: 0,
};

const { getStatus } = useTrainTracker();

describe('DAY_MAP mapping', () => {
  it('should map all day names to correct numbers', () => {
    expect(DAY_MAP['Sun']).toBe(0);
    expect(DAY_MAP['Mon']).toBe(1);
    expect(DAY_MAP['Tue']).toBe(2);
    expect(DAY_MAP['Wed']).toBe(3);
    expect(DAY_MAP['Thu']).toBe(4);
    expect(DAY_MAP['Fri']).toBe(5);
    expect(DAY_MAP['Sat']).toBe(6);
  });

  it('should map Bengali day names', () => {
    expect(DAY_MAP['রবিবার']).toBe(0);
    expect(DAY_MAP['শনিবার']).toBe(6);
  });
});

describe('parseTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Freeze time on Sunday, June 21, 2026 (BST local time is 18:25:21, which is UTC 12:25:21)
    vi.setSystemTime(new Date('2026-06-21T12:25:21.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const formatBST = (date: Date | null) => {
    if (!date) return null;
    return date
      .toLocaleTimeString('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      .toLowerCase()
      .replace(/\s+/g, ' ');
  };

  it('should parse 12h am/pm format', () => {
    const result = parseTime('07:00 am BST');
    expect(formatBST(result)).toBe('07:00 am');
  });

  it('should parse 12h pm format', () => {
    const result = parseTime('11:55 am BST');
    expect(formatBST(result)).toBe('11:55 am');
  });

  it('should parse 12h pm format correctly', () => {
    const result = parseTime('03:30 pm');
    expect(formatBST(result)).toBe('03:30 pm');
  });

  it('should parse 12h midnight as 00:00', () => {
    const result = parseTime('12:00 am');
    expect(formatBST(result)).toBe('12:00 am');
  });

  it('should parse 12h noon correctly', () => {
    const result = parseTime('12:00 pm');
    expect(formatBST(result)).toBe('12:00 pm');
  });

  it('should return null for null input', () => {
    expect(parseTime(null)).toBeNull();
  });

  it('should return null for ---', () => {
    expect(parseTime('---')).toBeNull();
  });
});

describe('getStatus', () => {
  const routes: TrainRoute[] = [
    {
      city: 'Chattogram',
      arrivalTime: null,
      departureTime: '07:00 am BST',
      halt: null,
      duration: null,
    },
    {
      city: 'Cumilla',
      arrivalTime: '08:15 am BST',
      departureTime: '09:00 am BST',
      halt: '10',
      duration: '01:15',
    },
    {
      city: 'Dhaka',
      arrivalTime: '11:55 am BST',
      departureTime: null,
      halt: null,
      duration: '02:55',
    },
  ];

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return off_today when train does not run today', () => {
    // Sunday June 21, 2026 (Day 0)
    vi.setSystemTime(new Date('2026-06-21T12:25:21.000Z'));
    const result = getStatus(routes, ['Mon', 'Tue']);
    expect(result.status).toBe('off_today');
  });

  it('should return not_started when train has not departed yet', () => {
    // Set time to Sunday morning at 06:00 am BST (UTC 00:00:00)
    vi.setSystemTime(new Date('2026-06-21T00:00:00.000Z'));
    const result = getStatus(routes, ['Sun']);
    expect(result.status).toBe('not_started');
    expect(result.nextStation).toBe('Chattogram');
  });

  it('should return en_route when train is between departure and arrival', () => {
    // Set time to Sunday at 08:00 am BST (UTC 02:00:00)
    vi.setSystemTime(new Date('2026-06-21T02:00:00.000Z'));
    const result = getStatus(routes, ['Sun']);
    expect(result.status).toBe('en_route');
    expect(result.station).toBe('Chattogram');
    expect(result.nextStation).toBe('Cumilla');
  });

  it('should return arrived when current time is past last arrival', () => {
    // Set time to Sunday at 01:00 pm BST (UTC 07:00:00)
    vi.setSystemTime(new Date('2026-06-21T07:00:00.000Z'));
    const result = getStatus(routes, ['Sun']);
    expect(result.status).toBe('arrived');
    expect(result.progress).toBe(100);
    expect(result.station).toBe('Dhaka');
  });

  it('should handle empty routes', () => {
    vi.setSystemTime(new Date('2026-06-21T12:25:21.000Z'));
    const result = getStatus([], ['Sun']);
    expect(result.status).toBe('not_started');
  });

  it('should handle routes without departure time', () => {
    const routes2: TrainRoute[] = [
      {
        city: 'Dhaka',
        arrivalTime: '11:55 am BST',
        departureTime: null,
        halt: null,
        duration: null,
      },
    ];
    // Sunday June 21, 2026 (runs on Sun)
    vi.setSystemTime(new Date('2026-06-21T12:25:21.000Z'));
    const result = getStatus(routes2, ['Sun']);
    expect(result.status).toBe('not_started');
  });

  it('should handle Bengali day names', () => {
    // Sunday June 21, 2026 (runs on Sunday/রবিবার)
    vi.setSystemTime(new Date('2026-06-21T12:25:21.000Z'));
    const result = getStatus(routes, ['রবিবার']);
    expect(result.status).toBe('arrived'); // Because 18:25 > last arrival (11:55 am)
  });

  it('should handle halting and resolve next distinct station', () => {
    // Train arrives Cumilla 08:15 am, departs 09:00 am.
    // Set time to 08:30 am BST (UTC 02:30:00)
    vi.setSystemTime(new Date('2026-06-21T02:30:00.000Z'));
    const result = getStatus(routes, ['Sun']);
    expect(result.status).toBe('en_route');
    expect(result.station).toBe('Cumilla');
    expect(result.nextStation).toBe('Dhaka'); // Next distinct station, not Cumilla!
  });
});
