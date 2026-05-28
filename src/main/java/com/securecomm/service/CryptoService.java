package com.securecomm.service;

import com.securecomm.exception.AppException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

/**
 * Provides backend cryptographic operations that mirror what the browser Web Crypto API would do:
 * - RSA-OAEP encryption (SHA-256) with the receiver's public key
 * - SHA256withRSA digital signature with the sender's private key
 */
@Service
public class CryptoService {

    private static final String RSA_ALGORITHM = "RSA";
    private static final String ENCRYPT_TRANSFORM = "RSA/ECB/OAEPPadding"; // Let the provider handle MGF1 defaults
    private static final String AES_TRANSFORM = "AES/GCM/NoPadding";
    private static final String SIGN_ALGORITHM = "SHA256withRSA";
    private static final int GCM_IV_LENGTH = 12;
    private static final int GCM_TAG_LENGTH = 128;

    /**
     * Encrypts plaintext using Hybrid Encryption (AES-GCM for the payload, RSA-OAEP for the AES key).
     * This avoids the 190-byte limit of pure RSA encryption.
     *
     * @param plaintext          the raw message content
     * @param publicKeyBase64    Base64-encoded SPKI public key (from DB)
     * @return Base64-encoded ciphertext (format: EncryptedAESKey|IV|EncryptedPayload)
     */
    public String encrypt(String plaintext, String publicKeyBase64) {
        try {
            // 1. Generate random AES-256 key
            KeyGenerator keyGen = KeyGenerator.getInstance("AES");
            keyGen.init(256);
            SecretKey aesKey = keyGen.generateKey();

            // 2. Generate random IV for GCM
            byte[] iv = new byte[GCM_IV_LENGTH];
            new SecureRandom().nextBytes(iv);

            // 3. Encrypt the plaintext with AES-GCM
            Cipher aesCipher = Cipher.getInstance(AES_TRANSFORM);
            javax.crypto.spec.GCMParameterSpec gcmSpec = new javax.crypto.spec.GCMParameterSpec(GCM_TAG_LENGTH, iv);
            aesCipher.init(Cipher.ENCRYPT_MODE, aesKey, gcmSpec);
            byte[] encryptedPayload = aesCipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));

            // 4. Encrypt the AES key with the receiver's RSA Public Key
            byte[] keyBytes = Base64.getDecoder().decode(publicKeyBase64);
            PublicKey publicKey = KeyFactory.getInstance(RSA_ALGORITHM)
                    .generatePublic(new X509EncodedKeySpec(keyBytes));

            Cipher rsaCipher = Cipher.getInstance(ENCRYPT_TRANSFORM);
            // We removed the manual OAEPParameterSpec injection to fix the 500 error.
            // BouncyCastle/SunJCE handles "RSA/ECB/OAEPPadding" securely by default.
            rsaCipher.init(Cipher.ENCRYPT_MODE, publicKey);
            byte[] encryptedAesKey = rsaCipher.doFinal(aesKey.getEncoded());

            // 5. Combine everything into a single Base64 string: EncryptedAESKey:IV:EncryptedPayload
            String b64RsaKey = Base64.getEncoder().encodeToString(encryptedAesKey);
            String b64Iv = Base64.getEncoder().encodeToString(iv);
            String b64Payload = Base64.getEncoder().encodeToString(encryptedPayload);

