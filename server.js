const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.send("BrightPath Learning API is running");
});

app.get("/about", (req, res) => {
    res.send("BrightPath Learning lesson booking service");
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});