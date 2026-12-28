let popularCodes = ['FR', 'JP', 'IT', 'GR', 'CH', 'ID'];
let pageNames = ['home', 'explore', 'wishlist', 'trips'];
let allCountries = [];

let wishlist = JSON.parse(localStorage.getItem('travellyWishlist'));
if(wishlist == null){
  wishlist = [];
}

let trips = JSON.parse(localStorage.getItem('travellyTrips'));
if (trips == null) {
  trips = [];
}



async function loadCountries(){
  try {
    let response = await fetch('https://countries.dev/countries?fields=name,alpha2Code,capital,region,subregion,population,latlng,flags');
    let data = await response.json();

    for (let i = 0; i < data.length; i++){
      let item = data[i];

      if (item.region === 'Antarctic' || item.region === 'Polar'){
        continue;
      }

      let capital = item.capital;
      if(Array.isArray(capital)) {
        capital = capital[0];
      }
      if (!capital){
        capital = 'None';
      }

      let continent = item.region;
      if (item.region === 'Americas') {
        if(item.subregion === 'South America'){
          continent = 'South America';
        }
        else {
          continent = 'North America';
        }
      }

      let lat = null;
      let lng = null;
      if (item.latlng){
        lat = item.latlng[0];
        lng = item.latlng[1];
      }

      let flag = '';
      if(item.flags) {
        flag = item.flags.svg;
      }

      let country = {
        code: item.alpha2Code,
        name: item.name,
        capital: capital,
        continent: continent,
        population: item.population,
        flag: flag,
        lat: lat,
        lng: lng,
        photo: ''
      };
      allCountries.push( country );
    }

    allCountries.sort(function(a, b){
      return a.name.localeCompare(b.name);
    });

    fillTripSelect();
    showPopular();
    showExplore();
    showWishlist();
    showTrips();
  }
  catch (error){
    console.log(error);
    document.getElementById('popular-grid').innerHTML = '<p class="error">Sorry, the countries did not load. Please refresh the page.</p>';
  }
}

function findCountry (code){
  for (let i = 0; i < allCountries.length; i++) {
    if(allCountries[i].code === code){
      return allCountries[i];
    }
  }
  return null;
}


async function getPhoto(image){
  let country = findCountry(image.getAttribute('data-code'));

  if (country.photo == ''){
    try {
      let page = country.capital;
      if(page == 'None') {
        page = country.name;
      }
      let response = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(page));
      let data = await response.json();

      if(data.thumbnail){
        country.photo = data.thumbnail.source;
      }
      else{
        country.photo = country.flag;
      }
    } catch (error){
      country.photo = country.flag;
    }
  }

  image.src = country.photo;
}

function loadPhotos(){
  let images = document.getElementsByClassName('card-photo');
  for(let i = 0; i < images.length; i++){
    getPhoto(images[i]);
  }
}


async function showWeather(country) {
  let box = document.getElementById('details-weather');

  if (country.lat === null){
    box.innerHTML = '<div class="weather">No weather for this country.</div>';
    return;
  }

  box.innerHTML = '<div class="weather">Checking the weather...</div>';

  try{
    let url = 'https://api.open-meteo.com/v1/forecast?latitude=' + country.lat + '&longitude=' + country.lng + '&current_weather=true';
    let response = await fetch(url);
    let data = await response.json();

    box.innerHTML = '<div class="weather">' +
      '<span class="big">' + data.current_weather.temperature + '°C</span><br>' +
      'Wind: ' + data.current_weather.windspeed + ' km/h</div>';
  }
  catch(error) {
    console.log(error);
    box.innerHTML = '<div class="weather">Sorry, we could not get the weather.</div>';
  }
}


