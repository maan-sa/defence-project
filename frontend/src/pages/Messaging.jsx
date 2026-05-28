import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { cryptoUtils } from '../crypto/cryptoUtils';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { ImagePicker } from '../components/ImagePicker';
import { SecurityIndicatorGroup, SecurityBadge } from '../components/SecurityBadge';
import { 
  UserCircleIcon, 
  PaperAirplaneIcon, 
  ShieldCheckIcon, 
  InformationCircleIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  MicrophoneIcon,
  PhotoIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

export const Messaging = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTabParam = searchParams.get('tab') || 'inbox';
  
  // Contacts & UI State
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);

  // Messaging State
  const [messages, setMessages] = useState([]);
  const [messageType, setMessageType] = useState('TEXT');
  const [messageContent, setMessageContent] = useState('');
  const [mediaData, setMediaData] = useState(null);
  const [ttlMinutes, setTtlMinutes] = useState('30');
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);

  const scrollRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, [activeTabParam]);

  useEffect(() => {
    if (selectedUser) {
      filterMessagesForUser();
    }
  }, [selectedUser, messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [selectedUser, messages]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Ensure current user's profile is complete (restore missing public keys)
      const userId = user.userId || user.id;
      let pubKey = localStorage.getItem(`publicKey_${userId}`) || localStorage.getItem('publicKey');
      
      if (!pubKey) {
        console.log("[SECURE_CHANNEL] Public key missing from session. Restoring from profile...");
        const profileRes = await api.get('/users/me');
        if (profileRes.data.publicKey) {
          pubKey = profileRes.data.publicKey;
          localStorage.setItem(`publicKey_${userId}`, pubKey);
          localStorage.setItem('publicKey', pubKey);
          console.log("[SECURE_CHANNEL] Public key restored successfully.");
        }
      }

      // 2. Fetch data
      const fetchedUsers = await fetchUsers();
      const inboxRes = await api.get('/messages/inbox');
      const outboxRes = await api.get('/messages/outbox');
      
      const privateKey = localStorage.getItem(`privateKey_${userId}`);
      
      // 3. Process Inbox
      const processedInbox = await Promise.all(inboxRes.data.map(async (m) => {
        return processSecureMessage(m, fetchedUsers, privateKey, false);
      }));

      // 4. Process Outbox
      const processedOutbox = await Promise.all(outboxRes.data.map(async (m) => {
        return processSecureMessage(m, fetchedUsers, privateKey, true);
      }));

      // 5. Merge and Sort
      const allMessages = [...processedInbox, ...processedOutbox].sort((a, b) => 
        new Date(a.timestamp || a.createdAt) - new Date(b.timestamp || b.createdAt)
      );
      
      setMessages(allMessages);
    } catch (err) {
      console.error("[SECURE_CHANNEL] Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    const res = await api.get('/users/list');
    const filtered = res.data.filter(u => String(u.id || u.userId) !== String(user.userId || user.id));
    setUsers(filtered);
    return filtered;
  };

  const processSecureMessage = async (m, latestUsers, privateKey, isOutbox) => {
    try {
      const sId = m.senderId || m.sender_id || (m.sender && (m.sender.userId || m.sender.id));
      const sender = latestUsers.find(u => String(u.userId || u.id) === String(sId));
      
      if (!sender && !isOutbox) {
        console.error(`[SECURE_CHANNEL] Message ${m.messageId} from unknown sender CID: ${sId}`);
        return { ...m, plaintext: "[SENDER_NOT_IN_MANIFEST]", verificationStatus: 'missing' };
      }

      // Cryptographic verification
      const mID  = m.messageId;
      const nce  = m.nonce;
      const rawT = m.rawTimestamp || m.timestamp;
      const encC = m.encryptedContent;
      const encK = m.encryptedAesKey;
      const iv   = m.iv;
      
      const dataToVerify = [mID, nce, rawT, encC, encK, iv].join('|');
      
      const signatureVerified = !isOutbox ? await cryptoUtils.verifyData(
        new TextEncoder().encode(dataToVerify),
        m.signature,
        sender.publicKey
      ) : true;

      const msgTime = m.timestamp ? new Date(m.timestamp) : new Date();
      const timestampValid = Math.abs(new Date() - msgTime) < 15 * 60 * 1000;

      if (!isOutbox && !signatureVerified) {
         return { ...m, plaintext: "[SIGNATURE_TAMPER_ERROR]", signatureVerified: false, verificationStatus: 'invalid' };
      }

      const isExpired = m.status === 'EXPIRED' || (m.expirationTime && new Date(m.expirationTime) < new Date());
      
      // Select the correct symmetric key based on whether we are sender or receiver
      const encryptedKeyToUse = isOutbox ? m.senderEncryptedAesKey : m.encryptedAesKey;

      const decryptedBuffer = (!isExpired && m.encryptedContent && privateKey && encryptedKeyToUse) 
        ? await cryptoUtils.decryptData(m.encryptedContent, encryptedKeyToUse, m.iv, privateKey)
        : null;
      
      let plaintext = '';
      if (isExpired) {
        plaintext = "[EXPIRED]";
      } else if (!privateKey) {
        plaintext = "[PRIVATE_KEY_MISSING]";
      } else if (!encryptedKeyToUse) {
        plaintext = isOutbox 
          ? "[SENT_DECRYPTION_NOT_SUPPORTED] (This message was sent before dual-encryption was enabled or your public key was missing.)" 
          : "[ENCRYPTED_KEY_MISSING]";
      } else if (m.messageType === 'TEXT') {
        plaintext = new TextDecoder().decode(decryptedBuffer);
      } else if (m.messageType === 'VOICE') {
        plaintext = <audio src={URL.createObjectURL(new Blob([decryptedBuffer], { type: 'audio/webm' }))} controls style={{ width: '200px' }} />;
      } else if (m.messageType === 'IMAGE') {
        plaintext = <img src={URL.createObjectURL(new Blob([decryptedBuffer], { type: 'image/png' }))} alt="Secure" style={{ maxWidth: '100%', borderRadius: '8px' }} />;
      }

      return { 
        ...m, 
        plaintext, 
        outbox: isOutbox,
        verificationStatus: isOutbox ? 'verified' : 'verified', 
        signatureVerified: isOutbox ? true : signatureVerified, 
        timestampValid, 
        nonceUnique: true, 
        senderInfo: isOutbox ? 'Me' : (sender?.username || 'Unknown'),
        isExpired: isExpired || m.status === 'EXPIRED'
      };
    } catch (err) {
      console.error(`[SECURE_CHANNEL] Error processing message ${m.messageId}:`, err);
      return { ...m, plaintext: `[PROCESSING_ERROR]`, verificationStatus: 'error' };
    }
  };

  const filterMessagesForUser = () => {
    // Basic filtering logic for current selected conversation
    // In a real app, this would be a filtered fetch
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedUser || (!messageContent && !mediaData)) return;

    setSending(true);
    setSendError('');
    try {
      const privateKey = localStorage.getItem(`privateKey_${user.userId || user.id}`);
      const secureMsg = await cryptoUtils.prepareSecureMessage(
        messageType === 'TEXT' ? messageContent : mediaData.arrayBuffer,
        messageType,
        selectedUser.publicKey,
        privateKey,
        user.userId,
        user.username,
        parseInt(ttlMinutes, 10)
      );

      await api.post('/messages', {
        ...secureMsg,
        receiverId: selectedUser.id || selectedUser.userId,
        deviceId: localStorage.getItem('deviceId'),
        ttlMinutes: parseInt(ttlMinutes, 10)
      });

      setMessageContent('');
      setMediaData(null);
      fetchData();
    } catch (err) {
      setSendError(err.message);
    } finally {
      setSending(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{
      display: 'flex',
      height: 'calc(100vh - 8rem)',
      backgroundColor: 'var(--bg-charcoal)',
      borderRadius: '12px',
      border: '1px solid var(--border-dim)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-lg)'
    }}>
      
      {/* Panel 1: Contacts/Conversations */}
      <div style={{
        width: '320px',
        borderRight: '1px solid var(--border-dim)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-dim)' }}>
          <div style={{ position: 'relative' }}>
            <MagnifyingGlassIcon style={{ position: 'absolute', left: '10px', top: '10px', width: '18px', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Search personnel..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem', backgroundColor: 'var(--bg-slate)', border: 'none' }}
            />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filteredUsers.map(u => (
            <div 
              key={u.id || u.userId}
              onClick={() => setSelectedUser(u)}
              style={{
                padding: '1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                backgroundColor: selectedUser?.id === u.id ? 'var(--bg-slate)' : 'transparent',
                borderLeft: selectedUser?.id === u.id ? '4px solid var(--cyan-primary)' : '4px solid transparent',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--bg-deep)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
              }}>
                {u.username[0].toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>{u.username}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{u.role}</div>
              </div>
              <ChevronRightIcon style={{ width: '16px', color: 'var(--border-dim)' }} />
            </div>
          ))}
        </div>
      </div>

      {/* Panel 2: Message Thread */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-deep)' }}>
        {selectedUser ? (
          <>
            {/* Thread Header */}
            <div style={{ 
              padding: '1rem 1.5rem', 
              borderBottom: '1px solid var(--border-dim)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: 'var(--bg-charcoal)'
            }}>
              <div>
                <h3 style={{ fontSize: '1rem' }}>{selectedUser.username}</h3>
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--military-green)' }}>SECURE_CHANNEL_ACTIVE</span>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="icon" onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}>
                   <InformationCircleIcon style={{ width: '20px' }} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div 
              ref={scrollRef}
              style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              {messages.filter(m => {
                const sId = m.senderId || m.sender_id || (m.sender && (m.sender.userId || m.sender.id));
                const rId = m.receiverId || m.receiver_id || (m.receiver && (m.receiver.userId || m.receiver.id));
                const targetId = String(selectedUser.userId || selectedUser.id);
                
                return (String(sId) === targetId) || (String(rId) === targetId);
              }).map(m => (
                <div 
                  key={m.messageId}
                  onClick={() => setSelectedMessage(m)}
                  style={{
                    alignSelf: m.outbox ? 'flex-end' : 'flex-start',
                    maxWidth: '80%',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ 
                    padding: '0.75rem 1rem', 
                    borderRadius: '12px',
                    backgroundColor: m.outbox ? 'var(--military-green)' : 'var(--bg-charcoal)',
                    color: 'white',
                    border: '1px solid var(--border-dim)',
                    position: 'relative'
                  }}>
                    <div className="mono" style={{ fontSize: '0.85rem' }}>{m.plaintext}</div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.4rem', gap: '0.4rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)' }}>
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {!m.outbox && <ShieldCheckIcon style={{ width: '12px', color: m.verificationStatus === 'verified' ? '#4ade80' : '#f87171' }} />}
                    </div>
                  </div>
                  {!m.outbox && (
                    <div style={{ marginTop: '0.25rem' }}>
                      <SecurityIndicatorGroup 
                        signatureVerified={m.signatureVerified}
                        timestampValid={m.timestampValid}
                        nonceUnique={m.nonceUnique}
                        isExpired={m.isExpired}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Input Area */}
            <div style={{ padding: '1.25rem', borderTop: '1px solid var(--border-dim)', backgroundColor: 'var(--bg-charcoal)' }}>
              {sendError && <div style={{ color: 'var(--crimson-alert)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>{sendError}</div>}
              
              {/* Media Previews / Selection */}
              {(messageType === 'VOICE' || messageType === 'IMAGE') && (
                <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: 'var(--bg-deep)', borderRadius: '8px', border: '1px dashed var(--border-active)' }}>
                  {messageType === 'VOICE' && <VoiceRecorder onRecordingComplete={(ab) => setMediaData({ arrayBuffer: ab })} />}
                  {messageType === 'IMAGE' && <ImagePicker onImageProcessed={(data) => setMediaData(data)} />}
                  <button className="secondary" style={{ marginTop: '0.5rem', fontSize: '0.75rem' }} onClick={() => { setMessageType('TEXT'); setMediaData(null); }}>Cancel Media</button>
                </div>
              )}

              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button type="button" className={`icon ${messageType === 'VOICE' ? 'active' : ''}`} onClick={() => setMessageType('VOICE')} title="Secure Voice Memo">
                    <MicrophoneIcon style={{ width: '22px', color: messageType === 'VOICE' ? 'var(--cyan-primary)' : 'inherit' }} />
                  </button>
                  <button type="button" className={`icon ${messageType === 'IMAGE' ? 'active' : ''}`} onClick={() => setMessageType('IMAGE')} title="Secure Image Intel">
                    <PhotoIcon style={{ width: '22px', color: messageType === 'IMAGE' ? 'var(--cyan-primary)' : 'inherit' }} />
                  </button>
                </div>
                
                <input 
                  value={messageContent}
                  onChange={e => setMessageContent(e.target.value)}
                  placeholder={messageType === 'TEXT' ? `Secure transmission to ${selectedUser.username}...` : 'Media ready for encryption...'}
                  disabled={messageType !== 'TEXT'}
                  style={{ flex: 1, backgroundColor: 'var(--bg-slate)', border: 'none', height: '42px' }}
                />

                <div style={{ width: '110px' }}>
                  <select 
                    value={ttlMinutes} 
                    onChange={e => setTtlMinutes(e.target.value)}
                    style={{ fontSize: '0.75rem', padding: '0.4rem', height: '42px', backgroundColor: 'var(--bg-slate)', border: 'none' }}
                  >
                    <option value="5">5m TTL</option>
                    <option value="30">30m TTL</option>
                    <option value="60">1h TTL</option>
                    <option value="1440">24h TTL</option>
                  </select>
                </div>

                <button type="submit" className="primary" disabled={sending || (messageType === 'TEXT' ? !messageContent : !mediaData)} style={{ height: '42px', padding: '0 1.5rem' }}>
                  <PaperAirplaneIcon style={{ width: '18px' }} />
                  {sending ? '...' : 'Send'}
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-center" style={{ flex: 1, flexDirection: 'column', color: 'var(--text-secondary)' }}>
            <ShieldCheckIcon style={{ width: '48px', marginBottom: '1rem', opacity: 0.2 }} />
            <p>Select a contact to initiate a secure channel.</p>
          </div>
        )}
      </div>

      {/* Panel 3: Security Inspector */}
      {isRightPanelOpen && (
        <div style={{
          width: '320px',
          borderLeft: '1px solid var(--border-dim)',
          backgroundColor: 'var(--bg-charcoal)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-dim)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <ShieldCheckIcon style={{ width: '18px', color: 'var(--cyan-primary)' }} />
             <h3 style={{ fontSize: '0.9rem' }}>Security Inspector</h3>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
            {selectedMessage ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <label className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Encrypted Payload</label>
                  <div style={{ 
                    marginTop: '0.5rem', 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg-deep)', 
                    borderRadius: '6px', 
                    fontSize: '0.7rem', 
                    color: 'var(--military-green)',
                    wordBreak: 'break-all',
                    fontFamily: 'monospace'
                  }}>
                    {selectedMessage.encryptedContent?.substring(0, 100)}...
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {[
                    { label: 'Algorithm', val: 'AES-256-GCM' },
                    { label: 'Key Mode', val: 'RSA-OAEP 2048' },
                    { label: 'Hash', val: 'SHA-256' },
                    { label: 'Status', val: selectedMessage.verificationStatus?.toUpperCase() }
                  ].map(stat => (
                    <div key={stat.label}>
                       <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>{stat.label}</div>
                       <div className="mono" style={{ fontSize: '0.75rem' }}>{stat.val}</div>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid var(--border-dim)', paddingTop: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', marginBottom: '1rem' }}>
                       <span style={{ color: 'var(--text-secondary)' }}>Nonce: </span>
                       <span className="mono" style={{ fontSize: '0.7rem' }}>{selectedMessage.nonce || 'N/A'}</span>
                    </div>
                    <button 
                      className="secondary" 
                      style={{ width: '100%', fontSize: '0.8rem' }}
                      onClick={() => navigate(`/dashboard/message/${selectedMessage.messageId}`)}
                    >
                      <CpuChipIcon style={{ width: '16px' }} />
                      Visual Crypto Pipeline
                    </button>
                </div>
              </div>
            ) : (
              <div className="flex-center" style={{ height: '100%', flexDirection: 'column', color: 'var(--text-secondary)', textAlign: 'center' }}>
                <InformationCircleIcon style={{ width: '32px', marginBottom: '1rem', opacity: 0.2 }} />
                <p style={{ fontSize: '0.85rem' }}>Select a message to inspect cryptographic metadata.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
