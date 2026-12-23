
    const map = new mapboxgl.Map({
        accessToken: mapToken,
        container: 'map', // container ID
        center: JSON.parse(coordinates), // starting position [lng, lat]. Note that lat must be set between -90 and 90
        zoom: 2 // starting zoom
    });
console.log(JSON.parse(coordinates));


const marker = new mapboxgl.Marker({color: "red"})
    .setLngLat(JSON.parse(coordinates))
    .setPopup(new mapboxgl.Popup({offset: 25})
    .setHTML(`<h4>${listingPlace}</h4><p>Exact location will be provided after booking</p>`))
    .addTo(map);
