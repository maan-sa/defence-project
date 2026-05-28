import { useState, useEffect } from 'react';
import Tesseract from 'tesseract.js';
import exifr from 'exifr';

export const ImagePicker = ({ onImageProcessed }) => {
  const [preview, setPreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [processedData, setProcessedData] = useState(null);
  const [manualLocation, setManualLocation] = useState({ latitude: '', longitude: '', name: '' });

  // Update parent whenever data changes
  useEffect(() => {
    if (processedData) {
      onImageProcessed({
        ...processedData,
        location: (manualLocation.latitude || manualLocation.longitude) 
          ? { ...manualLocation, source: 'MANUAL' } 
          : processedData.exifLocation
      });
    }
  }, [processedData, manualLocation, onImageProcessed]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setProcessing(true);
    setPreview(URL.createObjectURL(file));

    try {
      const gps = await exifr.gps(file);
      let exifLocation = gps ? { latitude: gps.latitude, longitude: gps.longitude, source: 'EXIF' } : null;

      const { data: { text } } = await Tesseract.recognize(file, 'eng');
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setProcessedData({
          arrayBuffer: reader.result,
          ocrText: text,
          exifLocation: exifLocation,
          mimeType: file.type
        });
        setProcessing(false);
      };
      reader.readAsArrayBuffer(file);

    } catch (err) {
      console.error('Image processing error:', err);
      setProcessing(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      
      {preview && (
        <div style={{ position: 'relative' }}>
          <img src={preview} alt="Selected" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '4px' }} />
          {processing && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Processing...</div>}
        </div>
      )}

      <div style={{ borderTop: '1px solid #eee', paddingTop: '0.5rem' }}>
        <p style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Manual Location Tagging (Optional):</p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input placeholder="Lat" value={manualLocation.latitude} onChange={e => setManualLocation({...manualLocation, latitude: e.target.value})} style={{ width: '30%', padding: '4px' }} />
          <input placeholder="Long" value={manualLocation.longitude} onChange={e => setManualLocation({...manualLocation, longitude: e.target.value})} style={{ width: '30%', padding: '4px' }} />
          <input placeholder="Name" value={manualLocation.name} onChange={e => setManualLocation({...manualLocation, name: e.target.value})} style={{ width: '40%', padding: '4px' }} />
        </div>
      </div>
    </div>
  );
};
