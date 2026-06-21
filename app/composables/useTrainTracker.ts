import type { TrainRoute } from '~/stores/train';

export interface TrainStatus {
  status: 'off_today' | 'not_started' | 'en_route' | 'arrived';
  station: string | null;
  nextStation: string | null;
  progress: number;
  eta: Date | string | null;
  timeUntilNext: string | null;
}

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

export function getBDDateParts(now: Date = new Date()) {
  const bdTime = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  return {
    year: bdTime.getUTCFullYear(),
    month: bdTime.getUTCMonth(),
    date: bdTime.getUTCDate(),
  };
}

export function parseTime(
  time: string | null,
  bdDate: { year: number; month: number; date: number } = getBDDateParts()
): Date | null {
  if (!time || time === '---') return null;
  const match = time.match(/(\d+):(\d+)\s*(am|pm)/i);
  if (!match) {
    const [hh, mm] = time.split(':').map(Number);
    if (isNaN(hh) || isNaN(mm)) return null;
    return new Date(Date.UTC(bdDate.year, bdDate.month, bdDate.date, hh - 6, mm, 0, 0));
  }
  let h = parseInt(match[1]);
  const m = parseInt(match[2]);
  const ampm = match[3].toLowerCase();
  if (ampm === 'pm' && h < 12) h += 12;
  if (ampm === 'am' && h === 12) h = 0;
  return new Date(Date.UTC(bdDate.year, bdDate.month, bdDate.date, h - 6, m, 0, 0));
}

function timeDiff(a: Date, b: Date): number {
  return b.getTime() - a.getTime();
}

export function localizeNumbers(val: string | number, locale: string): string {
  const str = String(val);
  if (locale !== 'bn') return str;
  const bnNums = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return str.replace(/[0-9]/g, (d) => bnNums[Number(d)]);
}

export function useTrainTracker() {
  const { locale } = useI18n();

  function getStatus(routes: TrainRoute[], activeDays: string[]): TrainStatus {
    if (!activeDays.length) {
      return {
        status: 'not_started',
        station: null,
        nextStation: null,
        progress: 0,
        eta: null,
        timeUntilNext: null,
      };
    }

    const now = new Date();
    const bdDate = getBDDateParts(now);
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

    const firstDepartureTime = parseTime(firstDeparture?.route.departureTime ?? null, bdDate);
    const lastArrivalTime = parseTime(lastArrival?.arrivalTime ?? null, bdDate);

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
      const diffMs = timeDiff(now, firstDepartureTime);
      const diffMin = Math.floor(diffMs / 60000);
      return {
        status: 'not_started',
        station: null,
        nextStation: firstDeparture.route.city,
        progress: 0,
        eta: firstDepartureTime,
        timeUntilNext: locale.value === 'bn'
          ? `${localizeNumbers(diffMin, 'bn')} মি`
          : `${diffMin} ${diffMin === 1 ? 'min' : 'mins'}`,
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
      const dep = parseTime(routes[i].departureTime, bdDate);
      const arr = parseTime(routes[i].arrivalTime, bdDate);
      if (dep) stations.push({ city: routes[i].city, time: dep, isDeparture: true, index: i });
      if (arr && arr.getTime() !== dep?.getTime()) {
        stations.push({ city: routes[i].city, time: arr, isDeparture: false, index: i });
      }
    }

    stations.sort((a, b) => a.time.getTime() - b.time.getTime());

    const firstTime = stations[0]?.time.getTime();
    const lastTime = stations[stations.length - 1]?.time.getTime();
    const totalDuration = lastTime - firstTime;

    let currentStation: string | null = null;
    let nextStation: string | null = null;
    let progress = 0;

    for (let i = 0; i < stations.length; i++) {
      if (now < stations[i].time) {
        nextStation = stations[i].city;
        if (i > 0) currentStation = stations[i - 1].city;
        break;
      }
      currentStation = stations[i].city;
    }

    if (!currentStation && stations.length) {
      currentStation = stations[stations.length - 1].city;
    }

    if (currentStation && stations.length > 1) {
      const elapsed = now.getTime() - firstTime;
      progress = Math.min(100, Math.round((elapsed / totalDuration) * 100));
    }

    const nextIdx = stations.findIndex((s) => now < s.time);

    // If halting at current station, find the next distinct station
    if (currentStation && nextStation === currentStation && nextIdx >= 0) {
      const nextDistinct = stations.slice(nextIdx).find((s) => s.city !== currentStation);
      if (nextDistinct) {
        nextStation = nextDistinct.city;
      } else {
        nextStation = null;
      }
    }

    const eta = nextIdx >= 0 ? stations[nextIdx].time : null;

    let timeUntilNext: string | null = null;
    if (nextStation) {
      const nextTime = stations.find((s) => s.city === nextStation && s.time > now)?.time;
      if (nextTime) {
        const diffMs = nextTime.getTime() - now.getTime();
        const diffMin = Math.floor(diffMs / 60000);
        if (diffMin >= 60) {
          const h = Math.floor(diffMin / 60);
          const m = diffMin % 60;
          timeUntilNext = locale.value === 'bn'
            ? `${localizeNumbers(h, 'bn')} ঘ ${localizeNumbers(m, 'bn')} মি`
            : `${h}h ${m}m`;
        } else {
          timeUntilNext = locale.value === 'bn'
            ? `${localizeNumbers(diffMin, 'bn')} মি`
            : `${diffMin} min`;
        }
      }
    }

    return {
      status: 'en_route',
      station: currentStation,
      nextStation,
      progress,
      eta,
      timeUntilNext,
    };
  }

  function formatLocalTime(
    timeStr: string | null,
    isMounted: boolean = true
  ): string {
    if (!timeStr || timeStr === '---') return '---';
    if (!isMounted) {
      const bstStr = `${timeStr} BST`;
      return locale.value === 'bn' ? localizeNumbers(bstStr, 'bn') : bstStr;
    }
    const date = parseTime(timeStr);
    if (!date) return timeStr;

    const formatted = date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    let tz = '';
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(date);
      const tzPart = parts.find(p => p.type === 'timeZoneName');
      tz = tzPart ? tzPart.value : '';
    } catch (e) {
      const offset = -date.getTimezoneOffset();
      const sign = offset >= 0 ? '+' : '-';
      const offsetHrs = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
      tz = `GMT${sign}${offsetHrs}`;
    }

    let result = `${formatted} ${tz}`;
    if (locale.value === 'bn') {
      result = result.replace(/AM/i, 'এএম').replace(/PM/i, 'পিএম');
      return localizeNumbers(result, 'bn');
    }
    return result;
  }

  return { getStatus, parseTime, formatLocalTime, localizeNumbers };
}
