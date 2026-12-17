import { motion } from "framer-motion";
import React from "react";
import "../css/style.css";
function Background() {
  return (
    <motion.div
      style={{ zIndex: -100 }}
      className="w-full absolute top-0 right-0 left-0 bottom-0 px-0 flex items-center justify-center"
    >
      <div
        style={{
          zIndex: 5,
          borderRadius: "0",
          opacity: 0.2,
          position: "fixed",
        }}
        className="w-full h-full MainPageBox2"
      ></div>
      <motion.img
        src="https://cdn.midjourney.com/b70db6e6-3769-40fd-919d-d4d2f2ac3c53/0_3.png"
        className="w-full h-full absolute inset-0 object-cover"
      />
    </motion.div>
  );
}

export default Background;
