import { Client } from 'pg';

export default async () => {
  const client = new Client({
    user:'postgres',
    password:'qwerty',
    host: 'localhost',
    port: '5432',
    database: 'shoes_orders'
  });

  await client.connect();
  return client;
};