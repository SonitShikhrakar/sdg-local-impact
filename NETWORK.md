# Networking Concepts Used in WaterWise 22
This document explains some basic networking concepts related to the WaterWise 22 website.

## 1. DNS (Domain Name System)
DNS changes a website's domain name into an IP address that computers can use to find the website's server.For example, when someone opens a GitHub Pages website, DNS helps the browser find the correct server.

## 2. HTTP and HTTPS
HTTP is a protocol used to transfer information between a web browser and a web server.HTTPS is the secure version of HTTP. It uses encryption to protect information transferred between the browser and the server.WaterWise 22 is published using GitHub Pages with HTTPS.

## 3. URL Structure
A URL is the address used to open a webpage.
Example:
`https://username.github.io/sdg-local-impact/`
Its parts are:
- `https` – the protocol.
- `username.github.io` – the domain name.
- `/sdg-local-impact/` – the project path.
The actual username and project path depend on the GitHub Pages setup.

## 4. Static and Dynamic Websites
A static website displays content from files such as HTML, CSS, JavaScript, and JSON. Its files are stored on a web server and sent to the browser.A dynamic website can generate or change content using server-side code and databases.WaterWise 22 is mainly a static website. JavaScript loads records from `data.json` and changes what is displayed when users search, filter, or sort the information.

## 5. Web Hosting
Web hosting is a service that makes website files available on the internet.For this project, GitHub Pages is used to host the website. It publishes the project files from a GitHub repository so visitors can open the website through a browser.

## 6. Fetch API
The Fetch API allows JavaScript to request data from another file or server.WaterWise 22 uses `fetch()` to load water records from `data.json`.

Example:

```javascript
async function loadData() {
    const response = await fetch("data.json");
    const data = await response.json();

    console.log(data);
}
```

The returned data can then be used to display water information on the webpage.

## 7. Local Storage
Local Storage allows a website to save small amounts of data in the user's browser.WaterWise 22 uses Local Storage to keep favourite water records, submitted records, and the selected theme.The saved information remains in that browser until it is cleared. It is not automatically shared with other users or stored in a central database.