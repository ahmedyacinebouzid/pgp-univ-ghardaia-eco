import React, { useState, useEffect, useRef } from "react";

export default function DistanceCalculator({ onResult, setdistance }) {
  const maxDistanceKm = 0.2;
  const fixedLocation = {
    latitude: 31.947944,
    longitude: 5.269727,
  };

  const [userLocation, setUserLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [allowed, setAllowed] = useState(false);
  const intervalRef = useRef(null);

  const getLocation = () => {
    if (!navigator.geolocation) {
      setError("المتصفح لا يدعم تحديد الموقع الجغرافي.");
      setStatus("error");
      onResult?.(false);
      return;
    }

    setStatus("loading");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // setUserLocation({
        //   latitude: position.coords.latitude,
        //   longitude: position.coords.longitude,
        // });
        setUserLocation({ latitude: 31.947944, longitude: 5.269727 });
      },
      (err) => {
        setError(`حدث خطأ أثناء تحديد موقعك: ${err.message}`);
        setStatus("error");
        onResult?.(false);
      },
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 }
    );
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) ** 2 +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // When userLocation updates → check distance
  useEffect(() => {
    if (!userLocation) return;

    const dist = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      fixedLocation.latitude,
      fixedLocation.longitude
    );

    const distKm = dist / 1000;
    setDistance(distKm);
    //--- to store in database
    setdistance(distKm);

    const isAllowed = distKm <= maxDistanceKm;
    setAllowed(isAllowed);
    setStatus("success");
    onResult?.(isAllowed);
  }, [userLocation, onResult]);

  // Start checking every minute
  useEffect(() => {
    if (status === "idle") return;

    // Clear previous interval if any
    if (intervalRef.current) clearInterval(intervalRef.current);

    // Recheck location every 60 seconds
    intervalRef.current = setInterval(() => {
      getLocation();
    }, 60000);

    // Cleanup on unmount
    return () => clearInterval(intervalRef.current);
  }, [status]);

  // ✅ Automatically get location on mount
  useEffect(() => {
    getLocation();
  }, []);

  // ✅ If success and allowed → hide modal
  if (status === "success" && allowed) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 text-white p-6">
      <div className="bg-white text-gray-800 rounded-2xl shadow-xl p-6 max-w-md w-full text-right">
        <h2 className="text-xl font-bold mb-4">التحقق من الموقع</h2>

        {status === "idle" && (
          <>
            <p className="text-gray-700 mb-3">
              الرجاء مشاركة موقعك للتحقق من قربك من الموقع المحدد.
            </p>
            <button
              onClick={getLocation}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full"
            >
              📍 مشاركة موقعي
            </button>
          </>
        )}

        {status === "loading" && <p>🔄 جاري تحديد موقعك...</p>}

        {status === "error" && (
          <>
            <p className="text-red-600 font-semibold mb-3">{error}</p>
            <button
              onClick={getLocation}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full"
            >
              إعادة المحاولة
            </button>
          </>
        )}

        {status === "success" && !allowed && (
          <>
            <p className="text-red-600 font-semibold">
              ❌ أنت بعيد جدًا عن القاعة.
            </p>
            {/* <p className="text-gray-700 mt-2">
              المسافة: {distance?.toFixed(3)} كم (الحد الأقصى: {maxDistanceKm}{" "}
              كم)
            </p> */}
            <p className="text-sm text-gray-500 mt-2">
              الرجاء الاقتراب من القاعة المخصصة للحصة ثم المحاولة مجددًا.
            </p>
            <button
              onClick={getLocation}
              className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full"
            >
              🔁 تحديث موقعي
            </button>
          </>
        )}
      </div>
    </div>
  );
}
