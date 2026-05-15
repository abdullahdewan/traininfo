# Bangladesh Railway Train Info API

Powered by Shohoz (https://railspaapi.shohoz.com)

**Base URL:** `https://railspaapi.shohoz.com/v1.0/web`

---

## 1. All Trains Info

```
GET /all-trains/info
```

Returns every train with origin, destination, zone, and booking opening time.

**Response:**

```json
{
  "data": {
    "trains": [
      {
        "train_number": "01",
        "origin_city": "Chattogram",
        "destination_city": "Chandpur",
        "opening_time": "14:00:00",
        "zone": "EAST"
      }
    ]
  },
  "extra": { "hash": "336D0A69FD56AC97DCA280826F3C6723" }
}
```

**Fields:**

| Field              | Type             | Description                                                        |
| ------------------ | ---------------- | ------------------------------------------------------------------ |
| `train_number`     | string           | Unique train ID                                                    |
| `origin_city`      | string           | Departure city (underscores for multi-word: `Cox's_Bazar`)         |
| `destination_city` | string           | Arrival city                                                       |
| `opening_time`     | `HH:MM:SS`       | Booking opens at this time (not departure). EAST=14:00, WEST=08:00 |
| `zone`             | `EAST` \| `WEST` | Railway zone                                                       |

**Notes:**

- Both directions listed separately (e.g., 701 Chattogram→Dhaka, 702 Dhaka→Chattogram)
- Train numbers range: `01-04`, `41-42`, `57-58`, `77-78`, `109-110`, `701-828`
- 185+ trains total
- No auth required

---

## 2. Train Schedule / Route

```
POST /train-routes
Body: { "model": "<train_number>" }
```

Returns full station-by-station schedule for a specific train number.

**Request:**

```json
{ "model": "01" }
```

**Response:**

```json
{
  "data": {
    "days": ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"],
    "routes": [
      {
        "city": "Chattogram",
        "departure_time": "03:30 pm BST",
        "halt": null,
        "duration": null,
        "arrival_time": null
      },
      {
        "city": "Feni",
        "arrival_time": "05:28 pm BST",
        "departure_time": "05:31 pm BST",
        "halt": "03",
        "duration": "---"
      },
      {
        "city": "Chandpur",
        "arrival_time": "08:30 pm BST",
        "halt": null,
        "duration": "---",
        "departure_time": null
      }
    ],
    "total_duration": "05:00",
    "train_name": "CHANDPUR EID SPL 1 (01)"
  },
  "extra": { "hash": "336D0A69FD56AC97DCA280826F3C6723" }
}
```

**Fields:**

| Field                     | Type           | Description                                                        |
| ------------------------- | -------------- | ------------------------------------------------------------------ |
| `train_name`              | string         | Full name with number e.g. `SUBORNO EXPRESS (701)`                 |
| `days`                    | string[]       | Operating days (3-letter abbreviations)                            |
| `total_duration`          | `HH:MM`        | Total journey time                                                 |
| `routes[].city`           | string         | Station/city name                                                  |
| `routes[].arrival_time`   | string \| null | Arrival time at this station                                       |
| `routes[].departure_time` | string \| null | Departure from this station                                        |
| `routes[].halt`           | string \| null | Halt duration in minutes (e.g. `"03"`) or `"---"` for pass-through |
| `routes[].duration`       | string \| null | Duration from previous station (`HH:MM`) or `"---"`                |

**Notes:**

- First station has `departure_time` only (no arrival)
- Last station has `arrival_time` only (no departure)
- `halt: "---"` = train passes through without stopping
- `halt: null` = start/end of route
- No auth required

---

## 3. Train Names (Handshake)

```
POST /handshake
Body: {}
```

Returns configuration data including a list of all train names.

**Response:**

```json
{
  "data": {
    "version": "1.1.3",
    "train_names": [
      { "model": "771", "name": "RANGPUR EXPRESS (771)" },
      { "model": "772", "name": "RANGPUR EXPRESS (772)" }
    ],
    "cities": [...],
    "payment_methods": {...}
  }
}
```

**Fields:**

| Field                 | Type   | Description                                  |
| --------------------- | ------ | -------------------------------------------- |
| `train_names[].model` | string | Train number                                 |
| `train_names[].name`  | string | Full train name e.g. `RANGPUR EXPRESS (771)` |

**Notes:**

- Use this endpoint to get train names for all trains at once
- Also returns cities, payment methods, and other configuration
- No auth required

---

## Notes

- All responses include `extra.hash` (an MD5-like checksum, likely for caching)
- Cities use underscores for multi-word names: `Cox's_Bazar`, `Dewanganj_Bazar`, `Chapainawabganj`, `Sirajganj_Bazar`, `Chitoshi_Road`, `Modhu_Road`
- Times are in `BST` (Bangladesh Standard Time, UTC+6)
