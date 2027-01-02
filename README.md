# What is that bug 

Identifies bugs, spiders, and other small bug-like creatures from a photo taken with the camera or uploaded from the gallery.

If the photo is unclear the app tells you it is unsure and that it is guessing at the identification.

**Built with:** React Native, Expo, TypeScript, Node, Express, PostgreSQL (Supabase), Google Gemini

## Screenshots 

<img src="docs/results.jpg" width="250" alt="Bug result with confidence label">
<img src="docs/notsure.jpg" width="250" alt="Bug result with unsure guess">
<img src="docs/history.jpg" width="250" alt="Bug history list">

## Features

- Take a photo with the camera or upload a photo from your gallery. 
- Tells you what features of the bug it sees in the photo. 
- Returns up to 3 matches with a label of how confident each answer is (Very likely, Possibly, Just a guess). 
- Gives you the name, scientific name, 2-3 unique facts, if it is considered a pest and identifies if the bug is fictional.
- Checks each photo to see if there is a bug and if so saves it to a backend database. 
- Has a history list that shows the previous 50 identified bugs that can be tapped and viewed again.

## How it works

1. The React Native app takes the chosen photo and shrinks it down before sending it to the Express server.
2. The server checks if the upload is labeled as a JPEG, that it is no bigger than 5 MB and that the rate limits haven't been hit yet before calling the AI API.
3. Gemini returns JSON in a pre-defined structure and then it's parsed to get the data out.
4. The photo is saved in a Supabase bucket and the result is saved in a Supabase (PostgreSQL) table.

## Running it locally

1. Create a Gemini API key and a Supabase project.
2. In Supabase run backend/schema.sql and create a private storage bucket named `bug-photos`.
3. Create backend/.env with your GEMINI_API_KEY, DATABASE_URL, SUPABASE_URL and SUPABASE_SECRET_KEY
4. Open frontend/config.ts and change the address to your own computer's IP.
5. Run `npm install` in both folders, then `npm run dev` in the backend folder and `npm start` in the frontend folder.
6. Install Expo Go on your phone and use the same Wi-Fi as the computer.
7. Run `npm test` in the backend folder.

## Decisions I made

- **Showing uncertainty:** A blurry photo answered with a confident answer can misidentify a pest or a potentially harmful bug. I made the just a guess response so people understand that AI is not 100% accurate all the time and that it can just guess when it doesn't know. The app is told to avoid giving safety or bite/sting advice for the same reason. It could be guessing what it is looking at and give harmful advice.   
- **Two rate limits:** I added one rate limit so that one user can't upload a bunch and clog up the app. The other rate limit makes sure that multiple users can upload without the app hitting the AI API rate limits
- **Keeping the API key on the backend:** The phone talks to the backend first to make sure the API key stays secret, as anything inside a phone app can be extracted, and to set the rate limits.