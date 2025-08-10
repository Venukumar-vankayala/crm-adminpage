import React, { useRef, useState } from "react";
import html2canvas from "html2canvas";

export default function SchoolPoster() {
  const posterRef = useRef();
  const [logo, setLogo] = useState("/default-logo.png");
  const [mainImage, setMainImage] = useState("/default-krishna.png");
  const [themeColor, setThemeColor] = useState("#0e4c92");

  const handleLogoChange = (e) => {
    if (e.target.files[0]) setLogo(URL.createObjectURL(e.target.files[0]));
  };

  const handleMainChange = (e) => {
    if (e.target.files[0]) setMainImage(URL.createObjectURL(e.target.files[0]));
  }; 

  const downloadPoster = async () => {
    const canvas = await html2canvas(posterRef.current, { useCORS: true });
    const link = document.createElement("a");
    link.download = "school_poster.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="p-6 text-center font-sans">
      <h2 className="text-2xl font-bold text-blue-600 mb-4">
        🎨 Dynamic School Poster Generator
      </h2>

      <div className="space-y-3 mb-6">
        <div>
          <label className="font-medium">Upload School Logo: </label>
          <input type="file" onChange={handleLogoChange} />
        </div>
        <div>
          <label className="font-medium">Upload Main Picture: </label>
          <input type="file" onChange={handleMainChange} />
        </div>
      </div>

      {/* Poster Container */}
      <div
        ref={posterRef}
        className="relative w-[400px] h-[600px] bg-gradient-to-b from-blue-50 to-white shadow-xl border-8 rounded-lg mx-auto overflow-hidden"
        style={{ borderColor: themeColor }}
      >
        {/* Logo */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
          <img src={logo} alt="School Logo" className="w-24 h-24 object-contain" />
        </div>

        {/* Festival Text */}
        <div className="absolute top-36 w-full text-center px-6">
          <h3
            className="text-lg text-gray-600 italic"
            style={{ fontFamily: "'Dancing Script', cursive" }}
          >
            Happy
          </h3>
          <h1
            className="text-4xl font-extrabold mt-1"
            style={{ color: themeColor, fontFamily: "'Great Vibes', cursive" }}
          >
            Janmashtami
          </h1>
          <p
            className="text-gray-600 text-sm mt-3 leading-relaxed"
            style={{ fontFamily: "'Dancing Script', cursive" }}
          >
            May Lord Krishna always bless us with happiness, love & peace.
          </p>
        </div>

        {/* Main Image */}
        <div className="absolute bottom-24 w-full flex justify-center">
          <img
            src={mainImage}
            alt="Krishna"
            className="w-48 h-auto drop-shadow-lg"
          />
        </div>

        {/* Footer */}
        <div
          className="absolute bottom-0 w-full text-white text-sm font-medium py-3 px-2"
          style={{ background: themeColor, fontFamily: "'Dancing Script', cursive" }}
        >
          www.yourschool.com | +91 99999 99999
        </div>
      </div>

      <button
        onClick={downloadPoster}
        className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700"
      >
        Download Poster
      </button>
    </div>
  );
}
