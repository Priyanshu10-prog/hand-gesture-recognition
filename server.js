const express = require('express'); // Import the Express library(that does the heavy lifting of creating a web server)
const app = express();// Create an instance of an Express application
const port = 3000;// Define the port number where the server will listen for requests
const path = require('path'); // Import the path module to handle file paths

app.use(express.static(__dirname)); // Serve static files from the 'public' directory

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html')); // Send the index.html file when the root URL is accessed
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`); // Log a message when the server starts
}); 