function makeCard (country, removeButton){
  let heart = '♡';
  let heartClass = 'heart';
  if(wishlist.includes(country.code)){
    heart = '♥';
    heartClass = 'heart saved';
  }

  let card = '<div class="card">';
  card = card + '<div class="card-image">';
  card = card + '<img class="card-photo" data-code="' + country.code + '" src="' + country.flag + '">';
  card = card + '<button class="' + heartClass + '" onclick="toggleWishlist(\'' + country.code + '\')">' + heart + '</button>';
  card = card + '</div>';
  card = card + '<div class="card-body">';
  card = card + '<h3><img class="flag" src="' + country.flag + '">' + country.name + '</h3>';
  card = card + '<p>Capital: ' + country.capital + '</p>';
  card = card + '<p>' + country.continent + '</p>';
  card = card + '<div class="card-buttons">';
  card = card + '<button onclick="openDetails(\'' + country.code + '\')">View details</button>';
  if (removeButton == true){
    card = card + '<button onclick="toggleWishlist(\'' + country.code + '\')">Remove</button>';
  }
  card = card + '</div>';
  card = card + '</div>';
  card = card + '</div>';
  return card;
}

function closeDialog(id){
  document.getElementById(id).close();
}



function goTo(name) {
  for(let i = 0; i < pageNames.length; i++) {
    let page = document.getElementById(pageNames[i]);
    let button = document.getElementById('nav-' + pageNames[i]);

    if (pageNames[i] === name){
      page.hidden = false;
      button.className = 'active';
    }
    else {
      page.hidden = true;
      button.className = '';
    }
  }
  window.scrollTo(0, 0);
}

function showPopular(){
  let html = '';
  for (let i = 0; i < popularCodes.length; i++){
    let country = findCountry(popularCodes[i]);
    if(country != null) {
      html = html + makeCard(country, false);
    }
  }
  document.getElementById('popular-grid').innerHTML = html;
  loadPhotos();
}

function heroSearch (event){
  event.preventDefault();
  document.getElementById('search').value = document.getElementById('hero-input').value;
  document.getElementById('continent').value = '';
  showExplore();
  goTo('explore');
}


function showExplore() {
  let text = document.getElementById('search').value.toLowerCase();
  let continent = document.getElementById('continent').value;

  let html = '';
  let found = 0;

  for (let i = 0; i < allCountries.length; i++){
    let country = allCountries[i];

    let nameMatch = country.name.toLowerCase().includes(text);
    let capitalMatch = country.capital.toLowerCase().includes(text);

    let continentMatch = false;
    if(continent == '' || country.continent == continent){
      continentMatch = true;
    }

    if ((nameMatch || capitalMatch) && continentMatch) {
      found = found + 1;
      if(found <= 24){
        html = html + makeCard(country, false);
      }
    }
  }

  let note = document.getElementById('explore-note');
  if (found == 0){
    note.textContent = 'No destinations found. Try another search.';
  }
  else if(found > 24) {
    note.textContent = found + ' destinations found. Showing the first 24.';
  }
  else {
    note.textContent = found + ' destinations found.';
  }

  document.getElementById('explore-grid').innerHTML = html;
  loadPhotos();
}

function clearFilters(){
  document.getElementById('search').value = '';
  document.getElementById('continent').value = '';
  showExplore();
}



function openDetails(code) {
  let country = findCountry(code);

  let wishText = 'Add to Wishlist';
  if (wishlist.includes(code)){
    wishText = 'Remove from Wishlist';
  }

  let html = '<img id="details-photo" class="card-photo" data-code="' + code + '" src="' + country.flag + '">';
  html = html + '<h2>' + country.name + '</h2>';
  html = html + '<p>Capital: ' + country.capital + '<br>';
  html = html + 'Continent: ' + country.continent + '<br>';
  html = html + 'Population: ' + country.population + '</p>';
  html = html + '<div id="details-weather"></div>';
  html = html + '<p class="card-buttons">';
  html = html + '<button id="details-wish-button" onclick="wishFromDetails(\'' + code + '\')">' + wishText + '</button>';
  html = html + '<button onclick="addToTrip(\'' + code + '\')">Add to My Trips</button>';
  html = html + '<button onclick="closeDialog(\'details-dialog\')">Close</button>';
  html = html + '</p>';

  document.getElementById('details-content').innerHTML = html;
  document.getElementById('details-dialog').showModal();

  getPhoto(document.getElementById('details-photo'));
  showWeather(country);
}

