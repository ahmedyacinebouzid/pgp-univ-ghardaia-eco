import TextTrFixed from "../../translation/TextTrFixed";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { IoClose } from "react-icons/io5"; // for the X button
import { UpdatIntroductionDone } from "../../../context/slices/generalinfoSlice";
import Quran from "../../MainPageComp/Parts/Quran";

function WelcomeMessage() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const IntroductionDone = useSelector(
    (state) => state.generalInfo.IntroductionDone
  );
  const Design = useSelector((state) => state.generalInfo.Design);

  const fullName =
    (CurrentUserInfo.lastnameAR || "") +
    " " +
    (CurrentUserInfo.firstnameAR || "");

  const message = `مرحباً ${fullName.trim() || "بك"}`;

  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
      },
    },
  };

  const letterVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="h-full relative items-center justify-center">
      {!IntroductionDone && (
        <div className="flex absolute z-10 h-full w-full justify-center items-center bg-gradient-to-br from-amber-200 via-yellow-50 to-amber-200 p-4 rounded-[0.5rem]">
          <button
            onClick={() => dispatch(UpdatIntroductionDone(true))}
            className="absolute top-2 left-2 text-red-500 hover:text-red-700 text-3xl"
            aria-label="Close"
          >
            <IoClose />
          </button>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="text-center text-3xl text-red-400 md:text-5xl font-bold leading-relaxed"
          >
            <span><TextTrFixed text="اللهم" /></span> <span><TextTrFixed text="صل" /></span> <span><TextTrFixed text="وسلم" /></span>{" "}
            <span><TextTrFixed text="على سيدنا محمد ﷺ" /></span>
          </motion.div>
        </div>
      )}
      {IntroductionDone && (
        <div className="w-full h-full flex flex-col items-center justify-center ">
          <Quran />
          <div className="w-full h-[75vh] flex flex-col items-center justify-center ">
            <motion.h1
              className="text-2xl md:text-3xl font-bold text-center"
              style={{ color: Design?.primaryColor || "#6366f1" }}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {message.split("").map((char, index) => (
                <motion.span key={index} variants={letterVariants}>
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </motion.h1>
          </div>
        </div>
      )}
    </div>
  );
}

export default WelcomeMessage;