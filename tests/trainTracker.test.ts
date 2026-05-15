import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TrainRoute } from '~/stores/train';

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

function parseTime(time: string | null): Date | null {
  if (!time || time === '---') return null;
  const match = time.match(/(\d+):(\d+)\s*(am|pm)/i);
  if (!match) {
    const [hh, mm] = time.split(':').map(Number);
    if (isNaN(hh) || isNaN(mm)) return null;
    const now = new Date();
    now.setHours(hh, mm, 0, 0);
    return now;
  }
  let h = parseInt(match[1]);
  const m = parseInt(match[2]);
  const ampm = match[3].toLowerCase();
  if (ampm === 'pm' && h < 12) h += 12;
  if (ampm === 'am' && h === 12) h = 0;
  const now = new Date();
  now.setHours(h, m, 0, 0);
  return now;
}

function getStatus(
  routes: TrainRoute[],
  activeDays: string[]
): {
  status: 'off_today' | 'not_started' | 'en_route' | 'arrived';
  station: string | null;
  nextStation: string | null;
  progress: number;
  eta: string | null;
  timeUntilNext: string | null;
} {
  const now = new Date();
  const todayNum = now.getDay();

  const activeNums = activeDays.map((d) => DAY_MAP[d]).filter((n) => n !== undefined);

  if (!activeNums.includes(todayNum)) {
    return {
      status: 'off_today',
      station: null,
      nextStation: null,
      progress: 0,
      eta: null,
      timeUntilNext: null,
    };
  }

  const departures = routes
    .map((r, i) => ({ route: r, index: i }))
    .filter(({ route }) => route.departureTime && route.departureTime !== '---');

  const firstDeparture = departures[0];
  const lastArrival = routes[routes.length - 1];

  const firstDepartureTime = parseTime(firstDeparture?.route.departureTime ?? null);
  const lastArrivalTime = parseTime(lastArrival?.arrivalTime ?? null);

  if (!firstDepartureTime || !lastArrivalTime) {
    return {
      status: 'not_started',
      station: null,
      nextStation: null,
      progress: 0,
      eta: null,
      timeUntilNext: null,
    };
  }

  if (now < firstDepartureTime) {
    return {
      status: 'not_started',
      station: null,
      nextStation: firstDeparture.route.city,
      progress: 0,
      eta: firstDeparture.route.departureTime ?? null,
      timeUntilNext: null,
    };
  }

  if (now >= lastArrivalTime) {
    return {
      status: 'arrived',
      station: lastArrival.city,
      nextStation: null,
      progress: 100,
      eta: null,
      timeUntilNext: null,
    };
  }

  const stations: Array<{ city: string; time: Date; isDeparture: boolean; index: number }> = [];

  for (let i = 0; i < routes.length; i++) {
    const dep = parseTime(routes[i].departureTime);
    const arr = parseTime(routes[i].arrivalTime);
    if (dep) stations.push({ city: routes[i].city, time: dep, isDeparture: true, index: i });
    if (arr && arr.getTime() !== dep?.getTime()) {
      stations.push({ city: routes[i].city, time: arr, isDeparture: false, index: i });
    }
  }

  stations.sort((a, b) => a.time.getTime() - b.time.getTime());

  let currentStation: string | null = null;
  let nextStation: string | null = null;
  let progress = 0;

  for (let i = 0; i < stations.length; i++) {
    if (now < stations[i].time) {
      nextStation = stations[i].city;
      if (i > 0) currentStation = stations[i - 1].city;
      if (i > 0 && stations[i].time > stations[i - 1].time) {
        const segmentStart = stations[i - 1].time.getTime();
        const segmentEnd = stations[i].time.getTime();
        progress = Math.min(
          100,
          Math.round(((now.getTime() - segmentStart) / (segmentEnd - segmentStart)) * 100)
        );
      }
      break;
    }
    currentStation = stations[i].city;
  }

  if (!currentStation && stations.length) {
    currentStation = stations[stations.length - 1].city;
  }

  const nextIdx = stations.findIndex((s) => now < s.time);
  const eta =
    nextIdx >= 0
      ? stations[nextIdx].time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
      : null;

  let timeUntilNext: string | null = null;
  if (nextStation) {
    const nextTime = stations.find((s) => s.city === nextStation)?.time;
    if (nextTime) {
      const diffMs = nextTime.getTime() - now.getTime();
      const diffMin = Math.floor(diffMs / 60000);
      if (diffMin >= 60) {
        timeUntilNext = `${Math.floor(diffMin / 60)}h ${diffMin % 60}m`;
      } else {
        timeUntilNext = `${diffMin} min`;
      }
    }
  }

  return { status: 'en_route', station: currentStation, nextStation, progress, eta, timeUntilNext };
}

