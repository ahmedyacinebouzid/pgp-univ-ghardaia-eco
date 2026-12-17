import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatCurrentStudentSchedule,
  UpdatExtraSessionShotCutList,
} from "../../../context/slices/generalinfoSlice";
import { listenToCollectionChanges } from "../../../firbase-config";
import {
  GetAllExtraSessionList,
  GetTheScheduleForStd,
} from "../../../utils/DataBaseInter";
import { ExtraSessionsListCollection } from "../../../utils/FireBaseFuncs";
import { CurrentDay, formatDate } from "../../../utils/Informations";
import SessionHolderForList from "./SessionHolderForList";
function TodaySesssions() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const Design = useSelector((state) => state.generalInfo.Design);
  const CurrentStudentSchedule = useSelector(
    (state) => state.generalInfo.CurrentStudentSchedule
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  useEffect(() => {
    if (CurrentStudentSchedule.id == "") {
      GetTheScheduleForStd(
        CurrentUserInfo.grade,
        CurrentUserInfo.speciality,
        CurrentUserInfo.section,
        CurrentSem
      ).then((res) => {
        if (res) {
          console.log(res);
          dispatch(UpdatCurrentStudentSchedule(res));
        }
      });
    }
  }, []);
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

  console.log(CurrentStudentSchedule.table);
  console.log(today.toLowerCase());

  //---------------------------------------------------

  const ExtraSessionShotCutList = useSelector(
    (state) => state.generalInfo.ExtraSessionShotCutList
  );

  const todayDate = useMemo(() => formatDate(new Date()), []);
  //const todayDate = "2025-11-01";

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
    console.log(ExtraSessionShotCutList);
    console.log(todayDate);
    let lsit = ExtraSessionShotCutList.flatMap((ee) => ee.list || []).filter(
      (e) =>
        e.date == todayDate &&
        e.grade === CurrentUserInfo.grade &&
        e.speciality === CurrentUserInfo.speciality &&
        (e.type == "COURS" || e.section === CurrentUserInfo.section)
    );
    console.log(lsit);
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

export default TodaySesssions;
