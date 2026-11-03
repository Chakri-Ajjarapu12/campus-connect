import net from 'net';

const client = new net.Socket();
client.setTimeout(2000);

console.log('Testing TCP connection to PostgreSQL on localhost:5432...');

client.connect(5432, '127.0.0.1', () => {
  console.log('Successfully connected to PostgreSQL port 5432!');
  client.destroy();
  process.exit(0);
});

client.on('error', (err) => {
  console.log(`PostgreSQL port 5432 is not accessible: ${err.message}`);
  client.destroy();
  process.exit(1);
});

client.on('timeout', () => {
  console.log('Connection to PostgreSQL on port 5432 timed out.');
  client.destroy();
  process.exit(1);
});
