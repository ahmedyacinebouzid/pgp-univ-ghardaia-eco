import { Select } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatLoading,
  UpdatTeacherSessionsPaginated,
} from "../../../context/slices/generalinfoSlice";
import "../../../css/style.css";
import "../../../css/tailwind.css";
import {
  GetAllSessionsTeacher,
  GetAllSessionsTeacherShortCut,
} from "../../../utils/DataBaseInter";
import { AddSession } from "../../../utils/TeacherSessionHandler";
import RegSessionTeacherGenStats from "./RegSessionTeacherGenStats";
import RegSessionTreacehrStudentsStats from "./RegSessionTreacehrStudentsStats";
import SessionHolder from "./SessionHolder";
import BtnsList from "../../BtnsList";

const { Option } = Select;

function RegSessionsTeachers() {
  const dispatch = useDispatch();

  const TeacherSessionsPaginated = useSelector(
    (state) => state.generalInfo.TeacherSessionsPaginated
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );

  useEffect(() => {
    const loadData = async () => {
      if (!CurrentUserInfo.id) return;

      dispatch(UpdatLoading(true));

      try {
        // 1️⃣ Get shortcuts first
        const shortcutRes = await GetAllSessionsTeacherShortCut(
          CurrentUserInfo.id,
          CurrentSem
        );
        console.log(shortcutRes);

        dispatch(UpdatTeacherSessionsPaginated(shortcutRes));

        // 2️⃣ Flatten list
        const flat = shortcutRes.flatMap((e) => e.list || []);

        // 3️⃣ Extract CreationDate
        const dates = flat.map((e) => e.CreationDate).filter(Boolean);

        // 4️⃣ Get yesterday
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        let sessionsBetween = [];
        console.log(dates);

        if (dates.length > 0) {
          const latestDate = dates.sort().reverse()[0];
          console.log(latestDate);
          console.log(yesterdayStr);

          // 5️⃣ If not up to date → fetch missing sessions
          if (latestDate !== yesterdayStr) {
            sessionsBetween = await GetAllSessionsTeacher(
              CurrentUserInfo.id,
              CurrentSem,
              latestDate,
              yesterdayStr
            );
          }
        } else {
          // 🔹 New teacher → get all sessions
          console.log("first");
          sessionsBetween = await GetAllSessionsTeacher(
            CurrentUserInfo.id,
            CurrentSem
          );
        }
        console.log(sessionsBetween);

        // 6️⃣ Add sessions properly (NO await inside map)
        let localList = [...shortcutRes]; // copy current state

        for (const session of sessionsBetween) {
          localList = await AddSession(
            session,
            localList,
            dispatch,
            CurrentUserInfo.id,
            CurrentSem
          );
        }
      } catch (err) {
        console.error(err);
      }

      dispatch(UpdatLoading(false));
    };

    if (TeacherSessionsPaginated.length === 0 && CurrentUserInfo.id) {
      loadData();
    }
  }, [CurrentUserInfo, CurrentSem]);

  let filteredlsittt = TeacherSessionsPaginated.flatMap((e) => e.list || []);

  // ===============================
  // 🔹 SORT BY CreationDate + CreationHour (LATEST FIRST)
  // ===============================
  const sortedSessions = [...filteredlsittt].sort((a, b) => {
    const d1 = new Date(`${a.CreationDate}T${a.CreationHour}`);
    const d2 = new Date(`${b.CreationDate}T${b.CreationHour}`);
    return d2 - d1; // الأحدث أولاً
  });

  // ===============================
  // 🔹 GROUP BY CreationDate
  // ===============================
  const sessionsByDate = sortedSessions.reduce((acc, session) => {
    if (!acc[session.CreationDate]) acc[session.CreationDate] = [];
    acc[session.CreationDate].push(session);
    return acc;
  }, {});

  const [Part, setPart] = useState(0);

  const [Parts] = useState([
    { text: "القائمة " },
    { text: "احصائيات شاملة" },
    { text: "احصائيات عن الطلبة" },
  ]);
  return (
    <div className="w-full h-full p-4 overflow-auto hide-scrollbar ">
      <BtnsList btns={Parts} setSection={(v) => setPart(v)} section={Part} />

      {Part == 0 && (
        <div dir="rtl" className="mt-4 text-right">
          {/* 📊 عدد الحصص */}
          <div className="mb-3 border rounded p-3 bg-gray-50">
            <p className="text-gray-700">
              عدد الحصص الكلي:
              <span className="font-bold mr-2">{filteredlsittt.length}</span>
            </p>
          </div>

          {/* 📋 قائمة الحصص */}
          <div className="border rounded p-3 bg-white">
            <h4 className="mb-3 border-b pb-2 font-semibold text-gray-800">
              قائمة الحصص
            </h4>

            {sortedSessions.length > 0 ? (
              <div className="space-y-4">
                {Object.entries(sessionsByDate).map(([date, sessions]) => (
                  <div key={date}>
                    {/* 🗓 التاريخ */}
                    <div className="mb-2 px-3 py-1 bg-gray-100 border rounded text-gray-700 font-semibold">
                      📅 {date}
                    </div>

                    {/* الحصص الخاصة بهذا التاريخ */}
                    <div className="space-y-2">
                      {sessions.map((session, index) => (
                        <SessionHolder key={index} session={session} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-500 text-lg font-semibold">
                لا توجد حصص
              </div>
            )}
          </div>
        </div>
      )}

      {Part == 1 && (
        <div>
          <RegSessionTeacherGenStats listt={filteredlsittt} />
        </div>
      )}
      {Part == 2 && (
        <div>
          <RegSessionTreacehrStudentsStats listt={filteredlsittt} />
        </div>
      )}
    </div>
  );
}

export default RegSessionsTeachers;
