// import React, { useRef, useState } from "react";
// import { QRCodeCanvas } from "qrcode.react";
// import * as htmlToImage from "html-to-image";

// // School data from your CSV
// const schools = [
// //   {
// //     name: "Blue Bells",
// //     logo: "https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcS_tChiU9_ctenUf_c7vaiOzgFgoHATv6Q2ErWF0pABWE-e6XCm",
// //     image: "https://i.pinimg.com/736x/29/ee/25/29ee25ebbe7e38cea3e117cd7830550e.jpg",
// //     image2:
// //       "https://static.bankbazaar.com/images/india/infographic/varamahalakshmi-vratam.webp",
// //     registrationLink: "https://example.com",
// //     phone: "+919876543210",
// //     address: "123 Education St",
// //   },
//   {
//     name: "Sri Chaitanya School",
//     logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqRx43-vajk9Kd1JWmwS_6wf18q-vb02l5RA&s",
//     image: "https://png.pngtree.com/png-clipart/20240629/original/pngtree-happy-krishna-janmashtami-png-image_15444136.png",
//     image2:
//       "https://thumbs.dreamstime.com/b/illustration-happy-krishna-janmashtami-background-pots-bansu-illustration-happy-krishna-janmashtami-background-355278719.jpg",
//     registrationLink: "https://register.com",
//     phone: "+919876543211",
//     address: "456 Learning Ave",
//   },
//   {
//     name: "Narayana School",
//     logo: "https://content.jdmagicbox.com/v2/comp/rangareddy/w4/040pxx40.xx40.170919143220.h4w4/catalogue/narayana-e-techno-school-rangareddy-schools-0ccmio7twr.jpg",
//     image: "https://png.pngtree.com/png-vector/20240821/ourmid/pngtree-janmashtami-lord-krishna-religious-festival-design-on-transparent-background-png-image_13579703.png",
//     image2:
//       "https://img.freepik.com/premium-photo/illustration-happy-krishna-janmashtami-background-with-pots-bansu_945369-21815.jpg",
//     registrationLink: "https://register.com",
//     phone: "+919876543212",
//     address: "789 Wisdom Road",
//   },
// ];

// export default function PosterGenerator() {
//   const posterRef = useRef();
//   const [selectedSchool, setSelectedSchool] = useState(schools[0]);

//   const downloadPoster = () => {
//     if (posterRef.current) {
//       htmlToImage
//         .toPng(posterRef.current, { pixelRatio: 3 })
//         .then((dataUrl) => {
//           const link = document.createElement("a");
//           link.download = `${selectedSchool.name}-poster.png`;
//           link.href = dataUrl;
//           link.click();
//         })
//         .catch((err) => console.error("Error generating image:", err));
//     }
//   };

//   return (
//     <div className="flex flex-col items-center gap-6 p-10 bg-gray-50 min-h-screen">
//       {/* Dropdown */}
//       <select
//         className="mb-4 px-4 py-2 border-2 border-teal-600 rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-teal-400"
//         value={selectedSchool.name}
//         onChange={(e) => {
//           const school = schools.find((s) => s.name === e.target.value);
//           setSelectedSchool(school);
//         }}
//       >
//         {schools.map((school, idx) => (
//           <option key={idx} value={school.name}>
//             {school.name}
//           </option>
//         ))}
//       </select>

//       {/* Poster */}
//       <div
//         ref={posterRef}
//         className="relative w-[500px] h-[650px] bg-gradient-to-b from-yellow-50 via-pink-100 to-orange-100 border-4 border-yellow-600 shadow-2xl rounded-2xl overflow-hidden"
//       >
//         {/* Background Image */}
//         <img
//           src={selectedSchool.image2}
//           alt="Background"
//           className="absolute inset-0 w-full h-full object-cover opacity-70"
//         />

//         {/* Logo */}
//         <img
//           src={selectedSchool.logo}
//           alt="School Logo"
//           className="absolute top-6 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full border-4 border-white shadow-xl bg-white p-1"
//         />

//         {/* Title */}
//         <h1
//           style={{ fontFamily: '"Dancing Script", cursive', fontWeight: 900 }}
//           className="absolute top-30 w-full text-center text-4xl text-teal-800 drop-shadow-lg"
//         >
//           Happy Krishna Janmashtami
//         </h1>

//         {/* Subtext */}
//         <p
//           style={{ fontFamily: '"Roboto", sans-serif', fontWeight: 500 }}
//           className="absolute top-45 w-full px-6 text-center text-lg text-gray-700"
//         >
//           May Lord Krishna bless your life with happiness, peace, and love.
//         </p>

//         {/* Main Image */}
//         <img
//           src={selectedSchool.image}
//           alt="Main"
//           className="absolute bottom-28 left-1/2 -translate-x-1/2 w-[280px] h-[280px] object-contain drop-shadow-lg"
//         />

//         {/* Footer */}
//         <div className="absolute bottom-0 w-full bg-teal-700 text-white py-6 text-left  text-base font-semibold tracking-wide">
//           {selectedSchool.name} | {selectedSchool.phone} | {selectedSchool.address}
//         </div>

