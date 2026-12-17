import { useDispatch, useSelector } from "react-redux";

import "../App.css";

import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";
import Laoding from "../component/Laoding";

import { useEffect, useState } from "react";
import No_internet from "../component/No_internet";
import {
  UpdatCurrentSem,
  UpdatCurrentUserInfo,
  UpdatDesign,
  UpdatShwoUsers,
  UpdatOpenPagesLang,
} from "../context/slices/generalinfoSlice";
import "../css/style.css";
import "../css/tailwind.css";

import { getPrimColor } from "../utils/DesignColor";
import {
  Loggedin,
  auth,
  getDataUser,
  getToken,
  isitloggedin,
  getLanguage,
  setLanguage,
} from "../utils/utils";
import { GiHamburgerMenu } from "react-icons/gi";

import { useNavigate, useParams } from "react-router-dom";
import StudentSideBar from "../component/MainPageComp/Parts/StudentSideBar";
import Settings from "../component/Settings/Settings";
import CurrentSession from "../component/Student/Schedule/CurrentSession";
import RegisteredSessions from "../component/Student/Schedule/RegisteredSessions";
import Schedule from "../component/Student/Schedule/Schedule";
import TodaySesssions from "../component/Student/Schedule/TodaySesssions";
import WelcomeMessage from "../component/Teacher/FirstPage/WelcomeMessage";
import { GetTheUserById, GetTheUserByUID } from "../utils/DataBaseInter";
import Profile from "../component/Student/Profile/Profile";
import { authh, db } from "../firbase-config";
import { onAuthStateChanged, signOut } from "firebase/auth";
import MobileQrScanner from "../component/QRscanner/MobileQrScanner";
import ExamsSchedule from "../component/Student/Exams/ExamsSchedule";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { gettheactdate } from "../utils/ActualDate";
import { registerPushToken, requestNotificationPermission } from "../utils/pushNotifications";function StudentMainPage() {
  const navigate = useNavigate();
  const Loading = useSelector((state) => state.generalInfo.Loading);
  const ShwoUser = useSelector((state) => state.generalInfo.ShwoUser);

  const dispatch = useDispatch();
  const infouser = getDataUser();
  const { id } = useParams();

  useEffect(() => {
    registerPushToken();
  }, []);
  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const [firebaseUser, setFirebaseUser] = useState(null);

  // 1. Wait for Firebase to confirm auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(authh, (user) => {
      if (user) {
        setFirebaseUser(user); // set the user for further use
      } else {
        // Not logged in at all
        Loggedin("LoggedOut");
        auth("NotFound");
        navigate("/err");
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Verify token and type AFTER Firebase confirms
  useEffect(() => {
    const verifyAndLoadUser = async () => {
      try {
        if (!firebaseUser) return;

        const situation = isitloggedin();
        const userData = getDataUser();

        if (
          situation.status === "LoggedIn" &&
          getToken() === "3d0f4d19-1c2e-4bc1-947e-70d95ed1b1111" &&
          userData.type === "student"
        ) {
          console.log("✅ Access granted to student");

          // Only fetch if not already loaded
          if (!CurrentUserInfo?.id) {
            const userInfo = await GetTheUserByUID(firebaseUser.uid);
            if (userInfo) {
              dispatch(UpdatCurrentUserInfo(userInfo));
            } else {
              throw new Error("Student not found in DB");
            }
          }
        } else {
          throw new Error("Invalid session or user type");
        }
      } catch (err) {
        console.error("❌ Auth/session error:", err.message);
        Loggedin("LoggedOut");
        auth("NotFound");
        await signOut(authh);
        navigate("/err");
      }
    };

    verifyAndLoadUser();
  }, [firebaseUser]); // only run once Firebase auth is resolved

  const [Show, setShow] = useState(0);

  //---------- DesignHandling

  const Design = useSelector((state) => state.generalInfo.Design);
  useEffect(() => {
    let color = getPrimColor();
    if (color != null) {
      dispatch(UpdatDesign({ ...Design, primaryColor: color }));
    }
  }, []);

  useEffect(() => {
    if (ShwoUser == "firstpage") {
      dispatch(UpdatShwoUsers("firstpage"));
    }
  }, []);
  const [ShowSideBar, setShowSideBar] = useState(true);

  const [Theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );
  const [EyeAid, setEyeAid] = useState(
    () => localStorage.getItem("eyeAid") === "on"
  );
  const [Lang, setLang] = useState(() => getLanguage() || "ar");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", Theme);
    localStorage.setItem("theme", Theme);
  }, [Theme]);
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-eye-aid",
      EyeAid ? "on" : "off"
    );
    localStorage.setItem("eyeAid", EyeAid ? "on" : "off");
  }, [EyeAid]);

  useEffect(() => {
    setLanguage(Lang);
    dispatch(UpdatOpenPagesLang(Lang));
    document.documentElement.setAttribute("dir", Lang === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", Lang);
  }, [Lang]);

  const isMobile = window.innerWidth < 600;

  useEffect(() => {
    if (window.innerWidth > 600 && ShowSideBar) {
      setShowSideBar(false);
    }
    if (window.innerWidth <= 600 && !ShowSideBar) {
      setShowSideBar(true);
    }
  }, [window.innerWidth]);

  useEffect(() => {
    const fetchCurrentSem = async () => {
      try {
        const today = gettheactdate();

        // ---- localStorage values
        const localSem = localStorage.getItem("currentSem");
        const localDate = localStorage.getItem("currentSemDate");
        console.log(localSem);
        // ✅ If same date → use localStorage
        if (localSem && localDate === today) {
          console.log("we using local");
          dispatch(UpdatCurrentSem(localSem));
          return;
        }

        // ❌ Otherwise → fetch from DB
        const systemDocRef = doc(db, "SystemData", "current");
        const systemDocSnap = await getDoc(systemDocRef);

        if (systemDocSnap.exists()) {
          console.log("use database");

          const data = systemDocSnap.data();
          const sem = data.sem || "s1";

          // update redux
          dispatch(UpdatCurrentSem(sem));

          // update localStorage
          localStorage.setItem("currentSem", sem);
          localStorage.setItem("currentSemDate", today);
        } else {
          // ---- create default doc
          const defaultSem = "s1";
          console.log("use defgault");

          // await setDoc(systemDocRef, {
          //   sem: defaultSem,
          //   createdAt: new Date(),
          //   updatedAt: new Date(),
          // });

          dispatch(UpdatCurrentSem(defaultSem));

          localStorage.setItem("currentSem", defaultSem);
          localStorage.setItem("currentSemDate", today);
        }
      } catch (error) {
        console.error("Error fetching SystemData:", error);
      }
    };

    fetchCurrentSem();
  }, [dispatch]);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <No_internet />
      {/* Mobile top bar */}
      <div className="topbar-surface lg:hidden fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-2 px-3 py-2 bg-white/95 backdrop-blur-xl border-b border-slate-200/80">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSideBar(true)}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white shadow-sm active:scale-95 transition"
            style={{ background: "#4E944F" }}
            aria-label="Open menu"
          >
            <GiHamburgerMenu size={16} />
            <span>Menu</span>
          </button>
          <button
            type="button"
            onClick={() => setEyeAid((v) => !v)}
            className={`inline-flex items-center justify-center rounded-lg px-2 py-1.5 text-sm shadow-sm border ${
              EyeAid
                ? "bg-orange-200 text-orange-950 border-orange-300"
                : "bg-slate-100 text-slate-700 border-slate-200"
            }`}
            aria-label="Eye comfort mode"
          >
            👁️
          </button>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            className={`inline-flex items-center justify-center rounded-lg px-2 py-1.5 text-sm shadow-sm border ${
              Theme === "dark"
                ? "bg-slate-700 text-slate-100 border-slate-600"
                : "bg-amber-300 text-amber-950 border-amber-200"
            }`}
            aria-label="Toggle theme"
          >
            {Theme === "dark" ? "🌙" : "☀️"}
          </button>
          <button
            type="button"
            onClick={() =>
              setLang((l) => (l === "ar" ? "fr" : l === "fr" ? "en" : "ar"))
            }
            className="inline-flex items-center justify-center rounded-lg px-2 py-1.5 text-sm shadow-sm border bg-slate-100 text-slate-700 border-slate-200"
            aria-label="Language"
          >
            🌐 <span className="ml-1 text-xs">{Lang.toUpperCase()}</span>
          </button>
        </div>
      </div>

      {/* <button
        onClick={() => requestNotificationPermission()}
        style={{ position: "fixed", bottom: 12, right: 12, zIndex: 9999 }}
        className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs"
      >
        Enable notifications
      </button> */}

      {Loading && (
        <div className="fixed z-[100] w-full h-full">
          <Laoding />
        </div>
      )}

      <div className="w-full h-full lg:flex items-start  ">
        {/* Toggle Sidebar Button for Mobile */}
        {isMobile && !ShowSideBar && (
          <div className="p-2">
            <button
              onClick={() => setShowSideBar(true)}
              style={{
                backgroundColor: Design.primaryColor,
                color: "#ffffff",
              }}
              className="flex items-center justify-end gap-2 px-4 py-2 h-[5vh] rounded-lg shadow-lg transition-all duration-200"
            >
              <GiHamburgerMenu />
            </button>
          </div>
        )}

        {/* Sidebar */}
        {(window.innerWidth > 600 || ShowSideBar) && (
          <div className="w-full lg:w-1/4 h-screen lg:h-full shrink-0">
            <StudentSideBar setShowSideBar={(v) => setShowSideBar(v)} />
          </div>
        )}

        {/* Main Content */}
        {(window.innerWidth > 600 || !ShowSideBar) && (
          <div className="lg:w-3/4 w-full h-[90vh] lg:h-screen flex flex-col gap-2 p-1">
            <div className="hidden lg:flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEyeAid((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm transition border ${
                  EyeAid
                    ? "bg-orange-200 text-orange-950 border-orange-300"
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                👁️ Eye comfort
              </button>
              <button
                type="button"
                onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm transition ${
                  Theme === "dark"
                    ? "bg-slate-700 text-slate-100 border border-slate-600"
                    : "bg-amber-300 text-amber-950 border border-amber-200"
                }`}
              >
                {Theme === "dark" ? "🌙 Dark" : "☀️ Light"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setLang((l) => (l === "ar" ? "fr" : l === "fr" ? "en" : "ar"))
                }
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm transition border bg-slate-100 text-slate-700 border-slate-200"
              >
                🌐 {Lang.toUpperCase()}
              </button>
            </div>
            <div className="admin-surface flex-1 min-h-0 rounded-2xl bg-white border border-slate-200/80 overflow-auto hide-scrollbar p-4">
            {ShwoUser == "firstpage" && <WelcomeMessage />}
            {ShwoUser == "schedule" && <Schedule />}
            {ShwoUser == "TodaySessions" && <TodaySesssions />}
            {ShwoUser == "CurrentSession" && <CurrentSession />}
            {/* {ShwoUser == "registeredsession" && <RegisteredSessions />} */}
            {ShwoUser == "profile" && <Profile />}
            {ShwoUser == "Examsschedule" && <ExamsSchedule />}

            {/* {ShwoUser == "scanning" && <MobileQrScanner />} */}
            {ShwoUser == "settings" && <Settings />}
          </div>
          </div>
        )}

        {/* Mobile overlay backdrop */}
        {window.innerWidth < 1024 && ShowSideBar && (
          <div
            className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
            onClick={() => setShowSideBar(false)}
          />
        )}
      </div>
    </div>
  );
}

export default StudentMainPage;
