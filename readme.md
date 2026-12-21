## Setup

There’s no sensitive information in the .env file, so don’t worry about committing it.

1: 

```sh
pnpm docker:dev
```
2: 

```sh
pnpm db:seed
```

3: Create Reservation

```sh
curl -i http://localhost:3001/reservations \
      -H 'Authorization: Bearer dev-user-001-token' \
      -H 'Content-Type: application/json' \
      -d '{"productId":"SKU-KEYBOARD","warehouseId":"01a2955d-126a-73e3-8659-d89c82adf619","quantity":2}'
```

---

4: run tests

```sh
pnpm test:e2e
```