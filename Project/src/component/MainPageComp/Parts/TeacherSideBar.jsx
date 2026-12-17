import { motion } from "framer-motion";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { FiLogOut } from "react-icons/fi";
import { PiChalkboardTeacherBold } from "react-icons/pi";
import { MdOutlineEventAvailable, MdOutlineSchedule } from "react-icons/md";
import { BsFillCalendar2WeekFill } from "react-icons/bs";
import { CgProfile } from "react-icons/cg";
import { RiSettings5Line } from "react-icons/ri";
import { LuLayoutDashboard } from "react-icons/lu";

import { useDispatch, useSelector } from "react-redux";
import {
  UpdatLoading,
  UpdatShwoUsers,
} from "../../../context/slices/generalinfoSlice";
import "../../../css/style.css";
import "../../../css/tailwind.css";
import TextTrFixed from "../../translation/TextTrFixed";
import { Loggedin } from "../../../utils/utils";
import { signOut } from "firebase/auth";
import { authh } from "../../../firbase-config";
import { Facname, uniname } from "../../../utils/FacData";
import uniLogo from "../../../Assets/images/UniLogo.jpg";
import brandWhite from "../../../Assets/BUILD_213_Brand_Assets/06-app-icon-dark.png";
import {
  FaChartBar,
  FaDatabase,
  FaFileAlt,
  FaGraduationCap,
  FaHardHat,
  FaPen,
  FaBookOpen,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaClipboardList,
  FaCogs,
  FaSchool,
  FaComments,
} from "react-icons/fa";
function TeacherSideBar({ setShowSideBar }) {
  const dispatch = useDispatch();
  const ShwoUser = useSelector((state) => state.generalInfo.ShwoUser);
  const Design = useSelector((state) => state.generalInfo.Design);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const BtnCollection = [
    { icon: LuLayoutDashboard, name: "الرئيسية", value: "firstpage" },
    { icon: PiChalkboardTeacherBold, name: "الحصة الحالية", value: "CurrentSession" },
    { icon: MdOutlineEventAvailable, name: "حصص اليوم", value: "TodaySessions" },
    { icon: MdOutlineSchedule, name: "الجدول الزمني", value: "schedule" },
    { icon: MdOutlineSchedule, name: "الجدول الزمني للاختبارات", value: "Examsschedule" },
    { icon: MdOutlineSchedule, name: "الجدول الزمني للامتحانات الاستدراكية", value: "ratt" },
    { icon: MdOutlineSchedule, name: "الجدول الزمني للاختبارات التعويضية", value: "extrexam" },
    { icon: BsFillCalendar2WeekFill, name: "الحصص المسجلة", value: "registeredsession" },
    { icon: FaComments, name: "المراسلة", value: "messenger" },


    { icon: CgProfile, name: "الملف الشخصي", value: "profile" },
    { icon: RiSettings5Line, name: "الإعدادات", value: "settings" },
  ];

  const logout = async () => {
    try {
      await signOut(authh);
      Loggedin("LoggedOut");
      localStorage.clear();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  useEffect(() => {
    const h1 = document.querySelector("h1");
    if (h1) {
      h1.textContent = t(h1.innerText);
    }
  }, [t, i18n.language]);

  function HandlClick(val) {
    if (window.innerWidth < 600) {
      setShowSideBar(false);
    }
    if (ShwoUser !== val) {
      dispatch(UpdatLoading(true));
      dispatch(UpdatShwoUsers(val));
      setTimeout(() => {
        dispatch(UpdatLoading(false));
      }, 500);
    }
  }

  return (
    <aside
      className="relative w-full h-full flex flex-col overflow-hidden text-white rounded-2xl border border-white/10 shadow-xl transition-all duration-300"
      style={{
        backgroundImage:
          "radial-gradient(700px 300px at 100% 0%, rgba(255,255,255,0.10), transparent 60%), radial-gradient(600px 320px at 0% 100%, rgba(0,0,0,0.12), transparent 60%), linear-gradient(160deg, #4E944F 0%, #3d7a3e 55%, #4E944F 100%)",
        padding: "8px",
      }}
    >
      <button
        type="button"
        onClick={() => setShowSideBar(false)}
        className="lg:hidden mb-1.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/15 px-2 py-1.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25 active:scale-[0.99]"
        aria-label="Close menu"
      >
        <span>✕</span>
        <span>
          <TextTrFixed text="Close" />
        </span>
      </button>

      <div className="flex items-center pb-2 mb-2 border-b border-white/15 gap-2">
        <img
          src={uniLogo}
          alt="University logo"
          className="shrink-0 rounded-lg object-cover bg-white/95 ring-1 ring-white/20 h-9 w-9"
        />
        <div className="flex-1 min-w-0">
          <h2 className="text-[12px] font-extrabold leading-tight truncate">
            منصة التسيير البيداغوجي
          </h2>
          <p className="text-[10px] text-white/70 truncate">{uniname}</p>
          <p className="text-[10px] text-white/70 truncate">{Facname}</p>
        </div>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto px-0.5">
        <div className="space-y-0.5">
          {BtnCollection.map((btn) => {
            const Icon = btn.icon;
            const isActive = ShwoUser === btn.value;
            return (
              <motion.button
                key={btn.value}
                type="button"
                onClick={() => HandlClick(btn.value)}
                whileTap={{ scale: 0.98 }}
                className={`group relative w-full flex items-center rounded-lg py-1.5 text-[13px] font-semibold transition-all duration-200 ${
                  isActive ? "text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
                style={
                  isActive
                    ? { background: "rgba(255,255,255,0.18)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)" }
                    : undefined
                }
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/5 group-hover:bg-white/10">
                  <Icon size={16} style={{ color: isActive ? "#ffffff" : "rgba(255,255,255,0.85)" }} />
                </span>
                <span className="flex-1 text-start leading-snug truncate ml-2">
                  <TextTrFixed text={btn.name} />
                </span>
                {isActive && <span className="h-1.5 w-1.5 rounded-full bg-white/90" />}
              </motion.button>
            );
          })}
        </div>
      </nav>

      <div className="mt-2 pt-2 border-t border-white/15 shrink-0">
        <motion.button
          onClick={logout}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center rounded-lg border border-white/15 bg-white/10 px-2 py-1.5 text-xs font-semibold text-white/90 transition hover:bg-white/20 hover:text-white gap-1.5"
        >
          <span>
            <TextTrFixed text="Logout" />
          </span>
          <FiLogOut className="text-base" />
        </motion.button>

        <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
          <img
            src={brandWhite}
            alt="BUILD 213"
            className="h-5 w-auto object-contain opacity-90"
            title="BUILD 213"
          />
          <span className="text-[9px] tracking-wide text-white/60">BUILD 213</span>
        </div>
      </div>
    </aside>
  );
}

export default TeacherSideBar;
