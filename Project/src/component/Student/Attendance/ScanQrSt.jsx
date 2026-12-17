import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  UpdatClasses,
  UpdatCurrentSem,
  UpdatCurrentStudentSchedule,
  UpdatCurrentUserInfo,
  UpdatLoading,
  UpdatTodaysStudentGradeSpecSecSessions,
} from "../../../context/slices/generalinfoSlice";
import {
  GetAllClasses,
  GetSessionById,
  GetTheScheduleForStd,
  GetTheUserById,
} from "../../../utils/DataBaseInter";
import {
  Loggedin,
  auth,
  getDataUser,
  getToken,
  isitloggedin,
} from "../../../utils/utils";
import {
  CurrentDay,
  NotEmptySession,
  getArabicDayName,
  getCurrentTimeString,
} from "../../../utils/Informations";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { authh, db } from "../../../firbase-config";
import { SessionsCollections } from "../../../utils/FireBaseFuncs";
import SessionHolderForList from "../Schedule/SessionHolderForList";
import Laoding from "../../Laoding";
import { onAuthStateChanged } from "firebase/auth";
import { gettheactdate } from "../../../utils/ActualDate";
function ScanQrSt() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const infouser = getDataUser();
  const string = useParams() ? useParams().id : undefined;
  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const Loading = useSelector((state) => state.generalInfo.Loading);
  const Design = useSelector((state) => state.generalInfo.Design);
  const TodaysStudentGradeSpecSecSessions = useSelector(
    (state) => state.generalInfo.TodaysStudentGradeSpecSecSessions
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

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
        console.log(situation.status === "LoggedIn");

        if (
          situation.status === "LoggedIn" &&
          getToken() === "3d0f4d19-1c2e-4bc1-947e-70d95ed1b1111" &&
          userData.type === "student"
        ) {
          console.log("✅ Access granted to student");

          // Only fetch if not already loaded
          if (!CurrentUserInfo?.id) {
            const userInfo = await GetTheUserById(firebaseUser.uid);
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

        await signOut(authh);
        navigate("/err");
        Loggedin("LoggedOut");
        auth("NotFound");
      }
    };

    verifyAndLoadUser();
  }, [firebaseUser]); // only run once Firebase auth is resolved

  //--------------------------

  const [CurrentSessionData, setCurrentSessionData] = useState({ id: "" });

  useEffect(() => {
    if (CurrentSessionData.id != "") {
      if (CurrentSessionData.online) {
        Loggedin("LoggedOut");
        auth("NotFound");
        x;
        navigate("/err");
      }
    }
  }, [CurrentSessionData]);
  const [searching, setsearching] = useState("searching");
  console.log(CurrentSessionData);
  useEffect(() => {
    let unsubscribe;

    if (string && string !== "") {
      const docRef = doc(db, SessionsCollections.id, string); // adjust collection name if needed

      unsubscribe = onSnapshot(docRef, (docSnap) => {
        dispatch(UpdatLoading(true));

        if (docSnap.exists()) {
          setsearching("found");
          setCurrentSessionData({ id: docSnap.id, ...docSnap.data() });
        } else {
          setsearching("undefined");
        }
        setTimeout(() => {
          dispatch(UpdatLoading(false));
        }, 1500);
      });
    }

    // Cleanup on unmount or string change
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [string]);
  console.log(CurrentSessionData);
  function CheckIfItsTheStudentSession() {
    if (CurrentSessionData.id != "") {
      if (CurrentSessionData.type == "COURS") {
        return (
          CurrentSessionData.grade == CurrentUserInfo.grade &&
          CurrentSessionData.speciality == CurrentUserInfo.speciality
        );
      } else {
        return (
          CurrentSessionData.grade == CurrentUserInfo.grade &&
          CurrentSessionData.speciality == CurrentUserInfo.speciality &&
          CurrentSessionData.section == CurrentUserInfo.section
        );
      }
    } else {
      return false;
    }
  }

  const CurrentStudentSchedule = useSelector(
    (state) => state.generalInfo.CurrentStudentSchedule
  );

  useEffect(() => {
    if (CurrentUserInfo.id != "") {
      console.log("first");
      GetTheScheduleForStd(
        CurrentUserInfo.grade,
        CurrentUserInfo.speciality,
        CurrentUserInfo.section,
        CurrentSem
      ).then((res) => {
        console.log(res);
        if (res) {
          dispatch(UpdatCurrentStudentSchedule(res));
        }
      });
    }
  }, [CurrentUserInfo.id]);
  // Get today's day name (e.g., 'monday')
  const today = CurrentDay;
  console.log(today);
  // Filter today's sessions
  console.log(CurrentStudentSchedule);
  const todaySessions = CurrentStudentSchedule.table
    ? CurrentStudentSchedule.table
        .filter(
          (e) =>
            e.day?.toLowerCase() === today.toLowerCase() && e.subjectid != ""
        )
        .map((slot) => ({
          ...slot,
          parentId: CurrentStudentSchedule.id, // Add parent schedule id
          grade: CurrentStudentSchedule.grade, // Add grade
          speciality: CurrentStudentSchedule.speciality, // Add speciality
          section: CurrentStudentSchedule.section, // Add section
        }))
    : [];

  console.log(todaySessions);

  const IsThisSessionNow = (time) => {
    if (!time) return false;
    const [startStr, endStr] = time.split("-").map((t) => t.trim());
    const pad = (n) => String(n).padStart(2, "0");
    const [sh, sm] = startStr.split(":").map(pad);
    const [eh, em] = endStr.split(":").map(pad);
    const start = `${sh}:${sm}`;
    const end = `${eh}:${em}`;
    const current = getCurrentTimeString();
    return current >= start && current <= end;
  };
  const currentSession = todaySessions.find((e) => IsThisSessionNow(e.time));
  console.log(currentSession);
  console.log(todaySessions);
  const upcomingSession = !currentSession
    ? todaySessions.find(
        (e) => getCurrentTimeString() < e.time.split("-")[0].trim()
      )
    : null;

  function InList() {
    return CurrentSessionData.attendance.find((e) => e.id == CurrentUserInfo.id)
      .present;
  }

  const AddToList = async (student) => {
    console.log("first");

    let find = CurrentSessionData;
    const docRef = doc(db, SessionsCollections.id, find.id);

    // ✅ Update Firestore
    await updateDoc(docRef, {
      attendance: find.attendance.map((e) =>
        e.id == student.id ? { ...e, present: true } : e
      ),
    });

    // ✅ Update context
    let oldobj = {
      ...find,
      attendance: find.attendance.map((e) =>
        e.id == student.id ? { ...e, present: true } : e
      ),
    };

    let list = TodaysStudentGradeSpecSecSessions.filter((e) => e.id != find.id);
    list = list.concat(oldobj);

    dispatch(UpdatTodaysStudentGradeSpecSecSessions(list));
  };

  const renderSession = (session, label) => (
    <div className="flex flex-col gap-1 text-xs border rounded p-2 my-2">
      <h2 className="text-xl text-right font-bold text-gray-700 mb-6 border-b pb-2 border-gray-300">
        {label}
      </h2>
      <SessionHolderForList session={session} />
    </div>
  );

  function IsItLate() {
    //--------------------
    return IsThisSessionNow(CurrentSessionData.time);
  }
  return (
    <div
      className="relative  w-screen h-screen overflow-auto hide-scrollbar p-4 text-right space-y-4"
      dir="rtl"
    >
      {Loading && (
        <div className="fixed z-[100] w-full h-full">
          <Laoding />
        </div>
      )}

      {searching === "searching" && (
        <div className="text-blue-600 font-semibold">جاري البحث...</div>
      )}

      {(searching === "undefined" ||
        (searching === "found" && !CheckIfItsTheStudentSession())) && (
        <div className="bg-red-100 p-4 rounded shadow text-red-700 space-y-2">
          <p>
            فشل التحقق.هذا الرمز غير صالح او غير مخصص لك. الرجاء التوجه إلى
            القاعة الصحيحة ومسح الرمز.
          </p>
          {currentSession ? (
            renderSession(currentSession, "الحصة الحالية")
          ) : upcomingSession ? (
            renderSession(upcomingSession, "الحصة القادمة")
          ) : (
            <p className="text-gray-500">لا توجد حصص قادمة اليوم.</p>
          )}
          <button
            className="mb-4 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded text-sm"
            onClick={() => navigate("/student/" + CurrentUserInfo.id)}
          >
            الرجوع إلى الصفحة الرئيسية
          </button>
        </div>
      )}

      {searching === "found" && CheckIfItsTheStudentSession() && (
        <div className="bg-green-100 p-4 rounded shadow text-green-800 space-y-2">
          <button
            className="mb-4 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded text-sm"
            onClick={() => navigate("/student/" + CurrentUserInfo.id)}
          >
            الرجوع إلى الصفحة الرئيسية
          </button>
          {CurrentSessionData &&
            renderSession(CurrentSessionData, "الحصة الحالية")}
          {IsItLate() ? (
            InList() ? (
              <p>تم تسجيل حضورك .</p>
            ) : (
              <button
                onClick={() => AddToList()}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                تسجيل الحضور
              </button>
            )
          ) : (
            <p className="text-red-700">عذراً، هذه الحصة قد انتهت.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default ScanQrSt;
