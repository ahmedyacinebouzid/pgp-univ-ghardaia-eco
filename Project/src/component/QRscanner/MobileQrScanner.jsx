import React, { useState, useEffect } from "react";
import { QrReader } from "react-qr-reader";

function QRScannerMobile() {
  const [scannedUrl, setScannedUrl] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setIsMobile(/Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(ua));
  }, []);

  const handleScan = (data) => {
    if (data) {
      setScannedUrl(data);
      window.open(data, "_blank");
    }
  };

  const handleError = (err) => {
    console.error(err);
  };

  if (!isMobile) return null;

  return (
    <div className="flex flex-col items-center justify-center p-4 w-full h-full bg-red-600">
      <h2 className="text-black font-semibold mb-2">
        امسح رمز الاستجابة السريعة
      </h2>
      <QrReader
        onResult={(result, error) => {
          if (!!result) handleScan(result?.text);
          if (!!error) handleError(error);
        }}
        constraints={{ facingMode: "environment" }}
        style={{ width: "100%" }}
      />
      {scannedUrl && (
        <p className="text-black mt-2 break-all">تم مسح: {scannedUrl}</p>
      )}
    </div>
  );
}

export default QRScannerMobile;