//         {/* QR Code */}
//         <div className="absolute bottom-3 right-0 bg-white p-2 rounded-lg shadow-xl">
//           <QRCodeCanvas value={selectedSchool.registrationLink} size={40} />
//         </div>
//       </div>

//       {/* Download Button */}
//       {/* <button
//         onClick={downloadPoster}
//         className="px-6 py-3 bg-teal-600 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-teal-700 transition-all"
//       >
//         Download Poster
//       </button> */}
//     </div>
//   );
// }
import React, { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";

// Local images
import srichitanya from "../src/assets/srichitanya.png";
import narayana from "../src/assets/narayana.png";
import logo from "../src/assets/sri_logo.png";
import belllogo from "../src/assets/bluebell_logo.png";
import narayanalogo from "../src/assets/narayana_logo.png";
import { FaYoutube, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";


const schools = [
  {
    name: "Sri Chaitanya School",
    logo: logo,
    heading: "Happy Independence Day",
    subHeading: "Celebrating 78 Years of Freedom",
    contentImage: srichitanya,
    phone: "+91 9876543210",
    address: "456 Learning Ave, City",
  },
  {
    name: "Narayana School",
    logo: narayanalogo,
    heading: "Proud to be Indian",
    subHeading: "Saluting Our Heroes of Freedom",
    contentImage: narayana,
    phone: "+91 9123456780",
    address: "789 Wisdom Road, City",
  },
  {
    name: "Blue Bells School",
    logo: belllogo,
    heading: "Happy Independence Day",
    subHeading: "Celebrating 78 Years of Freedom",
    contentImage:
      narayana,
    phone: "+91 9988776655",
    address: "123 Education St, City",
  },
];

export default function PosterGenerator() {
  const posterRef = useRef();
  const [selectedSchool, setSelectedSchool] = useState(schools[0]);

  // Download Poster
  const downloadPoster = () => {
    if (posterRef.current) {
      htmlToImage
        .toPng(posterRef.current, { pixelRatio: 3 })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = `${selectedSchool.name}-independence-poster.png`;
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => console.error("Error generating image:", err));
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-10 bg-gray-50 min-h-screen font-sans">
      {/* Dropdown */}
      <select
        className="mb-4 px-4 py-2 border-2 border-orange-600 rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-green-400"
        value={selectedSchool.name}
        onChange={(e) => {
          const school = schools.find((s) => s.name === e.target.value);
          setSelectedSchool(school);
        }}
      >
        {schools.map((school, idx) => (
          <option key={idx} value={school.name}>
            {school.name}
          </option>
        ))}
      </select>

      {/* Poster */}
      <div
        ref={posterRef}
        className="relative w-[430px] h-[500px] bg-gradient-to-b from-orange-500 via-white to-green-500 border-4 border-white shadow-2xl rounded-2xl overflow-hidden flex flex-col items-center text-center"
      >
        {/* Top Logo */}
        <img
          src={selectedSchool.logo}
          alt="School Logo"
          className="w-1/5 h-auto mt-0 object-contain "
        />

  <div className="px-6 mt-6">
  {/* Heading with Vibrant Tricolor Gradient and Shadow */}
  <h1
    style={{ fontFamily: '"Dancing Script", cursive', fontWeight: 900 }}
    className="text-4xl bg-gradient-to-r from-orange-600 via-yellow-300 to-green-700 bg-clip-text text-transparent 
               drop-shadow-[3px_3px_6px_rgba(0,0,0,0.7)]"
  >
    {selectedSchool.heading}
  </h1>

  {/* Subheading with Bold White + Glow */}
  <p
    style={{ fontFamily:  '"Dancing Script", cursive', fontWeight: 800 }}
    className="mt-2 text-2xl text-white drop-shadow-[2px_2px_5px_rgba(0,0,0,0.8)]"
  >
    {selectedSchool.subHeading}
  </p>
</div>


        {/* Main Content Image */}
        <img
          src={selectedSchool.contentImage}
          alt="Independence Day"
          className="w-90  h-80 object-contain drop-shadow-xl mb-25 "
        />

        {/* Footer (Yesterday Style) */}
      {/* Footer */}
<div className="absolute bottom-0 w-full text-white py-0 text-center text-base font-semibold tracking-wide flex flex-col items-center">


  {/* Social Media Icons */}
  <div className=" flex flex justify-end gap-4 mt-2 text-2xl">
    <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="text-red-500 hover:scale-110 transition-transform">
      <FaYoutube />
    </a>
    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:scale-110 transition-transform">
      <FaInstagram />
    </a>
    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:scale-110 transition-transform">
      <FaLinkedin />
    </a>
    <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:scale-110 transition-transform">
      <FaTwitter />
    </a>
  </div>
    <div className="text-sm py-4">
    {selectedSchool.name} | {selectedSchool.phone} | {selectedSchool.address}
  </div>
</div>

      </div>

      {/* Download Button */}
      <button
        onClick={downloadPoster}
        className="px-6 py-3 bg-orange-600 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-orange-700 transition-all"
      >
        Download Poster
      </button>
    </div>
  );
}

