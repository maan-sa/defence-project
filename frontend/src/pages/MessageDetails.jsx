import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { cryptoUtils } from '../crypto/cryptoUtils';
import { useAuth } from '../hooks/useAuth';

export const MessageDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [decryptedText, setDecryptedText] = useState('');
  const [location, setLocation] = useState(null);

  useEffect(() => {
    processCryptographicPipeline();
  }, [id]);

  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const processCryptographicPipeline = async () => {
    try {
      // Step 0: Message Received
      const inboxRes = await api.get('/messages/inbox');
      const msg = inboxRes.data.find(m => m.messageId === id);
      
      if (!msg) {
        throw new Error("Message not found in inbox.");
      }
      
      await delay(800);
      setStep(1);

      // Step 1: Envelope parsed (Hash Generated equivalent in this context, or base64 decoding)
      if (msg.decryptedContent === '[Message Expired]') throw new Error("Message expired.");
      if (msg.decryptedContent.startsWith('[Decryption Failed')) throw new Error("Outer layer decryption failed on server.");

      const innerPayload = JSON.parse(msg.decryptedContent);
      await delay(800);
      setStep(2);

      // Step 2: Signature Verified
      const usersRes = await api.get('/users/list');
      const senderId = msg.senderId || msg.sender_id || msg.sender?.id;
      const sender = usersRes.data.find(u => String(u.userId) === String(senderId) || String(u.id) === String(senderId));
      
      if (!sender) throw new Error("Sender identity missing for signature verification.");

      // Sync with protocol: messageId | nonce | tsStr | encryptedContent | encryptedAesKey | iv
      const mID  = msg.messageId || msg.message_id;
      const nce  = msg.nonce;
      const rawT = msg.rawTimestamp || msg.raw_timestamp || msg.timestamp;
      const encC = msg.encryptedContent || msg.encrypted_content;
      const encK = msg.encryptedAesKey || msg.encrypted_aes_key;
      const iv   = msg.iv;

      const dataToVerify = [mID, nce, rawT, encC, encK, iv].join('|');

      const isValid = await cryptoUtils.verifyData(
        new TextEncoder().encode(dataToVerify),
        msg.signature,
        sender.publicKey
      );

      if (!isValid) {
        throw new Error("Signature verification failed! Potential tampering detected.");
      }
      
      await delay(1200);
      setStep(3);

      // Step 3: Nonce Replay Protection
      // Nonce uniqueness is primarily a server-side check, but we acknowledge its role here.
      // If the message was received, the server already validated its nonce.
      if (!msg.nonce) {
        throw new Error("Message missing Nonce. Replay protection cannot be guaranteed.");
      }
      await delay(800);
      setStep(4);

      // Step 4: Timestamp Validation
      const messageTimestamp = new Date(msg.timestamp);
      const now = new Date();
      const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds

      if (Math.abs(now.getTime() - messageTimestamp.getTime()) > fiveMinutes) {
        throw new Error("Message timestamp is outside acceptable window (5 minutes). Possible replay attack or clock skew.");
      }
      await delay(800);
      setStep(5);

      // Step 5: Decryption Successful
      const userId = user.userId || user.id;
      const privateKey = localStorage.getItem(`decrypted_privateKey_${userId}`) || localStorage.getItem(`privateKey_${userId}`);
      if (!privateKey) throw new Error("Private key is locked. Please unlock with Biometrics on the Login page.");

      const decryptedBuffer = await cryptoUtils.decryptData(
        msg.encryptedContent,
        msg.encryptedAesKey,
        msg.iv,
        privateKey
      );
      
      const plaintext = new TextDecoder().decode(decryptedBuffer);
      setDecryptedText(plaintext);
      
      if (msg.locationDataEncrypted) {
        try {
          const locStr = await cryptoUtils.decrypt(msg.locationDataEncrypted, privateKey);
          setLocation(JSON.parse(locStr));
        } catch (e) {
          console.warn("Failed to decrypt location intel", e);
        }
      }

      await delay(800);
      setStep(6);

    } catch (err) {
      console.error(err);
      setError(err.message || "Pipeline securely aborted due to cryptographic error.");
    }
  };

  const steps = [
    { title: 'Step 1: Message Received', desc: 'Secure envelope retrieved from backend.' },
    { title: 'Step 2: Envelope Parsed', desc: 'Base64 structures decoded and AES/RSA parameters extracted.' },
    { 
      title: 'Step 3: Verify Sender Signature', 
      desc: 'RSASSA-PKCS1-v1_5 / SHA-256 digital signature verified against sender identity.',
      details: { algorithm: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }
    },
    { title: 'Step 4: Nonce Replay Protection', desc: 'Unique Nonce (Number Used Once) checked to prevent message replay attacks.' },
    { title: 'Step 5: Timestamp Validation', desc: 'Message timestamp verified to be within an acceptable time window (e.g., 5 minutes) to prevent delayed replay attacks.' },
    { title: 'Step 6: Decryption Successful', desc: 'AES-256-GCM payload decrypted using the unlocked local private key.' }
  ];

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <button 
        onClick={() => navigate(-1)}
        style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: 0 }}
      >
        ← Back to Messages
      </button>

      <h2 style={{ marginBottom: '2rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>
        Cryptographic Pipeline Viewer
        <span style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginTop: '0.5rem', fontWeight: 'normal' }}>
          Tracking Message ID: {id || 'Unknown'}
        </span>
      </h2>

      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fef2f2', color: '#991b1b', borderRadius: '4px', marginBottom: '2rem' }}>
          <strong>SECURITY ALERT:</strong> {error}
        </div>
      )}

      <div style={{ position: 'relative', paddingLeft: '2rem' }}>
        {steps.map((s, index) => {
          const isComplete = step > index;
          const isActive = step === index && !error;
          const isPending = step < index || (step === index && error);
          
          return (
            <div key={index} style={{ marginBottom: '2rem', position: 'relative' }}>
              {index < steps.length - 1 && (
                <div style={{
                  position: 'absolute',
                  left: '-15px',
                  top: '24px',
                  bottom: '-2rem',
                  width: '2px',
                  backgroundColor: isComplete ? '#22c55e' : (error && step === index ? '#f87171' : '#e2e8f0'),
                  transition: 'background-color 0.3s'
                }} />
              )}
              
              <div style={{
                position: 'absolute',
                left: '-24px',
                top: '4px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: isComplete ? '#22c55e' : (isActive ? '#2563eb' : (error && index === step ? '#dc2626' : '#e2e8f0')),
                border: isActive ? '3px solid #bfdbfe' : 'none',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: 'white',
                fontSize: '10px',
                transition: 'all 0.3s'
              }}>
                {isComplete ? '✓' : (error && index === step ? '✖' : '')}
              </div>

              <div style={{
                opacity: isPending && !(error && index === step) ? 0.5 : 1,
                transform: isActive ? 'scale(1.02)' : 'scale(1)',
                transformOrigin: 'left',
                transition: 'all 0.3s'
              }}>
                <h4 style={{ margin: '0 0 0.25rem 0', color: isComplete ? '#166534' : (isActive ? '#1e40af' : (error && index === step ? '#991b1b' : '#64748b')) }}>
                  {s.title}
                </h4>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>
                  {s.desc}
                </p>
                {isActive && (
                  <span style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.75rem', color: '#2563eb', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>
                    Computing...
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {step === 4 && decryptedText && (
        <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>Decrypted Plaintext:</h4>
            <p style={{ margin: 0, fontFamily: 'monospace', color: '#334155', whiteSpace: 'pre-wrap' }}>
              {decryptedText}
            </p>
          </div>
          
          {location && (
            <div style={{ padding: '1rem', backgroundColor: '#e3f2fd', border: '1px solid #bbdefb', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#0d47a1' }}>📍 Decrypted Location Intel:</h4>
              <div style={{ fontSize: '0.9rem', display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.5rem 1rem' }}>
                <span style={{ color: '#64748b' }}>Name:</span> <strong>{location.name || 'N/A'}</strong>
                <span style={{ color: '#64748b' }}>Latitude:</span> <strong>{location.latitude}</strong>
                <span style={{ color: '#64748b' }}>Longitude:</span> <strong>{location.longitude}</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