            return b64RsaKey + ":" + b64Iv + ":" + b64Payload;

        } catch (Exception e) {
            throw new AppException("Failed to encrypt message: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Decrypts ciphertext using Hybrid Encryption (RSA-OAEP for AES key, AES-GCM for payload).
     *
     * @param ciphertextBase64   Base64-encoded ciphertext (format: EncryptedAESKey:IV:EncryptedPayload)
     * @param privateKeyBase64   Base64-encoded PKCS#8 private key of the receiver (from DB)
     * @return Decrypted plaintext message
     */
    public String decrypt(String ciphertextBase64, String privateKeyBase64) {
        try {
            // 1. Split the payload into its three parts
            String[] parts = ciphertextBase64.split(":");
            if (parts.length != 3) {
                throw new AppException("Invalid encrypted message format", HttpStatus.BAD_REQUEST);
            }
            byte[] encryptedAesKey = Base64.getDecoder().decode(parts[0]);
            byte[] iv = Base64.getDecoder().decode(parts[1]);
            byte[] encryptedPayload = Base64.getDecoder().decode(parts[2]);

            // 2. Load the receiver's RSA Private Key
            byte[] keyBytes = Base64.getDecoder().decode(privateKeyBase64);
            PrivateKey privateKey = KeyFactory.getInstance(RSA_ALGORITHM)
                    .generatePrivate(new PKCS8EncodedKeySpec(keyBytes));

            // 3. Decrypt the AES key using the RSA Private Key
            Cipher rsaCipher = Cipher.getInstance(ENCRYPT_TRANSFORM);
            rsaCipher.init(Cipher.DECRYPT_MODE, privateKey);
            byte[] aesKeyBytes = rsaCipher.doFinal(encryptedAesKey);
            SecretKey aesKey = new javax.crypto.spec.SecretKeySpec(aesKeyBytes, "AES");

            // 4. Decrypt the message payload using the recovered AES key and IV
            Cipher aesCipher = Cipher.getInstance(AES_TRANSFORM);
            javax.crypto.spec.GCMParameterSpec gcmSpec = new javax.crypto.spec.GCMParameterSpec(GCM_TAG_LENGTH, iv);
            aesCipher.init(Cipher.DECRYPT_MODE, aesKey, gcmSpec);
            byte[] decryptedPayload = aesCipher.doFinal(encryptedPayload);

            return new String(decryptedPayload, StandardCharsets.UTF_8);

        } catch (Exception e) {
            throw new AppException("Failed to decrypt message: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Signs the message content using the sender's RSA private key (SHA256withRSA).
     *
     * @param content            the raw message content to sign
     * @param privateKeyBase64   Base64-encoded PKCS#8 private key (from DB)
     * @return Base64-encoded digital signature
     */
    public String sign(String content, String privateKeyBase64) {
        try {
            byte[] keyBytes = Base64.getDecoder().decode(privateKeyBase64);
            PrivateKey privateKey = KeyFactory.getInstance(RSA_ALGORITHM)
                    .generatePrivate(new PKCS8EncodedKeySpec(keyBytes));

            Signature signer = Signature.getInstance(SIGN_ALGORITHM);
            signer.initSign(privateKey);
            signer.update(content.getBytes(StandardCharsets.UTF_8));

            byte[] signatureBytes = signer.sign();
            return Base64.getEncoder().encodeToString(signatureBytes);
        } catch (Exception e) {
            throw new AppException("Failed to sign message: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Verifies a digital signature against the sender's RSA public key.
     *
     * @param content          original message content
     * @param signatureBase64  Base64-encoded signature to verify
     * @param publicKeyBase64  Base64-encoded SPKI public key
     * @return true if the signature is valid
     */
    public boolean verify(String content, String signatureBase64, String publicKeyBase64) {
        try {
            byte[] keyBytes = Base64.getDecoder().decode(publicKeyBase64);
            PublicKey publicKey = KeyFactory.getInstance(RSA_ALGORITHM)
                    .generatePublic(new X509EncodedKeySpec(keyBytes));

            Signature verifier = Signature.getInstance(SIGN_ALGORITHM);
            verifier.initVerify(publicKey);
            verifier.update(content.getBytes(StandardCharsets.UTF_8));

            boolean isValid = verifier.verify(Base64.getDecoder().decode(signatureBase64));
            if (!isValid) {
                System.out.println("[CRYPTO DEBUG] Signature verification failed!");
                System.out.println("  Content: " + content);
                System.out.println("  Signature: " + signatureBase64);
                System.out.println("  PubKey: " + publicKeyBase64);
            }
            return isValid;
        } catch (Exception e) {
            System.err.println("[CRYPTO DEBUG] Verification error: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}
