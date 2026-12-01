require("dotenv").config();
const cors = require("cors");
const express = require("express");
const { MongoClient } = require("mongodb");
const app = express();

const PORT = process.env.PORT || 3001;

const client = new MongoClient(process.env.MONGODB_URI);

const db = client.db("brightpath");
const lessonsCollection = db.collection("lessons");
const ordersCollection = db.collection("orders");

async function connectDB() {
    try {
        await client.connect();
        console.log("Connected to MongoDB");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`http://localhost:${PORT}/`)
        });
    } catch (error) {
        console.error("Database connection failed:", error);
    }
}

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.use(cors());

app.use(express.json());

app.use("/images", express.static("images"));

app.use("/images", (req, res) => {
    res.status(404).send("Image not found");
});

app.get("/", (req, res) => {
    res.send("BrightPath Learning API is running");
});

app.get("/about", (req, res) => {
    res.send("BrightPath Learning lesson booking service");
});

app.get("/lessons", async (req, res) => {
    try {
        const lessons = await lessonsCollection.find({}).toArray();
        res.json(lessons);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to retrieve lessons" });
    }
});

app.post("/orders", async (req, res) => {
    try {
        const order = req.body;

        const result = await ordersCollection.insertOne(order);

        res.status(201).json({
            message: "Order created successfully",
            orderId: result.insertedId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create order" });
    }
});

app.put("/lessons/:id", async (req, res) => {
    try {
        const lessonId = Number(req.params.id);
        const updates = req.body;

        const result = await lessonsCollection.updateOne(
            { id: lessonId },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                error: "Lesson not found"
            });
        }

        res.json({ message: "Lesson updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update lesson" });
    }
});

connectDB();