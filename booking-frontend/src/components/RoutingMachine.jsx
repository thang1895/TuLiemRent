import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";
import { useMap } from "react-leaflet";

export default function RoutingMachine({ source, destination }) {
  const map = useMap();
  const routingControlRef = useRef(null);

  useEffect(() => {
    if (!map || !source || !destination) return;

    // Cleanup previous routing control if it exists
    if (routingControlRef.current) {
      try {
        map.removeControl(routingControlRef.current);
      } catch (e) {
        console.error("Error removing routing control:", e);
      }
    }

    const routingControl = L.Routing.control({
      router: L.Routing.osrmv1({
        language: 'vi',
        profile: 'car'
      }),
      waypoints: [
        L.latLng(source.lat, source.lng),
        L.latLng(destination.lat, destination.lng)
      ],
      routeWhileDragging: false,
      showAlternatives: true,
      fitSelectedRoutes: true,
      show: true,
      addWaypoints: false, // Prevent users from adding random waypoints
      createMarker: function(i, wp, nWps) {
        // Let's create a custom marker for the user's location (start)
        if (i === 0) {
          return L.marker(wp.latLng, {
            icon: L.icon({
              iconUrl: 'https://cdn-icons-png.flaticon.com/512/1004/1004313.png', // User location icon
              iconSize: [32, 32],
              iconAnchor: [16, 32],
              popupAnchor: [0, -32]
            })
          }).bindPopup("Vị trí của bạn");
        }
        // Destination marker is already handled by the Map's Marker
        return null;
      }
    }).addTo(map);

    routingControlRef.current = routingControl;

    return () => {
      if (routingControlRef.current) {
        try {
          map.removeControl(routingControlRef.current);
          routingControlRef.current = null;
        } catch (e) {
          console.error("Error cleaning up routing control:", e);
        }
      }
    };
  }, [map, source, destination]);

  return null;
}
