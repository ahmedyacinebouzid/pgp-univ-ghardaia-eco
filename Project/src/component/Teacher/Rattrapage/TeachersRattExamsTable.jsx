import { Select } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "../../../css/style.css";
import "../../../css/tailwind.css";
import TeacherExamsTableHolder from "./TeacherExamsTableHolder";
import { UpdatRattarpageChunksList } from "../../../context/slices/generalinfoSlice";
import { RattarpageChunksCollection } from "../../../utils/FireBaseFuncs";
import { GetAllRattExams } from "../../../utils/DataBaseInter";
import { listenToCollectionChanges } from "../../../firbase-config";
import { ExamtimeSlots } from "../../../utils/Informations";

const { Option } = Select;

const TeachersRattExamsTable = ({}) => {
  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const dispatch = useDispatch();

  const RattarpageChunksList = useSelector(
    (state) => state.generalInfo.RattarpageChunksList
  );
  console.log(RattarpageChunksList.flatMap((e) => e.list || []));
  function getschedule(t) {
    return (
      // 1️⃣ Remove duplicated chunks using index
      RattarpageChunksList.filter(
        (chunk, i, arr) => arr.findIndex((c) => c.index === chunk.index) === i
      )

        // 2️⃣ Flatten all lists
        .flatMap((chunk) => chunk.list || [])
        .filter((e) => e.rattorextra == "Rattrapage")

        // 3️⃣ Keep only slots of this teacher
        .filter((slot) =>
          slot.classrooms?.some((c) =>
            c.teachers?.some((tc) => tc.teacherid === t.id)
          )
        )

        // 4️⃣ Sort by date then by time
        .sort((a, b) => {
          const d = new Date(a.date) - new Date(b.date);
          if (d !== 0) return d;

          return ExamtimeSlots.indexOf(a.time) - ExamtimeSlots.indexOf(b.time);
        })
    );
  }

  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  useEffect(() => {
    if (RattarpageChunksList.length === 0) {
      GetAllRattExams(CurrentSem).then((res) => {
        console.log(res);
        if (res?.length > 0) {
          dispatch(UpdatRattarpageChunksList(res));
        }
      });
    }
  }, [RattarpageChunksList.length, dispatch]);
  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      RattarpageChunksCollection.id,
      (docs) => dispatch(UpdatRattarpageChunksList(docs))
    );
    return unsubscribe;
  }, [dispatch]);

  return (
    <div className="border h-full overflow-auto hide-scrollbar rounded-xl shadow-lg p-2">
      <TeacherExamsTableHolder
        key={CurrentUserInfo.id}
        teacher={CurrentUserInfo}
        schedule={getschedule(CurrentUserInfo)}
      />
    </div>
  );
};

export default TeachersRattExamsTable;
