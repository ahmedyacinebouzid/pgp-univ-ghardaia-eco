import React from "react";
import { DesignColor, whitetext } from "../utils/DesignColor";

function ListButton({ showlist, setshowlist }) {
  return (
    <button
      onClick={() => setshowlist(!showlist)}
      style={{
        backgroundColor: DesignColor,
        color: whitetext,
        display: window.innerWidth < 600 ? "" : "none",
      }}
      className="w-full mb-4 p-2 rounded-[0.5rem] text-center   "
    >
      {showlist ? "Go back" : " Show list"}
    </button>
  );
}

export default ListButton;
