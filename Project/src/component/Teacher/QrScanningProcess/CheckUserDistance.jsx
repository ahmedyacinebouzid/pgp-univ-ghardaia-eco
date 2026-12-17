import React, { useEffect, useState } from "react";

// 🔹 دالة حساب المسافة بالكيلومتر
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // نصف قطر الأرض بالكيلومتر
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // المسافة بالكيلومتر
}

export default function CheckUserDistanceArabic({
  // 📍 الموقع الثابت (مثلاً: جامعة قاصدي مرباح - قسم العلوم الإنسانية)
  target = { lat: 31.947944, lon: 5.269727 },
  maxDistanceKm = 0.2, // الحد الأقصى المسموح بالكيلومتر
  onResult,
}) {
  const [status, setStatus] = useState("loading");
  const [distance, setDistance] = useState(null);
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("المتصفح لا يدعم تحديد الموقع الجغرافي.");
      setStatus("error");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLon = position.coords.longitude;

        const dist = getDistanceFromLatLonInKm(
          userLat,
          userLon,
          Number(target.lat),
          Number(target.lon)
        );

        console.log("📍 المستخدم:", userLat, userLon);
        console.log("🎯 الهدف:", target.lat, target.lon);
        console.log("📏 المسافة:", dist);

        setDistance(dist);
        const isAllowed = dist <= maxDistanceKm;
        setAllowed(isAllowed);
        setStatus("success");
        onResult?.(isAllowed);
      },
      (err) => {
        console.error("❌ خطأ في تحديد الموقع:", err);
        setError(
          "حدث خطأ أثناء تحديد موقعك. الرجاء السماح بالوصول إلى الموقع."
        );
        setStatus("error");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [target, maxDistanceKm, onResult]);

  // ✅ إذا تحقق الموقع بنجاح وكان المستخدم داخل النطاق، لا نعرض شيئًا
  if (status === "success" && allowed) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 text-white p-6">
      <div className="bg-white text-gray-800 rounded-2xl shadow-xl p-6 max-w-md w-full text-right">
        <h2 className="text-xl font-bold mb-3">التحقق من الموقع</h2>

        {status === "loading" && <p>جاري التحقق من موقعك...</p>}

        {status === "error" && (
          <p className="text-red-600 font-semibold">{error}</p>
        )}

        {status === "success" && !allowed && (
          <>
            <p className="text-red-600 font-semibold">
              أنت بعيد جدًا عن الموقع المسموح به.
            </p>
            <p className="text-gray-700">
              المسافة: {distance?.toFixed(3)} كم (الحد الأقصى: {maxDistanceKm}{" "}
              كم)
            </p>
          </>
        )}
      </div>
    </div>
  );
}
