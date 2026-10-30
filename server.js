const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const clientDistPath = path.join(__dirname, "client", "dist");

app.use(express.json());
app.use(express.static(clientDistPath));

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

app.listen(port, () => {
  console.log(`Phone Sniffer is running at http://localhost:${port}`);
});