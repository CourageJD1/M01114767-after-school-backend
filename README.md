# CST3144 Coursework: After-School Lessons App (Express.js back-end)

Name: Benijeh Douglas-Inegbedion
Student number: M01114767

A Node.js server written with Express.js. It gives the Vue.js front-end a REST API,
serves the lesson images and stores everything in MongoDB Atlas through the native
`mongodb` driver.

## Links

- [Vue.js App] GitHub repository: https://github.com/CourageJD1/M01114767-after-school-frontend
- [Vue.js App] GitHub Pages: https://couragejd1.github.io/M01114767-after-school-frontend/
- [Express.js App] GitHub repository: https://github.com/CourageJD1/M01114767-after-school-backend
- [Express.js App] Render route for all lessons: https://m01114767-after-school.onrender.com/lessons

## Routes

| Method | Route | What it does |
|---|---|---|
| GET | `/lessons` | Returns all lessons as JSON |
| POST | `/orders` | Saves a new order |
| PUT | `/lessons/:id` | Updates any attribute of one lesson |
| GET | `/search?q=text` | Lessons where any attribute contains the text |
| GET | `/teachers` | Returns all teachers |
| GET | `/teachers/:id/lessons` | Lessons taught by one teacher |
| GET | `/enrolment/:lessonid` | Number of spaces bought for one lesson |
| GET | `/images/<file>` | Returns a lesson image, or an error message if it does not exist |

## Running it locally

1. `npm install`
2. Copy `config.env.example` to `config.env` and fill in the MongoDB Atlas details
3. `npm start`, then open http://localhost:3000/lessons
