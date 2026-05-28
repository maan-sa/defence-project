const str2ab = (str) => {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0, strLen = str.length; i < strLen; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
};

const ab2str = (buf) => {
  return String.fromCharCode.apply(null, new Uint8Array(buf));
};

const arrayBufferToBase64 = (buffer) => {
  return btoa(ab2str(buffer));
};

const base64ToArrayBuffer = (base64) => {
  return str2ab(atob(base64));
};

export const cryptoUtils = {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  generateKeyPair: async () => {
    const keyPair = await window.crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["encrypt", "decrypt"]
    );
    
    const publicKeyBuffer = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
    const privateKeyBuffer = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
    
    return {
      publicKey: arrayBufferToBase64(publicKeyBuffer),
      privateKey: arrayBufferToBase64(privateKeyBuffer)
    };
  },

  importPublicKey: async (base64Key, purpose = 'encrypt') => {
    const buffer = base64ToArrayBuffer(base64Key);
    const algo = purpose === 'encrypt' ? { name: "RSA-OAEP", hash: "SHA-256" } : { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    return await window.crypto.subtle.importKey("spki", buffer, algo, false, [purpose === 'encrypt' ? "encrypt" : "verify"]);
  },

  importPrivateKey: async (base64Key, purpose = 'decrypt') => {
    const buffer = base64ToArrayBuffer(base64Key);
    const algo = purpose === 'decrypt' ? { name: "RSA-OAEP", hash: "SHA-256" } : { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
    return await window.crypto.subtle.importKey("pkcs8", buffer, algo, false, [purpose === 'decrypt' ? "decrypt" : "sign"]);
  },

  encryptData: async (data, publicKeyBase64, senderPublicKeyBase64 = null) => {
    const publicKey = await cryptoUtils.importPublicKey(publicKeyBase64, 'encrypt');
    const aesKey = await window.crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt"]
    );
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encryptedPayload = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      aesKey,
      data
    );
    const aesKeyRaw = await window.crypto.subtle.exportKey("raw", aesKey);
    
    // Encrypt for Receiver
    const encryptedAesKey = await window.crypto.subtle.encrypt(
      { name: "RSA-OAEP" },
      publicKey,
      aesKeyRaw
    );

    let senderEncryptedAesKey = null;
    if (senderPublicKeyBase64) {
      const senderPublicKey = await cryptoUtils.importPublicKey(senderPublicKeyBase64, 'encrypt');
      const senderEncKeyBuffer = await window.crypto.subtle.encrypt(
        { name: "RSA-OAEP" },
        senderPublicKey,
        aesKeyRaw
      );
      senderEncryptedAesKey = arrayBufferToBase64(senderEncKeyBuffer);
    }

    return {
      encryptedContent: arrayBufferToBase64(encryptedPayload),
      encryptedAesKey: arrayBufferToBase64(encryptedAesKey),
      senderEncryptedAesKey,
      iv: arrayBufferToBase64(iv)
    };
  },

  decryptData: async (encryptedData, encryptedAesKeyBase64, ivBase64, privateKeyBase64) => {
    const encryptedPayload = base64ToArrayBuffer(encryptedData);
    const encryptedAesKey = base64ToArrayBuffer(encryptedAesKeyBase64);
    const iv = base64ToArrayBuffer(ivBase64);
    const privateKey = await cryptoUtils.importPrivateKey(privateKeyBase64, 'decrypt');
    
    const aesKeyRaw = await window.crypto.subtle.decrypt(
      { name: "RSA-OAEP" },
      privateKey,
      encryptedAesKey
    );
    
    const aesKey = await window.crypto.subtle.importKey(
      "raw",
      aesKeyRaw,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    
    return await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: new Uint8Array(iv) },
      aesKey,
      encryptedPayload
    );
  },

  signData: async (data, privateKeyBase64) => {
    const privateKey = await cryptoUtils.importPrivateKey(privateKeyBase64, 'sign');
    const signature = await window.crypto.subtle.sign(
      { name: "RSASSA-PKCS1-v1_5" },
      privateKey,
      data
    );
    return arrayBufferToBase64(signature);
  },

  verifyData: async (data, signatureBase64, publicKeyBase64) => {
    const publicKey = await cryptoUtils.importPublicKey(publicKeyBase64, 'verify');
    const signatureBuffer = base64ToArrayBuffer(signatureBase64);
    return await window.crypto.subtle.verify(
      { name: "RSASSA-PKCS1-v1_5" },
      publicKey,
      signatureBuffer,
      data
    );
  },

  encrypt: async (plaintext, publicKeyBase64) => {
    const encoded = new TextEncoder().encode(plaintext);
    const result = await cryptoUtils.encryptData(encoded, publicKeyBase64);
    return `${result.encryptedAesKey}:${result.iv}:${result.encryptedContent}`;
  },

  decrypt: async (ciphertextBase64, privateKeyBase64) => {
    const parts = ciphertextBase64.split(":");
    if (parts.length !== 3) throw new Error("Invalid format");
    const decrypted = await cryptoUtils.decryptData(parts[2], parts[0], parts[1], privateKeyBase64);
    return new TextDecoder().decode(decrypted);
  },

  sign: async (content, privateKeyBase64) => {
    return await cryptoUtils.signData(new TextEncoder().encode(content), privateKeyBase64);
  },

  // --- NEW: STABLE DEVICE IDENTITY ---
  
  getOrCreateTerminalKey: async () => {
    let publicKey = localStorage.getItem('terminal_pub');
    let privateKey = localStorage.getItem('terminal_priv');
    
    if (publicKey && privateKey) {
      return { publicKey, privateKey };
    }
    
    console.log("[CRYPTO] Generating new terminal hardware identity...");
    const keys = await cryptoUtils.generateKeyPair();
    localStorage.setItem('terminal_pub', keys.publicKey);
    localStorage.setItem('terminal_priv', keys.privateKey);
    return keys;
  },

  // --- NEW: PRIVATE KEY PROTECTION (WebAuthn PRF-based) ---
  
  encryptPrivateKey: async (privateKeyBase64, biometricKey) => {
    const rawKey = await window.crypto.subtle.importKey(
      "raw",
      biometricKey,
      { name: "AES-GCM" },
      false,
      ["encrypt"]
    );
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      rawKey,
      new TextEncoder().encode(privateKeyBase64)
    );
    return `${arrayBufferToBase64(iv)}:${arrayBufferToBase64(encrypted)}`;
  },

  decryptPrivateKey: async (encryptedPrivateKeyBase64, biometricKey) => {
    const parts = encryptedPrivateKeyBase64.split(":");
    if (parts.length !== 2) throw new Error("Invalid encrypted private key format");
    
    const iv = base64ToArrayBuffer(parts[0]);
    const ciphertext = base64ToArrayBuffer(parts[1]);
    const rawKey = await window.crypto.subtle.importKey(
      "raw",
      biometricKey,
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv },
      rawKey,
      ciphertext
    );
    return new TextDecoder().decode(decrypted);
  },

  prepareSecureMessage: async (rawData, messageType, receiverPublicKey, senderPrivateKey, senderId, senderUsername, lifetimeMinutes = null) => {
    const messageId = self.crypto.randomUUID();
    const nonce = self.crypto.randomUUID();
    const timestamp = new Date().toISOString();

    // 1. Fetch sender's public key
    const senderPublicKeyBase64 = localStorage.getItem(`publicKey_${senderId}`) || localStorage.getItem('publicKey');

    // 2. Encrypt raw data for BOTH receiver and sender
    const dataToEncrypt = typeof rawData === 'string' ? new TextEncoder().encode(rawData) : rawData;
    const { 
      encryptedContent, 
      encryptedAesKey, 
      senderEncryptedAesKey, 
      iv 
    } = await cryptoUtils.encryptData(dataToEncrypt, receiverPublicKey, senderPublicKeyBase64);

    // 3. Sign metadata (integrity)
    const dataToSign = [messageId, nonce, timestamp, encryptedContent, encryptedAesKey, iv].join('|');
    const signature = await cryptoUtils.signData(new TextEncoder().encode(dataToSign), senderPrivateKey);

    return {
      messageId,
      messageType,
      receiverId: null, // to be set by caller
      encryptedContent,
      encryptedAesKey,
      senderEncryptedAesKey,
      iv,
      signature,
      nonce,
      timestamp,
      ttlMinutes: lifetimeMinutes
    };
  }
};
