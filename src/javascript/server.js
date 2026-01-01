const express = require('express');
const cors = require('cors');  
// import the comminication module 
const communicationModule = require('./services/communicationModule');

const userRoutes = require('./routes/userRoutes');
const tokenRoutes = require('./routes/tokenRoutes');
const fileRoutes = require('./routes/fileRoutes');
const searchRoutes = require('./routes/searchRoutes');
// initiate the express object
const app = express();
app.set('json spaces', 2);

// -------------------------
// Hard limit for incoming JSON payload size (request body)
// base64 image is inside JSON, and Express must accept it.
// 4MB is a *transport* limit (not the final "image bytes" limit).
// -------------------------
const MAX_JSON_PAYLOAD_BYTES = 4 * 1024 * 1024; // 4MB
app.use(express.json({ limit: MAX_JSON_PAYLOAD_BYTES })); // or { limit: "4mb" }


// parse the command line arguments, first is the web port, second the ip address and third is the file server port.
// parse int parses a string into an integer and the 10 represents a decimal base
const WEB_PORT = parseInt(process.argv[2], 10);
const FILE_SERVER_HOST = process.argv[4];
const FILE_SERVER_PORT = parseInt(process.argv[3], 10);

if (!WEB_PORT || !FILE_SERVER_HOST || !FILE_SERVER_PORT) {
  console.error(
    'Usage: node app.js <web_port> <file_server_host> <file_server_port>'
  );
  process.exit(1);
}
// configure the global variables that will be used to communicate with the file server 
communicationModule.configure(FILE_SERVER_HOST, FILE_SERVER_PORT);
app.use(cors({
  origin: 'http://localhost:3001',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/search', searchRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.use((err, req, res, next) => {
  // Express/body-parser uses this for JSON limit violations
  if (err?.type === "entity.too.large") {
    return res.status(400).json({
      error:
        "Upload is too large. Please choose a smaller image.",
    });
  }
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(WEB_PORT);

