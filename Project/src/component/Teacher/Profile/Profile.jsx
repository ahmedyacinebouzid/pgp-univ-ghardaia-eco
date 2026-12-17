import React from "react";
import { useSelector } from "react-redux";

function Profile() {
  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );

  const Design = useSelector((state) => state.generalInfo.Design);
  const primaryColor = Design?.primaryColor || "#e0e7ff";

  // Arabic labels
  const fields = [
    { label: "الاسم الأول", key: "firstname" },
    { label: "الاسم الأخير", key: "lastname" },
    { label: "الاسم الأول (بالعربية)", key: "firstnameAR" },
    { label: "الاسم الأخير (بالعربية)", key: "lastnameAR" },
    // { label: "الجنس", key: "gender" },
    { label: "رقم الهاتف", key: "number" },
    { label: "البريد الإلكتروني", key: "gmail" },
    { label: "تاريخ الميلاد", key: "dateofbirth" },
  ];

  return (
    <div dir="rtl" className="h-full overflow-auto p-4 space-y-6 bg-gray-50">
      {/* General Information */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-5 border-b-2 border-indigo-300 pb-2">
          معلوماتك العامة
        </h2>
        <div
          style={{ borderColor: primaryColor }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 border-2 rounded-xl shadow-md bg-white"
        >
          {fields.map(({ label, key }) => {
            const value = CurrentUserInfo?.[key];
            return (
              <div
                key={key}
                className="flex flex-col gap-1 p-4 rounded-lg shadow-sm border border-gray-300 bg-gray-50"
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

      {/* Teaching Information */}
      <section>
        <h2 className="text-xl font-semibold text-gray-800 mb-5 border-b-2 border-indigo-300 pb-2">
          تفاصيل التدريس
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CurrentUserInfo?.teaching?.length > 0 ? (
            CurrentUserInfo.teaching.map((e, index) => (
              <div
                key={index}
                style={{ borderColor: primaryColor }}
                className="p-5 border-2 rounded-lg shadow bg-white"
              >
                <div className="space-y-2 text-base text-gray-900">
                  <p>
                    <strong>المستوى:</strong> {e.grade || "—"}
                  </p>
                  <p>
                    <strong>التخصص:</strong> {e.speciality || "—"}
                  </p>
                  <p>
                    <strong>الشعبة:</strong> {e.section || "—"}
                  </p>
                  <p>
                    <strong>المجموعة:</strong> {e.group || "—"}
                  </p>
                  <p>
                    <strong>المادة:</strong> {e.subject || "—"}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-600 text-center col-span-full">
              لا توجد معلومات تدريس متاحة
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default Profile;