function wishFromDetails(code){
  toggleWishlist(code);

  let button = document.getElementById('details-wish-button');
  if(wishlist.includes(code)) {
    button.textContent = 'Remove from Wishlist';
  }
  else{
    button.textContent = 'Add to Wishlist';
  }
}

function addToTrip (code) {
  closeDialog('details-dialog');
  openTripForm(code);
}



function toggleWishlist(code){
  if (wishlist.includes(code)) {
    let position = wishlist.indexOf(code);
    wishlist.splice(position, 1);
  }
  else {
    wishlist.push(code);
  }

  localStorage.setItem('travellyWishlist', JSON.stringify(wishlist));

  showPopular();
  showExplore();
  showWishlist();
}

function showWishlist() {
  document.getElementById('wish-count').textContent = wishlist.length;

  let html = '';
  for(let i = 0; i < wishlist.length; i++){
    let country = findCountry(wishlist[i]);
    if (country != null){
      html = html + makeCard(country, true);
    }
  }
  document.getElementById('wishlist-grid').innerHTML = html;

  if(wishlist.length == 0){
    document.getElementById('wishlist-empty').hidden = false;
  }
  else {
    document.getElementById('wishlist-empty').hidden = true;
  }

  loadPhotos();
}



function fillTripSelect(){
  let options = '<option value="">Choose a country</option>';
  for (let i = 0; i < allCountries.length; i++) {
    options = options + '<option value="' + allCountries[i].code + '">' + allCountries[i].name + '</option>';
  }
  document.getElementById('trip-country').innerHTML = options;
}

function openTripForm (code){
  document.getElementById('trip-form').reset();
  document.getElementById('trip-error').textContent = '';
  if(code != ''){
    document.getElementById('trip-country').value = code;
  }
  document.getElementById('trip-dialog').showModal();
}

function saveTrip(event) {
  event.preventDefault();

  let name = document.getElementById('trip-name').value;
  let code = document.getElementById('trip-country').value;
  let start = document.getElementById('trip-start').value;
  let end = document.getElementById('trip-end').value;
  let notes = document.getElementById('trip-notes').value;
  let error = document.getElementById('trip-error');

  if (name == ''){
    error.textContent = 'Please enter a trip name.';
    return;
  }
  if(code == '') {
    error.textContent = 'Please choose a destination.';
    return;
  }
  if (start == '' || end == ''){
    error.textContent = 'Please choose both dates.';
    return;
  }
  if(end <= start){
    error.textContent = 'The return date must be after the departure date.';
    return;
  }

  let trip = {
    name: name,
    code: code,
    start: start,
    end: end,
    notes: notes
  };
  trips.push( trip );
  localStorage.setItem('travellyTrips', JSON.stringify(trips));

  closeDialog('trip-dialog');
  showTrips();
  goTo('trips');
}

function showTrips(){
  let html = '';

  for (let i = 0; i < trips.length; i++) {
    let trip = trips[i];
    let country = findCountry(trip.code);

    html = html + '<div class="card"><div class="card-body">';
    html = html + '<h3>' + trip.name + '</h3>';
    if(country != null){
      html = html + '<p>' + country.name + '</p>';
    }
    html = html + '<p>' + trip.start + ' to ' + trip.end + '</p>';
    if (trip.notes != ''){
      html = html + '<p>' + trip.notes + '</p>';
    }
    html = html + '<div class="card-buttons">';
    html = html + '<button onclick="deleteTrip(' + i + ')">Delete</button>';
    html = html + '</div></div></div>';
  }

  document.getElementById('trips-grid').innerHTML = html;

  if (trips.length == 0) {
    document.getElementById('trips-empty').hidden = false;
  }
  else{
    document.getElementById('trips-empty').hidden = true;
  }
}

function deleteTrip (position){
  let sure = confirm('Delete this trip?');
  if(sure == true) {
    trips.splice(position, 1);
    localStorage.setItem('travellyTrips', JSON.stringify(trips));
    showTrips();
  }
}



document.getElementById('wish-count').textContent = wishlist.length;
showTrips();
loadCountries();
loadHeroPhoto();