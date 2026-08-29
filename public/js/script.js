const socket = io();

socket.on("connect", () => {
    console.log("✅ Connected:", socket.id);
});

// Initialize Leaflet map
const map = L.map("map").setView([0, 0], 10);  

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "OpenStreetMap"
}).addTo(map);

const markers = {};

// Watch user geolocation
if (navigator.geolocation) {

    navigator.geolocation.watchPosition(
        (position) => {

            const { latitude, longitude, accuracy } = position.coords;

            console.log("Latitude:", latitude);
            console.log("Longitude:", longitude);
            console.log("Accuracy:", accuracy, "meters");

            socket.emit("send-location", {
                latitude,
                longitude
            });
        },

        (error) => {
            console.error("Location error:", error);
        },

        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}


// Receive location from server and update markers
socket.on("receive-location", (data) => {
    const { id, latitude, longitude } = data;
    map.setView([latitude, longitude], 16);
    
    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);
    } else {
        markers[id] = L.marker([latitude, longitude]).addTo(map);
    }
});

// Remove marker when a user disconnects
socket.on("user-disconnected", (id) => {
    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});