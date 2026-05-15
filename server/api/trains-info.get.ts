interface ShohozTrain {
  train_number: string;
  origin_city: string;
  destination_city: string;
  opening_time: string;
  zone: 'EAST' | 'WEST';
}

interface ShohozTrainName {
  model: string;
  name: string;
}

interface ShohozTrainResponse {
  data: { trains: ShohozTrain[] };
  extra: { hash: string };
}

interface ShohozHandshakeResponse {
  data: { train_names: ShohozTrainName[] };
  extra: { hash: string };
}

export default defineEventHandler(async () => {
  const [trainsResponse, handshakeResponse] = await Promise.all([
    $fetch<ShohozTrainResponse>('https://railspaapi.shohoz.com/v1.0/web/all-trains/info'),
    $fetch<ShohozHandshakeResponse>('https://railspaapi.shohoz.com/v1.0/web/handshake', {
      method: 'POST',
      body: {},
    }),
  ]);

  const trainNamesMap = new Map(handshakeResponse.data.train_names.map((t) => [t.model, t.name]));

  return trainsResponse.data.trains.map((train) => ({
    number: train.train_number,
    name: trainNamesMap.get(train.train_number) || train.origin_city.replace(/_/g, ' '),
    origin: train.origin_city.replace(/_/g, ' '),
    destination: train.destination_city.replace(/_/g, ' '),
    route: `${train.origin_city.replace(/_/g, ' ')} → ${train.destination_city.replace(/_/g, ' ')}`,
    openingTime: train.opening_time,
    zone: train.zone,
  }));
});
