import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatCurrentStudentSchedule,
  UpdatExtraSessionShotCutList,
  UpdatTodaysStudentGradeSpecSecSessions,
} from "../../../context/slices/generalinfoSlice";
import {
  GetAllExtraSessionList,
  GetStudentTodaySessions,
  GetTheScheduleForStd,
} from "../../../utils/DataBaseInter";
import {
  CurrentDay,
  NotEmptySession,
  formatDate,
  getCurrentTimeString,
} from "../../../utils/Informations";
import { gettheactdate } from "../../../utils/ActualDate";
import SessionHolderForList from "./SessionHolderForList";
import { listenToCollectionChanges } from "../../../firbase-config";
import { ExtraSessionsListCollection } from "../../../utils/FireBaseFuncs";

function CurrentSession() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const CurrentStudentSchedule = useSelector(
    (state) => state.generalInfo.CurrentStudentSchedule
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  const todayDate = useMemo(() => formatDate(new Date()), []);
  //const todayDate = "2025-11-01";
  const ExtraSessionShotCutList = useSelector(
    (state) => state.generalInfo.ExtraSessionShotCutList
  );

  // 🔹 Initial load of extra sessions
  useEffect(() => {
    if (ExtraSessionShotCutList.length === 0) {
      GetAllExtraSessionList().then((res) => {
        console.log(res);
        if (res?.length > 0) {
          dispatch(UpdatExtraSessionShotCutList(res));
        }
      });
    }
  }, [ExtraSessionShotCutList.length, dispatch]);

  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      ExtraSessionsListCollection.id,
      (docs) => dispatch(UpdatExtraSessionShotCutList(docs))
    );
    return unsubscribe;
  }, [dispatch]);

  const [ExtraSessionForToday, setExtraSessionForToday] = useState([]);

  useEffect(() => {
    let lsit = ExtraSessionShotCutList.flatMap((ee) => ee.list || []).filter(
      (e) =>
        e.date == todayDate &&
        e.grade === CurrentUserInfo.grade &&
        e.speciality === CurrentUserInfo.speciality &&
        (e.type == "COURS" || e.section === CurrentUserInfo.section)
    );

    setExtraSessionForToday(lsit);
  }, [ExtraSessionShotCutList]);

  // Get today's day name (e.g., 'monday')
  const today = CurrentDay;
  // Filter today's sessions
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
  useEffect(() => {
    // run only if we don't already have the student schedule
    if (!CurrentStudentSchedule?.id) {
      console.log("Fetching initial schedule for student...");

      (async () => {
        const res = await GetTheScheduleForStd(
          CurrentUserInfo.grade,
          CurrentUserInfo.speciality,
          CurrentUserInfo.section,
          CurrentSem
        );

        if (res) {
          // Filter today's extra sessions
          console.log(ExtraSessionShotCutList);
          const todayExtraSessions = ExtraSessionShotCutList.flatMap(
            (e) => e.list || []
          )
            .filter(
              (session) =>
                session.date === todayDate &&
                session.grade === CurrentUserInfo.grade &&
                session.speciality === CurrentUserInfo.speciality &&
                (session.type === "COURS" ||
                  session.section === CurrentUserInfo.section)
            )
            .map((session) => ({ ...session, extrasession: true }));

          console.log("✅ Today extra sessions:", todayExtraSessions);

          // Merge base schedule with today's extras
          const mergedTables = [...res.table, ...todayExtraSessions];
          const updatedSchedule = { ...res, table: mergedTables };

          dispatch(UpdatCurrentStudentSchedule(updatedSchedule));
        }
      })();
    }
    // run only if extra sessions update or user info/sem changes
  }, [
    ExtraSessionShotCutList,
    CurrentUserInfo.grade,
    CurrentUserInfo.speciality,
    CurrentUserInfo.section,
    CurrentSem,
    CurrentStudentSchedule.id,
    dispatch,
  ]);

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
  console.log(todaySessions);
  const currentSession = todaySessions.find((e) => IsThisSessionNow(e.time));
  const upcomingSession = !currentSession
    ? todaySessions.find(
        (e) => getCurrentTimeString() < e.time.split("-")[0].trim()
      )
    : null;
  const renderSession = (session, label) => (
    <div className=" ">
      <h2 className="text-xl text-right font-bold text-gray-700 mb-6 border-b pb-2 border-gray-300">
        {label}
      </h2>
      <SessionHolderForList session={session} />
    </div>
  );

  //-------- check todays sessions
  const TodaysStudentGradeSpecSecSessions = useSelector(
    (state) => state.generalInfo.TodaysStudentGradeSpecSecSessions
  );
  useEffect(() => {
    if (TodaysStudentGradeSpecSecSessions.length > 0) {
      let isitfortoday =
        TodaysStudentGradeSpecSecSessions.filter(
          (e) => e.creationDate != gettheactdate()
        ).length > 0;
      if (!isitfortoday) {
        dispatch(UpdatTodaysStudentGradeSpecSecSessions([]));
      }
    }
  }, [TodaysStudentGradeSpecSecSessions]);

  useEffect(() => {
    if (
      CurrentUserInfo.id != "" &&
      TodaysStudentGradeSpecSecSessions.length == 0
    ) {
      GetStudentTodaySessions(
        CurrentUserInfo.grade,
        CurrentUserInfo.speciality,
        CurrentUserInfo.section
      ).then((res) => {
        dispatch(UpdatTodaysStudentGradeSpecSecSessions(res));
      });
    }
  }, [CurrentUserInfo.id, TodaysStudentGradeSpecSecSessions]);
  console.log(TodaysStudentGradeSpecSecSessions);
  function AlreadyStartedTheSession() {
    //---------------------
    let res = false;
    if (TodaysStudentGradeSpecSecSessions.length > 0) {
      //---- look for the session
      let find = TodaysStudentGradeSpecSecSessions.find(
        (e) => e.time == currentSession.time
      );
      return find;
    }
    return res;
  }
  console.log(currentSession);
  return (
    <div dir="rtl" className="w-full space-y-4">
      {todaySessions.length > 0 ? (
        <>
          {currentSession ? (
            <div className="space-y-4">
              <div>{renderSession(currentSession, "الحصة الحالية")}</div>

              <div className="bg-green-50 border border-green-300 p-4 rounded-xl shadow space-y-3 text-sm text-right">
                {AlreadyStartedTheSession() ? (
                  <>
                    <p className="text-green-800 font-semibold">
                      📌 الحصة قيد التنفيذ حاليًا.
                    </p>

                    {currentSession.online && (
                      <div>
                        <p>
                          الرجاء الدخول الى الرابط الموفر من طرف الاستاذ و
                          الالتحاق بالحصة
                        </p>
                        {AlreadyStartedTheSession().meetingurl ? (
                          <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg shadow-sm text-center">
                            <p className="text-sm text-gray-700 mb-2">
                              رابط اللقاء الافتراضي:
                            </p>
                            <a
                              href={AlreadyStartedTheSession().meetingurl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 font-semibold hover:underline break-words"
                            >
                              {AlreadyStartedTheSession().meetingurl}
                            </a>
                          </div>
                        ) : (
                          <p className="text-gray-500 italic">
                            لا يوجد رابط متاح
                          </p>
                        )}
                      </div>
                    )}
                    <div className="text-gray-700">
                      {TodaysStudentGradeSpecSecSessions.find(
                        (e) => e.time === currentSession.time
                      ).attendance.find((e) => e.id === CurrentUserInfo.id) ? (
                        <div>✅ تم تسجيل حضورك.</div>
                      ) : (
                        <div>لم يتم تسجيل حضورك</div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-yellow-600 font-semibold">
                    ⏳ لم يقم الأستاذ بعد بتسجيل بداية الحصة.
                  </p>
                )}
              </div>
            </div>
          ) : upcomingSession ? (
            renderSession(upcomingSession, "الحصة القادمة")
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 text-lg font-semibold">
              لا توجد حصص أخرى اليوم
            </div>
          )}
        </>
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500 text-lg font-semibold">
          لا توجد حصص اليوم
        </div>
      )}
    </div>
  );
}

export default CurrentSession;
