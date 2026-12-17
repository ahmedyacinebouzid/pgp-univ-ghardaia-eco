import React from "react";
import { useReactToPrint } from "react-to-print";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaPrint,
  FaFilePdf,
} from "react-icons/fa";
import QRCode from "qrcode.react";
import { BoxColor } from "../../utils/DesignColor";
import { HandleDefaultImage } from "../../utils/Informations";

function SpecCard({ CurrentUserInfo }) {
  const printRef = React.useRef();

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

  const handleDownloadPDF = async () => {
    const element = document.getElementById("divToPrint");

    // Ensure the image is fully loaded
    const img = element.querySelector("img");
    if (img) {
      await new Promise((resolve) => {
        if (img.complete) {
          resolve();
        } else {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        }
      });
    }

    // Capture the content as canvas
    const canvas = await html2canvas(element, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");

    // Dimensions for A4 paper in mm
    const pdfWidth = 210; // Width of A4 paper
    const pdfHeight = 297; // Height of A4 paper

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [pdfWidth, pdfHeight],
    });

    // Calculate image dimensions and positions to fit the PDF
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // Add image to PDF
    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    pdf.save("spec-card.pdf");
  };

  return (
    <div
      style={{ backgroundColor: BoxColor }}
      className="w-full h-full lg:p-0 p-8 flex flex-col gap-4 items-center justify-center"
    >
      <div
        id="divToPrint" // Use this ID for printing and PDF generation
        ref={printRef}
        className="relative p-4 border rounded-lg bg-white"
        style={{ width: "100mm", height: "60mm" }} // Dimensions for a business card
      >
        <div className="w-full h-full flex flex-col gap-2">
          <div className="flex h-2/3">
            <div className="w-1/2 flex items-center rounded-[0.5rem] justify-center overflow-hidden">
              <img
                src={HandleDefaultImage(
                  CurrentUserInfo.gender,
                  "spec",
                  CurrentUserInfo.photo
                )}
                alt="User Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-1/2 flex flex-col justify-between p-2">
              <div className="flex flex-col h-full justify-between">
                <div className="flex items-start overflow-hidden">
                  <div className="flex flex-col items-start ml-2 overflow-hidden">
                    <p className="font-bold text-lg overflow-hidden">
                      {CurrentUserInfo.lastname} {CurrentUserInfo.firstname}
                    </p>
                    <p className="overflow-hidden">
                      {CurrentUserInfo.speciality}
                    </p>
                  </div>
                </div>
                <QRCode
                  value={
                    `https://algcare.web.app/specialist/account/` +
                    CurrentUserInfo.id
                  }
                  size={70}
                  level="H"
                  includeMargin={true}
                  style={{
                    position: "absolute",
                    right: 0,
                    bottom: 0,
                    zIndex: 10,
                  }}
                />
              </div>
            </div>
          </div>
          <div className="flex h-1/3">
            <div className="w-[80%] grid grid-rows-3 h-full overflow-hidden">
              {/* Address */}
              <p className="flex items-center overflow-hidden">
                <FaMapMarkerAlt className="mr-2 w-3 h-3 flex-shrink-0" />
                <span className="flex-1">{CurrentUserInfo.address}</span>
              </p>
              {/* Phone Number */}
              <p className="flex items-center overflow-hidden">
                <FaPhone className="mr-2 w-3 h-3 flex-shrink-0" />
                <span className="flex-1">{CurrentUserInfo.number}</span>
              </p>
              {/* Email */}
              <p className="flex items-center overflow-hidden">
                <FaEnvelope className="mr-2 w-3 h-3 flex-shrink-0" />
                <span className="flex-1">{CurrentUserInfo.gmail}</span>
              </p>
              {/* Link */}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        {window.innerWidth > 600 && (
          <button
            onClick={handlePrint}
            className="p-2 bg-blue-500 text-white rounded-md flex items-center"
          >
            <FaPrint className="mr-2" /> Print
          </button>
        )}
        {/* <button
          onClick={handleDownloadPDF}
          className="p-2 bg-red-500 text-white rounded-md flex items-center"
        >
          <FaFilePdf className="mr-2" /> Download PDF
        </button> */}
      </div>
    </div>
  );
}

export default SpecCard;
