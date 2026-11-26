const express = require("express");
const cors = require("cors");
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

// Read the MongoDB login details from config.env into process.env.
// config.env is listed in .gitignore, so the password never goes to GitHub.
require("dotenv").config({ path: "./config.env" });

// Calls the express function to start a new Express application
const app = express();

// ---------- Database connection ----------
// The connection string is built from four separate environment variables
const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
            process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);
const db = client.db("afterschool");

// ---------- Middleware ----------
// Middleware runs from top to bottom, in the order it is added with app.use

// Lets a page from another address (GitHub Pages) call this server
app.use(cors());

// Turns the JSON text in a POST or PUT request into the object request.body
app.use(express.json());

// Logger: prints every request to the console (and so to the Render log)
app.use(function (request, response, next) {
    console.log(new Date().toISOString() + " " + request.method + " " + request.url);
    if (request.method === "POST" || request.method === "PUT") {
        console.log("Body: " + JSON.stringify(request.body));
    }
    next(); // pass the request on to the next middleware, or it would hang here
});

// Static files: /images/maths.jpg returns the file images/maths.jpg
const imagePath = path.resolve(__dirname, "images");
app.use("/images", express.static(imagePath));

// Only reached when express.static did not find the file
app.use("/images", function (request, response) {
    response.status(404).send("Image not found!");
});

// ---------- REST API routes ----------

// GET all lessons
app.get("/lessons", async function (request, response) {
    try {
        const results = await db.collection("lessons").find({}).toArray();
        response.json(results);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
});

// POST a new order
app.post("/orders", async function (request, response) {
    try {
        const result = await db.collection("orders").insertOne(request.body);
        response.json(result);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
});

// PUT: update any attribute of one lesson to any value
app.put("/lessons/:id", async function (request, response) {
    try {
        const query = { _id: new ObjectId(request.params.id) };
        const updates = { $set: request.body };
        const result = await db.collection("lessons").updateOne(query, updates);
        response.json(result);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
});

// GET /search?q=text : lessons where any attribute contains the text
app.get("/search", async function (request, response) {
    try {
        const text = request.query.q || "";
        const query = {
            $or: [
                { topic: { $regex: text, $options: "i" } },
                { location: { $regex: text, $options: "i" } },
                { $expr: { $regexMatch: { input: { $toString: "$price" }, regex: text } } },
                { $expr: { $regexMatch: { input: { $toString: "$space" }, regex: text } } }
            ]
        };
        const results = await db.collection("lessons").find(query).toArray();
        response.json(results);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
});

// GET all teachers
app.get("/teachers", async function (request, response) {
    try {
        const teachers = await db.collection("teachers").find({}).toArray();
        response.json(teachers);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
});

// GET the lessons taught by one teacher
app.get("/teachers/:id/lessons", async function (request, response) {
    try {
        const teacher = await db.collection("teachers").findOne({ _id: new ObjectId(request.params.id) });
        if (!teacher) {
            return response.status(404).json({ error: "Teacher not found" });
        }
        const ids = teacher.lessonIDs.map(function (id) {
            return new ObjectId(id);
        });
        const lessons = await db.collection("lessons").find({ _id: { $in: ids } }).toArray();
        response.json(lessons);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
});

// GET how many spaces of one lesson have been bought across all orders
app.get("/enrolment/:lessonid", async function (request, response) {
    try {
        const id = request.params.lessonid;
        const orders = await db.collection("orders").find({ lessonIDs: id }).toArray();
        let total = 0;
        for (const order of orders) {
            for (const item of order.spacesPerLesson) {
                if (item.lessonId === id) {
                    total = total + item.spaces;
                }
            }
        }
        response.json({ lessonId: id, enrolment: total });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
});

// Anything that reached this point matched nothing above
app.use(function (request, response) {
    response.status(404).send("Page not found!");
});

// Render chooses the port and passes it in process.env.PORT; 3000 is for running locally
const port = process.env.PORT || 3000;
app.listen(port, function () {
    console.log("App started on port " + port);
});
