interface RouteStation {
  city: string;
  arrival_time: string | null;
  departure_time: string | null;
  halt: string | null;
  duration: string | null;
}

interface RouteResponse {
  data: {
    days: string[];
    routes: RouteStation[];
    total_duration: string;
    train_name: string;
  };
  extra: { hash: string };
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (!body?.model) {
    throw createError({ statusCode: 400, message: 'model is required' });
  }

  const response = await $fetch<RouteResponse>(
    'https://railspaapi.shohoz.com/v1.0/web/train-routes',
    {
      method: 'POST',
      body: { model: body.model },
    }
  );

  return {
    trainName: response.data.train_name,
    days: response.data.days,
    totalDuration: response.data.total_duration,
    routes: response.data.routes.map((r) => ({
      city: r.city.replace(/_/g, ' '),
      arrivalTime: r.arrival_time,
      departureTime: r.departure_time,
      halt: r.halt,
      duration: r.duration,
    })),
  };
});
