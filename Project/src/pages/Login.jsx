import React from "react";
import { useNavigate } from "react-router-dom";
import Input from "../component/Input";
import Intro from "../component/LoginPageComp/Intro";
import No_internet from "../component/No_internet";
import "../css/style.css";
import {
  Loggedin,
  auth,
  decryptData,
  encryptData,
  getDataUser,
  isitloggedin,
} from "../utils/utils";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

import { doc, getDoc } from "firebase/firestore";
import { useDispatch, useSelector } from "react-redux";
import TextTr from "../component/translation/TextTr";
import TextTrFixed from "../component/translation/TextTrFixed";
import { authh, db } from "../firbase-config";
import { DocObject, hadelSubmit } from "../utils/DataBaseInter";
import { whitetext } from "../utils/DesignColor";
import { onAuthStateChanged } from "firebase/auth";
import { CurrentDay, getCurrentTimeString } from "../utils/Informations";
import { ResetStore } from "../context/slices/generalinfoSlice";
import { Facname, uniname } from "../utils/FacData";
import { getLanguage } from "../utils/utils";
import build213Horizontal from "../Assets/BUILD_213_Brand_Assets/12-light-background-lockup.png";
import uniLogo from "../Assets/images/UniLogo.jpg";

function Login() {
  const infouser = getDataUser();
  const navigate = useNavigate();
  const [Username, setUsername] = useState("");
  const [Password, setPassword] = useState("");
  const Design = useSelector((state) => state.generalInfo.Design);

  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(authh, (user) => {
      if (user) {
        VerificationForEntrance(user);
      } else {
        auth("NotFound");
      }
    });

    return () => unsubscribe(); // cleanup
  }, []);

  const VerificationForEntrance = async (user) => {
    const storedUser = getDataUser();

    if (storedUser?.type && storedUser?.id) {
      auth("Found");
      Loggedin("LoggedIn");

      if (storedUser.type === "teacher") {
        navigate(`/teacher/${storedUser.id}`);
      } else if (storedUser.type === "student") {
        navigate(`/student/${storedUser.id}`);
      } else {
        auth("NotFound");
      }
    } else {
      auth("NotFound");
    }
  };

  useEffect(() => {
    VerificationForEntrance();
    // dispatch(resetState()); // optional reset context
  }, []);

  const [waitplease, setwaitplease] = useState(true);

  useEffect(() => {
    const l = getLanguage() || "ar";
    document.documentElement.setAttribute("dir", l === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", l);
  }, []);
  useEffect(() => {
    setTimeout(() => {
      dispatch(ResetStore());

      setwaitplease(false);
    }, 3500);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      // setswitch(2);
    }, 1000);
  }, []);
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
  const [cnx, set_cnx] = useState(true);

  const [system, setsystem] = useState("");
  const getsys = async () => {
    const docRef = doc(db, "Ctrl", "Kb8AScnVxHSQMpBu9igf");
    const docSnap = await getDoc(docRef);
    let res = DocObject(docSnap);

    setsystem(res);
  };
  useEffect(() => {
    getsys();
  }, []);
  function LoginHandler() {
    const trimmedUsername = Username.trim();
    const trimmedPassword = Password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      alert("Please enter both username and password.");
      return;
    }

    hadelSubmit(trimmedUsername, trimmedPassword)
      .then((user) => {
        if (!user || !user.found) {
          alert("Sorry! There is an issue right now. Please try later.");
          return;
        }

        const id = user.id;
        const typee = user.typee;

        // Token logic
        const sessionToken = "3d0f4d19-1c2e-4bc1-947e-70d95ed1b1111";
        localStorage.setItem("token", encryptData(sessionToken));

        // Redirection
        if (typee === "T") {
          navigate(`/teacher/${id}`);
        } else if (typee === "S") {
          navigate(`/student/${id}`);
        } else {
          alert("Unauthorized user type.");
        }
      })
      .catch((error) => {
        console.error("Error in hadelSubmit:", error);
        alert("Login failed. Please try again.");
      });
  }

  const [Show, setShow] = useState(0);

  const [current, setCurrent] = useState(0);

  const images = [
    "https://media.istockphoto.com/id/492198113/photo/setting-the-page-on-fire-with-some-hard-work.jpg?s=612x612&w=0&k=20&c=DhXAJmUwDL309H4J_YmydmSR8HjMGIB14fWlR14krtI=",
    "https://media.istockphoto.com/id/1353348897/photo/hands-of-medical-personnel-attending-the-seminar.jpg?s=612x612&w=0&k=20&c=hgJc_Rb2k6QXH2mRE8uXE9T_GiS9pJCjDJzoKfQCA0w=",
    "https://media.istockphoto.com/id/1471099146/photo/no-face-closeup-hand-young-adult-women-writing-note-for-study-and-work.jpg?s=170667a&w=0&k=20&c=rh-2OYTDxGXQHlOHVYcjxcNSWQ3_146ZRnS4jN22jqE=",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const features = [
    { title: "تسيير الطلبة", text: "تسجيل، متابعة، نتائج وغيابات" },
    { title: "الجدول الزمني", text: "جداول الأساتذة والهياكل" },
    { title: "الحصص والامتحانات", text: "تسجيل، متابعة وتقارير" },
    { title: "التربصات والمناقشات", text: "ملفات المناقشات والتربصات" },
  ];

  return (
    <div
      className="relative min-h-screen overflow-hidden text-slate-900"
      style={{
        background:
          "linear-gradient(135deg, #f8fafc 0%, #eef6f7 45%, #f4f6fb 100%)",
      }}
    >
      <No_internet cnx={cnx} />
      <Intro waitplease={waitplease} />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#4E944F]/10 blur-3xl" />
        <div className="absolute bottom-[-6rem] left-[-4rem] h-72 w-72 rounded-full bg-[#83BD75]/10 blur-3xl" />
      </div>

      {!waitplease && (
        <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6">
          <main className="grid flex-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">
            <section className="order-2 lg:order-1">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold text-[#3d7a3e] ring-1 ring-slate-200 shadow-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#83BD75]" />
                منصة تسيير ومتابعة الموارد البيداغوجية
              </span>
              <h1 className="mt-4 text-3xl font-black leading-[1.2] sm:text-4xl lg:text-[2.75rem] text-[#3d7a3e]">
                منصة التسيير البيداغوجي
              </h1>
              <p className="mt-2 text-xl font-extrabold text-[#3d7a3e] leading-tight">
                {uniname}
              </p>
              <p className="mt-1 text-base font-bold text-slate-600">{Facname}</p>
              <p className="mt-4 max-w-xl text-[13px] leading-6 text-slate-600">
                تسيير الطلبة، الأساتذة، الجداول الزمنية، الحصص، الامتحانات،
                المناقشات والتربصات — في مساحة عمل واحدة موحدة وسهلة الاستخدام.
              </p>

              <div className="mt-6 grid max-w-xl gap-3 sm:grid-cols-2">
                {features.map((f, i) => (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.05 }}
                    whileHover={{ y: -3 }}
                    className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm"
                  >
                    <p className="text-[12px] font-extrabold text-slate-800">
                      {f.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">
                      {f.text}
                    </p>
                  </motion.div>
                ))}
              </div>
            </section>

            <section className="order-1 lg:order-2">
              <div className="mx-auto w-full max-w-[28rem] overflow-hidden rounded-3xl border border-slate-200 bg-white/90 shadow-[0_24px_60px_-28px_rgba(26,58,92,0.35)] backdrop-blur-sm">
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-4 border-b border-slate-200 bg-gradient-to-b from-white to-slate-50/70">
                  <div className="flex items-center justify-center gap-2">
                    <img
                      src={uniLogo}
                      className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200 bg-white"
                    />
                    <img
                      src={build213Horizontal}
                      alt="BUILD 213"
                      className="h-8 w-auto object-contain opacity-90"
                    />
                  </div>
                  <p className="text-sm sm:text-base font-black text-[#3d7a3e] text-center leading-snug">
                    منصة التسيير البيداغوجي — {uniname} — {Facname}
                  </p>
                </div>

                <div className="relative h-28 w-full overflow-hidden">
                  {images.map((img, index) => (
                    <img
                      key={index}
                      src={img}
                      alt={`Slide ${index + 1}`}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                        index === current ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  ))}
                  <div className="absolute inset-0 bg-gradient-to-t from-white/90 to-transparent" />
                </div>

                <div className="px-5 py-5">
                  {Show === 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.35 }}
                      className="text-center"
                    >
                      <p className="text-base mb-1 text-slate-600">
                        <TextTrFixed text="Welcome to" />
                      </p>
                      <h2 className="text-lg font-extrabold mb-1 text-[#3d7a3e]">
                        منصة التسيير البيداغوجي
                      </h2>
                      <p className="text-sm text-slate-500 mb-5">
                        {uniname} — {Facname}
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShow(2)}
                        className="rounded-xl px-7 py-2.5 text-sm font-bold text-white shadow-md transition"
                        style={{
                          backgroundImage:
                            "linear-gradient(135deg, #4E944F 0%, #83BD75 100%)",
                        }}
                      >
                        <TextTr text="تسجيل الدخول" />
                      </motion.button>
                    </motion.div>
                  )}

                  {Show === 2 && (
                    <motion.div
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="flex flex-col gap-3">
                        <Input
                          className="my-1"
                          label="Username"
                          placeholder="..."
                          onChange={(v) => setUsername(v)}
                        />
                        <Input
                          className="my-1"
                          label="Password"
                          type="password"
                          placeholder="..."
                          onChange={(v) => setPassword(v)}
                        />
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={LoginHandler}
                          className="w-full rounded-xl py-2.5 text-sm font-bold text-white shadow-md transition"
                          style={{
                            backgroundImage:
                              "linear-gradient(135deg, #4E944F 0%, #83BD75 100%)",
                          }}
                        >
                          <TextTrFixed text="تسجيل الدخول" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setShow(0)}
                          className="ui-btn-ghost w-full justify-center"
                        >
                          رجوع
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-2 bg-slate-50/60">
                  <img
                    src={build213Horizontal}
                    alt="BUILD 213"
                    className="h-5 w-auto object-contain opacity-80"
                  />
                  <span className="text-[10px] text-slate-500">
                    <TextTrFixed text="by BUILD 213" />
                  </span>
                </div>
              </div>
            </section>
          </main>
        </div>
      )}
    </div>
  );
}

export default Login;