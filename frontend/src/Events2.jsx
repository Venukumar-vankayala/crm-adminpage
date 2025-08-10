import React, { useState } from 'react';
import axios from 'axios';

function Events2() {
  const [schoolName, setSchoolName] = useState('');
  const [posterURL, setPosterURL] = useState(null);
  const [error, setError] = useState(null);

  const generatePoster = async () => {
    if (!schoolName) {
      alert('Please select a school');
      return;
    }
    setPosterURL(null);
    setError(null);

    try {
      const response = await axios.post(
        'http://localhost:3020/api/generate',
        { schoolName },
        { responseType: 'blob' }
      );

      const blob = new Blob([response.data], { type: 'image/png' });
      const url = URL.createObjectURL(blob);
      setPosterURL(url);
    } catch (err) {
      console.error(err);
      setError('Failed to generate poster');
    }
  };

  return (
    <div className="flex flex-col items-center p-6 min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-yellow-100">
      <h2 className="text-4xl font-cursive text-purple-700 mb-6 drop-shadow-lg">
        🎨 Krishna Janmashtami 2025 Poster
      </h2>

      <select
        onChange={(e) => setSchoolName(e.target.value)}
        value={schoolName}
        className="w-72 p-3 mb-4 border-2 border-purple-400 rounded-lg shadow-md font-cursive text-lg focus:ring-2 focus:ring-purple-300"
      >
        <option value="">-- Select School --</option>
        <option value="Blue bells">Blue Bells</option>
        <option value="Sri chaitanya school">Sri Chaitanya School</option>
        <option value="Narayana School">Narayana School</option>
      </select>

      <button
        onClick={generatePoster}
        className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-lg font-cursive text-lg transition-all"
      >
        Generate Poster
      </button>

      {error && <p className="text-red-500 mt-2 font-cursive">{error}</p>}

      {posterURL && (
        <div className="mt-8 text-center">
          <img
            src={posterURL}
            alt="Generated Poster"
            className="w-[400px] rounded-xl shadow-2xl border-4 border-purple-300"
          />
          <a
            href={posterURL}
            download="poster.png"
            className="inline-block mt-4 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg shadow-md font-cursive text-lg transition-all"
          >
            ⬇️ Download Poster
          </a>
        </div>
      )}
    </div>
  );
}

export default Events2;
