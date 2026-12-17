import { motion } from "framer-motion";
import React from "react";
import "../../css/style.css";
import "../../css/tailwind.css";
import { DesignColor } from "../../utils/DesignColor";
import UniLogo from "../../Assets/images/UniLogo.jpg";

function Intro(prop) {
  // console.log(prop.waitplease || !prop.ConnectedDB)       <Decoration />

  return (
    <div
      style={{
        display: prop.waitplease ? "" : "none",
        backgroundColor: "white",
      }}
      className="flex flex-col items-center justify-center  n w-screen h-screen relative"
    >
      <motion.div
        animate={{
          translateY: [0, -50],
          opacity: [1, 0],
          transition: { duration: 1, delay: 2.5 },
        }}
        className="flex flex-col items-center justify-center px-10 h-full w-full  "
      >
        <div className=" w-[25rem] h-[5rem] overflow-hidden flex flex-col items-center justify-center ">
          /*{" "}
          <img className="w-full h-full object-contain " src={UniLogo} alt="" />{" "}
          */
        </div>
      </motion.div>
    </div>
  );
}

export default Intro;
