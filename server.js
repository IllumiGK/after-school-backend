// ***** IMPORTS & DEFINITIONS ***** //
require("dotenv").config();
const cors = require("cors");
const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
const publicPath = path.resolve(__dirname, "images");
const PORT = process.env.PORT || 3001;
const client = new MongoClient(process.env.MONGODB_URI);

const db = client.db("brightpath");
const lessonsCollection = db.collection("lessons");
const ordersCollection = db.collection("orders");
const teachersCollection = db.collection("teachers");

// ***** DATABASE CONNECTION ***** //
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

// ***** MIDDLEWARE STACK ***** //
app.use((req, res, next) => { // logger
    console.log(`${req.method} ${req.url}`);
    next();
});
app.use(cors()); // cors
app.use(express.json()); // JSON body parsing
app.use("/images", express.static(publicPath)); // static images
app.use("/images", (req, res) => { // image not found error
    res.status(404).send("Image not found");
});
// ***** END OF STACK ***** //

// ***** ROUTING FUNCTIONS ***** //
app.get("/", (req, res) => { // tester
    res.send("BrightPath Learning API is running");
});

app.get("/about", (req, res) => { // tester
    res.send("BrightPath Learning lesson booking service");
});

app.get("/enrolment/:lessonid", async (req, res) => {
    try {
        const lessonId = Number(req.params.lessonid);
        const orders = await ordersCollection.find({}).toArray();

        let enrolment = 0;

        for (const order of orders) {
            for (const lesson of order.lessons) {
                if (lesson.lessonId === lessonId) {
                    enrolment += lesson.spaces;
                }
            }
        }

        res.json({ lessonId: lessonId, enrolment: enrolment });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to retrieve enrolment" });
    }
});

app.get("/lessons", async (req, res) => { // FOR FRONTEND DISPLAY OF LESSONS
    try {
        const lessons = await lessonsCollection.find({}).toArray();
        res.json(lessons);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to retrieve lessons" });
    }
});

app.get("/teachers", async (req, res) => {
    try {
        const teachers = await teachersCollection.find({}).toArray();
        res.json(teachers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to retrieve teachers" });
    }
});

app.get("/search", async (req, res) => {
    try {
        const searchTerm = (req.query.q || "").toLowerCase();

        const lessons = await lessonsCollection.find({}).toArray();

        const results = lessons.filter(function(lesson) {
            return (
                lesson.subject.toLowerCase().includes(searchTerm) || 
                lesson.location.toLowerCase().includes(searchTerm) ||
                lesson.teacherFirstName.toLowerCase().includes(searchTerm) ||
                lesson.teacherLastName.toLowerCase().includes(searchTerm) ||
                String(lesson.price).includes(searchTerm) ||
                String(lesson.spaces).includes(searchTerm)
            );
        });

        res.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Search failed"});
    }
})

app.post("/orders", async (req, res) => { // TO RECORD FRONTEND ORDER REQUESTS FROM CUSTOMERS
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

app.put("/lessons/:id", async (req, res) => { // TO UPDATE LESSON ATTRIBUTES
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
// ***** END OF FUNCTIONS ***** //

connectDB();