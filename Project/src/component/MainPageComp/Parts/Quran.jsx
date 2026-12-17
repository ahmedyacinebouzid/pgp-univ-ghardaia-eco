import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";

function Quran() {
  // Array of objects with separated verse and reference
  const verses = [
    {
      verse: "وَقُلْ رَبِّ زِدْنِي عِلْمًا",
      ref: "سورة طه (20:114)",
    },
    {
      verse:
        "وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ وَرَسُولُهُ وَالْمُؤْمِنُونَ",
      ref: "سورة التوبة (9:105)",
    },
    {
      verse: "إِنَّمَا يَخْشَى اللَّـهَ مِنْ عِبَادِهِ الْعُلَمَاءُ",
      ref: "سورة فاطر (35:28)",
    },
    {
      verse:
        "وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّـهَ لَمَعَ الْمُحْسِنِينَ",
      ref: "سورة العنكبوت (29:69)",
    },
    {
      verse: "فَصْبِرْ صَبْرًا جَمِيلًا",
      ref: "سورة المعارج (70:5)",
    },
    {
      verse: "لَا يُكَلِّفُ اللَّـهُ نَفْسًا إِلَّا وُسْعَهَا",
      ref: "سورة البقرة (2:286)",
    },
    {
      verse: "وَمَا تَفْعَلُوا مِنْ خَيْرٍ فَإِنَّ اللَّـهَ بِهِ عَلِيمٌ",
      ref: "سورة البقرة (2:215)",
    },
    {
      verse: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
      ref: "سورة الشرح (94:6)",
    },
  ];

  const getRandomVerse = () =>
    verses[Math.floor(Math.random() * verses.length)];

  const [currentVerse, setCurrentVerse] = useState(getRandomVerse());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentVerse(getRandomVerse());
    }, 30000); // Change every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const Design = useSelector((state) => state.generalInfo.Design);

  return (
    <div
      style={{ backgroundColor: Design.primaryColor, color: "white" }}
      className="h-[25vh] w-full bg-black text-white flex flex-col justify-center items-center text-center p-4 rounded-[0.5rem] shadow-lg"
    >
      <h1 className="text-2xl border-b mb-4">
        بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ
      </h1>

      <motion.p
        key={currentVerse.verse} // Use verse text as key to animate change
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="text-xl font-medium"
      >
        {currentVerse.verse}
      </motion.p>

      <motion.p
        key={currentVerse.ref}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="mt-2 text-sm italic"
      >
        {currentVerse.ref}
      </motion.p>
    </div>
  );
}

export default Quran;