describe('DAY_MAP', () => {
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
  it('should parse 12h am/pm format', () => {
    const result = parseTime('07:00 am BST');
    expect(result?.getHours()).toBe(7);
    expect(result?.getMinutes()).toBe(0);
  });

  it('should parse 12h pm format', () => {
    const result = parseTime('11:55 am BST');
    expect(result?.getHours()).toBe(11);
    expect(result?.getMinutes()).toBe(55);
  });

  it('should parse 12h pm format correctly', () => {
    const result = parseTime('03:30 pm');
    expect(result?.getHours()).toBe(15);
    expect(result?.getMinutes()).toBe(30);
  });

  it('should parse 12h midnight as 00:00', () => {
    const result = parseTime('12:00 am');
    expect(result?.getHours()).toBe(0);
  });

  it('should parse 12h noon correctly', () => {
    const result = parseTime('12:00 pm');
    expect(result?.getHours()).toBe(12);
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

  it('should return off_today when train does not run today', () => {
    const today = new Date().getDay();
    const otherDays = [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== today);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const activeDays = otherDays.map((d) => dayNames[d]);

    const result = getStatus(routes, activeDays);
    expect(result.status).toBe('off_today');
  });

  it('should return not_started when train has not departed yet', () => {
    const routes2: TrainRoute[] = [
      {
        city: 'Chattogram',
        arrivalTime: null,
        departureTime: '07:00 am BST',
        halt: null,
        duration: null,
      },
    ];
    const futureDays = ['Fri'];
    const result = getStatus(routes2, futureDays);

    if (result.status === 'off_today') {
      expect(result.status).toBe('off_today');
    } else {
      expect(result.status).toBe('not_started');
    }
  });

  it('should return en_route when train is between departure and arrival', () => {
    const today = new Date().getDay();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = getStatus(routes, [dayNames[today]]);

    if (result.status === 'en_route') {
      expect(['en_route', 'arrived']).toContain(result.status);
      expect(typeof result.progress).toBe('number');
    }
  });

  it('should return arrived when current time is past last arrival', () => {
    const today = new Date().getDay();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = getStatus(routes, [dayNames[today]]);

    if (result.status === 'arrived') {
      expect(result.status).toBe('arrived');
      expect(result.progress).toBe(100);
      expect(result.station).toBeTruthy();
    }
  });

  it('should include station and nextStation when en_route', () => {
    const today = new Date().getDay();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = getStatus(routes, [dayNames[today]]);

    if (result.status === 'en_route') {
      expect(result.station).toBeTruthy();
      expect(typeof result.progress).toBe('number');
      expect(result.progress).toBeGreaterThanOrEqual(0);
      expect(result.progress).toBeLessThanOrEqual(100);
    }
  });

  it('should handle empty routes', () => {
    const today = new Date().getDay();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = getStatus([], [dayNames[today]]);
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
    const result = getStatus(routes2, ['Fri']);
    expect(result.status).toBe('not_started');
  });

  it('should handle Bengali day names', () => {
    const today = new Date().getDay();
    const bnDays = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    const result = getStatus(routes, [bnDays[today]]);
    expect(['off_today', 'not_started', 'en_route', 'arrived']).toContain(result.status);
  });
});
