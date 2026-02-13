"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icons not showing in Next.js/Webpack
const iconRetinaUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png";
const iconUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png";
const shadowUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
    iconRetinaUrl,
    iconUrl,
    shadowUrl,
});

interface MapProps {
    riderLocation?: { lat: number; lng: number } | null;
    driverLocation?: { lat: number; lng: number } | null;
    pickupLocation?: { lat: number; lng: number } | null;
    dropoffLocation?: { lat: number; lng: number } | null;
}

function MapUpdater({ center, bounds }: { center?: { lat: number; lng: number }, bounds?: L.LatLngBounds }) {
    const map = useMap();
    useEffect(() => {
        if (bounds) {
            map.fitBounds(bounds, { padding: [50, 50] });
        } else if (center) {
            map.setView(center, map.getZoom());
        }
    }, [center, bounds, map]);
    return null;
}

export default function Map({ riderLocation, driverLocation, pickupLocation, dropoffLocation }: MapProps) {
    const [route, setRoute] = useState<[number, number][]>([]);

    // Default center (San Francisco) if no location
    const center = riderLocation || driverLocation || { lat: 37.7749, lng: -122.4194 };

    // Calculate bounds to fit everything
    const points = [
        riderLocation,
        driverLocation,
        pickupLocation,
        dropoffLocation
    ].filter((p): p is { lat: number; lng: number } => p !== null && p !== undefined);

    const bounds = points.length > 1
        ? L.latLngBounds(points.map(p => [p.lat, p.lng]))
        : undefined;

    // Fetch route if pickup and dropoff exist
    useEffect(() => {
        if (pickupLocation && dropoffLocation) {
            const fetchRoute = async () => {
                try {
                    // OSRM requires lon,lat
                    const start = `${pickupLocation.lng},${pickupLocation.lat}`;
                    const end = `${dropoffLocation.lng},${dropoffLocation.lat}`;
                    const url = `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`;

                    const res = await fetch(url);
                    const data = await res.json();

                    if (data.routes?.[0]?.geometry?.coordinates) {
                        // OSRM returns [lon, lat], Leaflet needs [lat, lon]
                        const coords = data.routes[0].geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]);
                        setRoute(coords);
                    }
                } catch (err) {
                    console.error("Failed to fetch route:", err);
                    setRoute([]);
                }
            };
            fetchRoute();
        } else {
            setRoute([]);
        }
    }, [pickupLocation, dropoffLocation]);

    return (
        <MapContainer
            center={center}
            zoom={13}
            style={{ height: "100%", width: "100%", borderRadius: "0.5rem" }}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {riderLocation && (
                <Marker position={riderLocation}>
                    <Popup>You</Popup>
                </Marker>
            )}

            {driverLocation && (
                <Marker position={driverLocation}>
                    <Popup>Driver</Popup>
                </Marker>
            )}

            {pickupLocation && (
                <Marker position={pickupLocation}>
                    <Popup>Pickup</Popup>
                </Marker>
            )}

            {dropoffLocation && (
                <Marker position={dropoffLocation}>
                    <Popup>Dropoff</Popup>
                </Marker>
            )}

            {route.length > 0 && <Polyline positions={route} color="blue" weight={5} opacity={0.7} />}

            <MapUpdater center={center} bounds={bounds} />
        </MapContainer>
    );
}
