package com.securecomm.service;

import org.springframework.stereotype.Service;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;

/**
 * Generates RSA-2048 key pairs on the backend at user registration time.
 *
 * <p>Keys are exported in standard formats compatible with the browser's Web Crypto API:
 * <ul>
 *   <li>Public Key  → Base64-encoded <b>SubjectPublicKeyInfo (SPKI)</b></li>
 *   <li>Private Key → Base64-encoded <b>PKCS#8</b></li>
 * </ul>
 *
 * The private key is NEVER persisted; it is returned once in the registration response
 * and must be stored securely by the client.
 */
@Service
public class RsaKeyService {

    private static final String ALGORITHM = "RSA";
    private static final int KEY_SIZE = 2048;

    /**
     * Generates a fresh 2048-bit RSA key pair.
     */
    public KeyPair generateKeyPair() {
        try {
            KeyPairGenerator generator = KeyPairGenerator.getInstance(ALGORITHM);
            generator.initialize(KEY_SIZE);
            return generator.generateKeyPair();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("RSA algorithm not available on this JVM", e);
        }
    }

    /**
     * Exports the public key as a raw Base64-encoded SPKI string.
     * Compatible with Web Crypto API: crypto.subtle.importKey("spki", ...)
     */
    public String exportPublicKey(KeyPair keyPair) {
        byte[] encoded = keyPair.getPublic().getEncoded(); // always SPKI
        return Base64.getEncoder().encodeToString(encoded);
    }

    /**
     * Exports the private key as a raw Base64-encoded PKCS#8 string.
     * Compatible with Web Crypto API: crypto.subtle.importKey("pkcs8", ...)
     */
    public String exportPrivateKey(KeyPair keyPair) {
        byte[] encoded = keyPair.getPrivate().getEncoded(); // always PKCS#8
        return Base64.getEncoder().encodeToString(encoded);
    }
}
