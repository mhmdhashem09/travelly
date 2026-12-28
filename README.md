# Travelly

Travelly is a small travel website I made with HTML, CSS and JavaScript. You can look at countries around the world, see a photo and the live weather, save the ones you like, and plan your own trips.

I made it as a project to practice using APIs and Local Storage.

## What you can do on the website

- **Home:** see 6 popular countries (France, Japan, Italy, Greece, Switzerland and Indonesia) and search for any country from the big search bar at the top.
- **Explore:** search all the countries by name or capital, and filter them by continent. It only shows the first 24 results so the page stays fast.
- **View details:** click on a country to see a bigger photo, the capital, the continent, the population and the weather right now.
- **Wishlist:** press the heart on any card to save the country. It stays saved even after you close the page.
- **My Trips:** make a trip with a name, a country, dates and some notes. You can delete trips too.

## APIs I used

1. **countries.dev:** the list of all the countries (name, capital, flag, population, etc.)
2. **Wikipedia API:** the photos. The card photo is the photo of the capital city, and the big photo at the top is Santorini.
3. **Open-Meteo:** the current temperature and wind in each country.

All of them are free and don't need an API key.

## Local Storage

The wishlist and the trips are saved in the browser with Local Storage

## Files

- `index.html`: the structure of all the pages
- `style.css`: all the design
- `script.js`: everything that makes it work (loading the APIs, the search, the wishlist, the trips)

## How to run it

1. Download or copy the 3 files into the same folder.
2. Open the folder in VS Code.
3. Right click on `index.html` and choose **Open with Live Server** (or just double click the file to open it in the browser).
4. You need internet, because the countries, photos and weather come from the APIs.

## Ideas for later

- Edit trips
- A page to compare two countries
- A "Surprise me" button that picks a random country
- Dark mode