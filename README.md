# Vehicle Movement Simulation(Done_by _Naveenkumar P)

## About Project
This project is a vehicle movement simulation on a map. I made it using **Leaflet.js**. You can see a car moving along a route, click on the map to set a destination, and control its speed.

## Features
- Car moves along a route with animation.  
- Click on map to set a destination; car will follow the route.  
- **Play** and **Pause** buttons to control the car.  
- Speed can be changed (**1x, 1.5x, 2x**).  
- Filter route points by **Today, Yesterday, Last Week, This Month, Previous Month, or All**.  
- Shows **directions** and step-by-step instructions for the route.  
- **Info panel** shows coordinates, speed, battery, time, and location.  
- Click on **car marker** to see details in a popup.  
- Car icon is custom (**local PNG file**).  
- Car rotates while moving, and **polyline shows path**.

## Tech Used
- HTML, CSS, JavaScript  
- **Leaflet.js** – for map  
- **Leaflet Routing Machine** – for route calculation  
- **Leaflet Rotated Marker** – for car rotation  
- **OpenStreetMap & Nominatim API** – for map tiles and reverse geocoding  

## How to Run  
1. Open `index.html` in a browser.  
2. Click **Play** to start car animation.  
3. Click on the map to set a destination if you want.  
4. Change speed or filter route points using dropdowns.  

## Notes
- Internet connection is needed for map and reverse geocoding.  
- Route data is loaded from `dummy-route.json`.  
- We can change car icon by replacing `car-icon.PNG`.
