import React, { useEffect, useState } from "react";
import "../css/style.css";

function No_internet() {
  const [cnx, set_cnx] = useState(true);

  useEffect(() => {
    chkInternetStatus();
  });
  function chkInternetStatus() {
    if (navigator.onLine) {
      set_cnx(true);
    } else {
      set_cnx(false);
    }
  }

  return (
    <div
      style={{ display: !cnx ? "" : "none" }}
      className="h-screen w-screen fixed z-[1000] bg-white flex items-center justify-center"
    >
      <div className="w-full h-screen flex items-center justify-center">
        <div className="updating_card_internet w-full h-screen flex flex-col items-center justify-around ">
          <div>
            <h1 className="input-h text-center text-4xl">
              {" "}
              اوه !! يبدو ان هناك مشكلة مع الانترنت{" "}
            </h1>
            <img
              src="https://cdni.iconscout.com/illustration/premium/thumb/no-internet-connection-5521509-4610093.png"
              alt="No internet"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default No_internet;
