import { addDoc, serverTimestamp } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatCurrentUserScheduleTable,
  UpdatExtraSessionShotCutList,
  UpdatLoading,
  UpdatSchedulesList,
  UpdatTodaysTeacherSessions,
} from "../../../context/slices/generalinfoSlice";
import {
  listenToAddedDocs,
  listenToCollectionChanges,
  listenToModifiedDocs,
  listenToRemovedDocs,
} from "../../../firbase-config";
import {
  getFormattedTimetocomp,
  gettheactdate,
} from "../../../utils/ActualDate";
import {
  GetAllExtraSessionList,
  GetAllTheSchedules,
  GetAllTheSchedulesChunks,
  listenToTeacherTodaySessions,
} from "../../../utils/DataBaseInter";
import {
  ExtraSessionsListCollection,
  SchedsChunksCollection,
  SchedulesCollections,
  SessionsCollections,
} from "../../../utils/FireBaseFuncs";
import {
  CurrentDay,
  HandleSchedChunks,
  formatDate,
  getCurrentTimeString,
  getUniqueCoursSlots,
} from "../../../utils/Informations";
import Input from "../../Input";
import ManualAttTaking from "../QrScanningProcess/ManualAttTaking";
import QrAttTaking from "../QrScanningProcess/QrAttTaking";
import SessionHolderForList from "./SessionHolderForList";
function CurrentSession() {
  const dispatch = useDispatch();
  const ExtraSessionShotCutList = useSelector(
    (state) => state.generalInfo.ExtraSessionShotCutList
  );

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const SchedulesList = useSelector((state) => state.generalInfo.SchedulesList);
  const CurrentUserScheduleTable = useSelector(
    (state) => state.generalInfo.CurrentUserScheduleTable
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  //-------------------------------------------------
  // const [FirstGet, setFirstGet] = useState(false);
  // const getShedules = async () => {
  //   if (!FirstGet) {
  //     if (SchedulesList.length == 0) {
  //       const res = await GetAllTheSchedules(CurrentSem);
  //       if (res) {
  //         dispatch(UpdatSchedulesList(res));
  //         console.log("📥 Initial schedules fetched");
  //         setFirstGet(true);
  //       }
  //     } else {
  //       console.log("📥 Initial schedules fetched already");

  //       setFirstGet(true);
  //     }
  //   }
  // };

  // useEffect(() => {
  //   if (!FirstGet) {
  //     getShedules();
  //     return; // don't attach listeners yet
  //   }

  //   console.log("🔗 Listening to real-time schedule updates...");

  //   // ✅ Added
  //   const unsubscribeAdded = listenToAddedDocs(
  //     SchedulesCollections.id,
  //     (newDoc) => {
  //       if (newDoc.sem !== CurrentSem) return;

  //       dispatch((state, getState) => {
  //         const list = getState().generalInfo.SchedulesList;
  //         const exists = list.some((doc) => doc.id === newDoc.id);
  //         if (!exists) {
  //           console.log("➕ Added:", newDoc.id);
  //           dispatch(UpdatSchedulesList([...list, newDoc]));
  //         }
  //       });
  //     }
  //   );

  //   // ♻️ Modified
  //   const unsubscribeModified = listenToModifiedDocs(
  //     SchedulesCollections.id,
  //     (updatedDoc) => {
  //       if (updatedDoc.sem !== CurrentSem) return;

  //       console.log("♻️ Modified:", updatedDoc.id);
  //       dispatch((state, getState) => {
  //         const list = getState().generalInfo.SchedulesList.map((doc) =>
  //           doc.id === updatedDoc.id ? updatedDoc : doc
  //         );
  //         dispatch(UpdatSchedulesList(list));
  //       });
  //     }
  //   );

  //   // ❌ Removed
  //   const unsubscribeRemoved = listenToRemovedDocs(
  //     SchedulesCollections.id,
  //     (removedDoc) => {
  //       console.log("🗑️ Removed:", removedDoc.id);
  //       dispatch((state, getState) => {
  //         const list = getState().generalInfo.SchedulesList.filter(
  //           (doc) => doc.id !== removedDoc.id
  //         );
  //         dispatch(UpdatSchedulesList(list));
  //       });
  //     }
  //   );

  //   // 🧹 Cleanup once
  //   return () => {
  //     console.log("🧹 Stopped listening to schedules");
  //     unsubscribeAdded();
  //     unsubscribeModified();
  //     unsubscribeRemoved();
  //   };
  // }, [FirstGet, CurrentSem, SchedulesCollections.id, dispatch]);

  useEffect(() => {
    if (SchedulesList.length === 0) {
      GetAllTheSchedulesChunks(CurrentSem).then((res) => {
        console.log(res);
        if (res?.length > 0) {
          console.log(res);
          res = HandleSchedChunks(res);
          console.log(res);
          console.log(res.length);
          dispatch(UpdatSchedulesList(res));
        }
      });
    }
  }, [SchedulesList.length, dispatch]);
  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      SchedsChunksCollection.id,
      (docs) => {
        console.log("first");
        const handledData = HandleSchedChunks(docs);
        dispatch(UpdatSchedulesList(handledData));
      }
    );

    return () => {
      unsubscribe && unsubscribe();
    };
  }, [dispatch]);
  //-----------------------------------------------

  const todayDate = useMemo(() => formatDate(new Date()), []);
  // const todayDate = "2025-11-01";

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
      (e) => e.date == todayDate && e.teacherid == CurrentUserInfo.id
    );

    setExtraSessionForToday(lsit);
  }, [ExtraSessionShotCutList]);

  useEffect(() => {
    if (SchedulesList.length === 0 || !CurrentUserInfo?.id) return;

    // Wait until both schedules and extra sessions are loaded
    if (ExtraSessionShotCutList.length === 0) return;

    // 🔹 Merge all schedules
    let mergedTables = SchedulesList.flatMap((sched) =>
      (sched.table || []).map((slot) => ({
        ...slot,
        parentId: sched.id,
        grade: sched.grade,
        speciality: sched.speciality,
        section: sched.section,
      }))
    );
    console.log(ExtraSessionShotCutList);

    // 🔹 Add today's extra sessions for current user
    const todayExtraSessions = ExtraSessionShotCutList.flatMap(
      (e) => e.list || []
    )
      .filter(
        (session) =>
          session.date === todayDate && session.teacherid === CurrentUserInfo.id
      )
      .map((session) => ({ ...session, extrasession: true }));
    console.log(todayExtraSessions);
    // 🔹 Merge and filter
    mergedTables = [...mergedTables, ...todayExtraSessions].filter(
      (e) => e.teacherid === CurrentUserInfo.id
    );
    console.log(mergedTables);
    // 🔹 Remove duplicates
    mergedTables = getUniqueCoursSlots(mergedTables);

    // 🔹 Update store
    dispatch(UpdatCurrentUserScheduleTable(mergedTables));
  }, [SchedulesList, ExtraSessionShotCutList, CurrentUserInfo?.id, todayDate]);

  ///--------------------------------------------------------

  //---------------------------------------------------

  //-------------------------------------------------------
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

  const today = CurrentDay.toLowerCase();
  const todaySessions = CurrentUserScheduleTable.filter(
    (e) => e.day?.toLowerCase() === today
  ).sort((a, b) => a.time.localeCompare(b.time));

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
  const TodaysTeacherSessions = useSelector(
    (state) => state.generalInfo.TodaysTeacherSessions
  );

  useEffect(() => {
    let unsubscribe;

    if (CurrentUserInfo.id != "") {
      unsubscribe = listenToTeacherTodaySessions(CurrentUserInfo.id, (res) => {
        dispatch(UpdatLoading(true));
        dispatch(UpdatTodaysTeacherSessions(res));
        setTimeout(() => {
          dispatch(UpdatLoading(false));
        }, 1500);
      });
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [CurrentUserInfo.id]);

  useEffect(() => {
    if (TodaysTeacherSessions.length > 0) {
      let isitfortoday =
        TodaysTeacherSessions.filter((e) => e.creationDate != gettheactdate())
          .length > 0;
      if (!isitfortoday) {
        dispatch(UpdatTodaysTeacherSessions([]));
      }
    }
  }, [TodaysTeacherSessions]);

  // useEffect(() => {
  //   if (CurrentUserInfo.id != "" && TodaysTeacherSessions.length == 0) {
  //     GetTeacherTodaySessions(CurrentUserInfo.id).then((res) => {
  //       dispatch(UpdatTodaysTeacherSessions(res));
  //     });
  //   }
  // }, [CurrentUserInfo.id, TodaysTeacherSessions]);

  function AlreadyStartedTheSession() {
    //---------------------
    let res = false;
    if (TodaysTeacherSessions.length > 0) {
      //---- look for the session
      let find = TodaysTeacherSessions.find(
        (e) => e.time == currentSession.time
      );
      return find;
    }
    return res;
  }
  const [ManualOrScan, setManualOrScan] = useState("manual");

  //------------ we need real time data and addig loadingto everychage

  //--- stqrting qn online session
  const [TheUrl, setTheUrl] = useState("");
  const StartTheSessionOnline = async (currentSession) => {
    //-------------------------------------
    if (!isValidUrl(TheUrl)) {
      alert("⚠️ الرجاء إدخال رابط صالح للاجتماع (مثل Google Meet أو Zoom).");
      return;
    }

    dispatch(UpdatLoading(true));

    let sessionobject = {
      ...currentSession,
      meetingurl: TheUrl,
      CreationDate: gettheactdate(),
      CreationHour: getFormattedTimetocomp(),
      createdAt: serverTimestamp(), // server time here
      attendance: [],
    };
    console.log(sessionobject);
    const docRef = await addDoc(SessionsCollections, sessionobject);
    sessionobject = {
      ...sessionobject,
      id: docRef.id,
    };

    let list = TodaysTeacherSessions;
    list = list.concat(sessionobject);
    dispatch(UpdatTodaysTeacherSessions(list));

    setTimeout(() => {
      dispatch(UpdatLoading(false));
    }, 1500);
  };
  const isValidUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const [Showing, setShowing] = useState(0);
  console.log(currentSession);
  return (
    <div className="space-y-4 h-screen overflow-auto hide-scrollbar py-4  ">
      {todaySessions.length > 0 || ExtraSessionForToday.length > 0 ? (
        <>
          {currentSession ? (
            <div className="space-y-3">
              <div className="bg-green-100 p-4 rounded shadow text-right space-y-3">
                {AlreadyStartedTheSession() ? (
                  <>
                    <div dir="rtl" className="flex gap-2">
                      <button
                        onClick={() => setShowing(0)}
                        className={`px-4 py-2 rounded-lg text-sm transition ${
                          Showing === 0
                            ? "bg-blue-600 text-white"
                            : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                        }`}
                      >
                        معلومات الحصة
                      </button>

                      <button
                        onClick={() => setShowing(1)}
                        className={`px-4 py-2 rounded-lg text-sm transition ${
                          Showing === 1
                            ? "bg-green-600 text-white"
                            : "bg-green-100 text-green-700 hover:bg-green-200"
                        }`}
                      >
                        الحضور
                      </button>
                    </div>

                    {Showing === 0 && (
                      <div className="space-y-4">
                        <p>📌 الحصة قيد التنفيذ.</p>
                        <div>
                          {renderSession(currentSession, "الحصة الحالية")}
                        </div>
                      </div>
                    )}
                    {Showing === 1 && (
                      <div className="space-y-4">
                        {!currentSession.online && (
                          <button
                            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                            onClick={() =>
                              setManualOrScan(
                                ManualOrScan === "manual" ? "scan" : "manual"
                              )
                            }
                          >
                            {ManualOrScan === "manual"
                              ? "التبديل إلى المسح"
                              : "التبديل إلى الإدخال اليدوي"}
                          </button>
                        )}
                        {ManualOrScan === "manual" ? (
                          <ManualAttTaking currentSession={currentSession} />
                        ) : (
                          <div className="w-full">
                            {!currentSession.online && (
                              <QrAttTaking currentSession={currentSession} />
                            )}
                            {currentSession.online && (
                              <p className="mt-3 text-center text-sm text-gray-600 bg-gray-100 px-4 py-2 rounded-lg border border-gray-300 shadow-sm">
                                ⚠️ لا يوجد مسح QR في الحصة الافتراضية
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div>{renderSession(currentSession, "الحصة الحالية")}</div>

                    <p>⚠️ لم يتم تسجيل الحصة بعد.</p>
                    {!currentSession.online ? (
                      <p>
                        الرجاء استخدام الكاميرا لمسح رمز QR <br />
                        الموجود في القاعة لبدء الحصة.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <p className="text-gray-700">
                          الرجاء إدخال رابط للقاء الافتراضي و بدأ الحصة
                        </p>

                        <div className="flex flex-col gap-2">
                          <Input
                            placeholder="أدخل رابط الاجتماع..."
                            value={TheUrl}
                            onChange={(e) => setTheUrl(e)}
                          />

                          {TheUrl.trim() !== "" && !isValidUrl(TheUrl) && (
                            <span className="text-red-500 text-sm">
                              ⚠️ الرجاء إدخال رابط صالح للاستعمال
                            </span>
                          )}
                        </div>

                        {isValidUrl(TheUrl) && (
                          <div className="flex items-start justify-end  gap-2">
                            <button
                              onClick={() =>
                                StartTheSessionOnline(currentSession)
                              }
                              className="mb-4 px-5 py-2.5 rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-500 
             font-semibold text-sm shadow-md hover:from-blue-700 hover:to-blue-600 
             focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1 
             transition-all duration-200"
                            >
                              بدء الحصة
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : upcomingSession ? (
            renderSession(upcomingSession, "الحصة القادمة")
          ) : (
            <p className="text-right text-gray-600">لا توجد حصص قادمة اليوم.</p>
          )}
        </>
      ) : (
        <p className="text-right text-gray-600">لا توجد حصص مجدولة لليوم.</p>
      )}
    </div>
  );
}

export default CurrentSession;
