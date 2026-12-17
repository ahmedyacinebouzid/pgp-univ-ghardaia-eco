import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatCurrentUserScheduleTable,
  UpdatExtraSessionShotCutList,
  UpdatSchedulesList,
} from "../../../context/slices/generalinfoSlice";
import {
  GetAllExtraSessionList,
  GetAllTheSchedules,
  GetAllTheSchedulesChunks,
} from "../../../utils/DataBaseInter";
import {
  CurrentDay,
  HandleSchedChunks,
  formatDate,
  getUniqueCoursSlots,
} from "../../../utils/Informations";
import SessionHolderForList from "./SessionHolderForList";
import {
  ExtraSessionsListCollection,
  SchedsChunksCollection,
  SchedulesCollections,
} from "../../../utils/FireBaseFuncs";
import {
  listenToAddedDocs,
  listenToCollectionChanges,
  listenToModifiedDocs,
  listenToRemovedDocs,
} from "../../../firbase-config";

function TodaySessions() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const SchedulesList = useSelector((state) => state.generalInfo.SchedulesList);
  const CurrentUserScheduleTable = useSelector(
    (state) => state.generalInfo.CurrentUserScheduleTable
  );

  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);
  //   const [FirstGet, setFirstGet] = useState(false);
  // //----------------------------------------
  //   const getShedules = async () => {
  //     if (!FirstGet) {
  //       if (SchedulesList.length == 0) {
  //         const res = await GetAllTheSchedules(CurrentSem);

  //         if (res) {
  //           dispatch(UpdatSchedulesList(res));
  //           console.log("📥 Initial schedules fetched");
  //           setFirstGet(true);
  //         }
  //       } else {
  //         console.log("📥 Initial schedules fetched already");

  //         setFirstGet(true);
  //       }
  //     }
  //   };

  //   useEffect(() => {
  //     if (!FirstGet) {
  //       getShedules();
  //       return; // don't attach listeners yet
  //     }

  //     console.log("🔗 Listening to real-time schedule updates...");

  //     // ✅ Added
  //     const unsubscribeAdded = listenToAddedDocs(
  //       SchedulesCollections.id,
  //       (newDoc) => {
  //         if (newDoc.sem !== CurrentSem) return;

  //         dispatch((state, getState) => {
  //           const list = getState().generalInfo.SchedulesList;
  //           const exists = list.some((doc) => doc.id === newDoc.id);
  //           if (!exists) {
  //             console.log("➕ Added:", newDoc.id);
  //             dispatch(UpdatSchedulesList([...list, newDoc]));
  //           }
  //         });
  //       }
  //     );

  //     // ♻️ Modified
  //     const unsubscribeModified = listenToModifiedDocs(
  //       SchedulesCollections.id,
  //       (updatedDoc) => {
  //         if (updatedDoc.sem !== CurrentSem) return;

  //         console.log("♻️ Modified:", updatedDoc.id);
  //         dispatch((state, getState) => {
  //           const list = getState().generalInfo.SchedulesList.map((doc) =>
  //             doc.id === updatedDoc.id ? updatedDoc : doc
  //           );
  //           dispatch(UpdatSchedulesList(list));
  //         });
  //       }
  //     );

  //     // ❌ Removed
  //     const unsubscribeRemoved = listenToRemovedDocs(
  //       SchedulesCollections.id,
  //       (removedDoc) => {
  //         console.log("🗑️ Removed:", removedDoc.id);
  //         dispatch((state, getState) => {
  //           const list = getState().generalInfo.SchedulesList.filter(
  //             (doc) => doc.id !== removedDoc.id
  //           );
  //           dispatch(UpdatSchedulesList(list));
  //         });
  //       }
  //     );

  //     // 🧹 Cleanup once
  //     return () => {
  //       console.log("🧹 Stopped listening to schedules");
  //       unsubscribeAdded();
  //       unsubscribeModified();
  //       unsubscribeRemoved();
  //     };
  //   }, [FirstGet, CurrentSem, SchedulesCollections.id, dispatch]);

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

  //-------------------------------------------------
  useEffect(() => {
    if (SchedulesList.length > 0 && CurrentUserScheduleTable.length === 0) {
      let mergedTables = SchedulesList.flatMap((sched) =>
        (sched.table || []).map((slot) => ({
          ...slot,
          parentId: sched.id, // Add parent schedule id
          grade: sched.grade, // Add grade
          speciality: sched.speciality, // Add speciality
          section: sched.section, // Add section
        }))
      );
      mergedTables = mergedTables.filter(
        (e) => e.teacherid == CurrentUserInfo.id
      );

      mergedTables = getUniqueCoursSlots(mergedTables);
      dispatch(UpdatCurrentUserScheduleTable(mergedTables));
    }
  }, [SchedulesList]);

  // Get today's day name (e.g., 'monday')
  const today = CurrentDay;
  console.log(today.toLowerCase());
  // Filter today's sessions
  const todaySessions = CurrentUserScheduleTable.filter(
    (e) => e.day?.toLowerCase() == today.toLowerCase()
  );
  //---------------------------------------------------

  const ExtraSessionShotCutList = useSelector(
    (state) => state.generalInfo.ExtraSessionShotCutList
  );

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
  return (
    <div
      className="w-full h-screen overflow-auto hide-scrollbar py-4 "
      dir="rtl"
    >
      {todaySessions.length > 0 && (
        <div className="w-full space-y-3 p-2">
          <h2 className="text-xl text-right font-bold text-gray-700 mb-6 border-b pb-2 border-gray-300">
            حصص اليوم
          </h2>
          {todaySessions.map((session, index) => (
            <SessionHolderForList session={session} />
          ))}
        </div>
      )}
      {ExtraSessionForToday.length > 0 && (
        <div className="w-full space-y-3 p-2">
          <h2 className="text-xl text-right font-bold text-gray-700 mb-6 border-b pb-2 border-gray-300">
            الحصص التعويضية
          </h2>
          {ExtraSessionForToday.map((session, index) => (
            <SessionHolderForList session={session} />
          ))}
        </div>
      )}

      {todaySessions.length == 0 && ExtraSessionForToday.length == 0 && (
        <div className="flex items-center justify-center h-full text-gray-500 text-lg font-semibold">
          لا توجد حصص اليوم
        </div>
      )}
    </div>
  );
}

export default TodaySessions;
