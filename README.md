# Mini Checkout

A small online shop. You can browse products, fill a cart, change quantities and place an order, which is saved in a database.

- **Client:** React, Vite and Tailwind CSS
- **Server:** Node.js and Express
- **Database:** PostgreSQL, running in Docker

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer and [Docker](https://www.docker.com/products/docker-desktop/), with Docker running.

1. From the project folder, start the database:

   ```sh
   docker compose up -d --wait
   ```

2. Set up and start the API:

   ```sh
   cd server
   npm install
   cp .env.example .env
   npm run migrate
   npm run seed
   npm run dev
   ```

3. In a second terminal, from the project folder, start the web app:

   ```sh
   cd client
   npm install
   npm run dev
   ```

4. Open http://localhost:5173.

`npm run seed` can be run again to reset the sample products. To stop the database, run `docker compose down` in the project folder. Add `-v` to delete its data too.

## Run the tests

The server tests need the database running and the `.env` file from step 2. They use a separate `checkout_test` database.

```sh
cd server
npm test
```

```sh
cd client
npm test
```

## API

| Request             | What it does       |
| ------------------- | ------------------ |
| `GET /api/products` | Lists the products |
| `POST /api/orders`  | Places an order    |

Example order:

```json
{ "items": [{ "productId": 1, "quantity": 2 }] }
```

## Design decisions

- **Prices come from the server.** The browser sends only product ids and quantities. The server looks up the prices and calculates the total.
- **Orders are saved in a transaction.** The order and its items are all saved, or nothing is.
- **Stock can't be oversold.** One SQL update checks and reduces the stock, so if two people buy the last item, only one order succeeds.
- **Money is stored in whole cents.** This avoids decimal rounding errors.
- **Order items keep a copy of the product name and price.** Later product changes don't alter old orders.
- **The cart is stored in the browser.** It survives a refresh without needing user accounts.
