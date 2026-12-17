import React from "react";
import { useSelector } from "react-redux";

function Profile() {
  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const Design = useSelector((state) => state.generalInfo.Design);
  const primaryColor = Design?.primaryColor || "#e0e7ff";

  const fields = [
    { label: "الاسم", key: "firstname" },
    { label: "اللقب", key: "lastname" },
    { label: "الاسم (بالعربية)", key: "firstnameAR" },
    { label: "اللقب (بالعربية)", key: "lastnameAR" },
    // { label: "الجنس", key: "gender" },
    { label: "رقم الهاتف", key: "number" },
    { label: "البريد الإلكتروني", key: "gmail" },
    { label: "تاريخ الميلاد", key: "dateofbirth" },
    { label: "المستوى", key: "grade" },
    { label: "التخصص", key: "speciality" },
    { label: "القسم", key: "section" },
    // { label: "المجموعة", key: "group" },
  ];

  return (
    <div className="h-full overflow-auto hide-scrollbar p-4 space-y-6">
      <section>
        <h2 className="text-xl font-bold text-gray-700 mb-6 border-b pb-2 border-gray-300">
          معلوماتك العامة
        </h2>

        <div
          style={{ borderColor: primaryColor }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 border-2 rounded-2xl shadow bg-white"
        >
          {fields.map(({ label, key }) => {
            const value = CurrentUserInfo[key];
            return (
              <div
                key={key}
                className="flex flex-col gap-1 p-4 rounded-xl shadow-sm border border-gray-200 bg-gray-50"
              >
                <span className="text-sm font-semibold text-gray-600">
                  {label}
                </span>
                <p className="text-base text-gray-900 break-words">
                  {value || "—"}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Profile;
