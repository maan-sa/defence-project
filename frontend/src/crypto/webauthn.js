/**
 * WebAuthn API Helper with PRF Extension support
 */

const bufferToBase64 = (buffer) => {
    return btoa(String.fromCharCode.apply(null, new Uint8Array(buffer)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=/g, "");
};

const base64ToBuffer = (base64) => {
    const binary = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
    const buffer = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        buffer[i] = binary.charCodeAt(i);
    }
    return buffer.buffer;
};

export const webauthnHelper = {
    isSupported: () => {
        return !!(window.PublicKeyCredential && 
                  window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable);
    },

    register: async (options) => {
        const createOptions = {
            publicKey: {
                challenge: base64ToBuffer(options.challenge),
                rp: {
                    name: options.rpName,
                    id: options.rpId
                },
                user: {
                    id: base64ToBuffer(options.userId),
                    name: options.userName,
                    displayName: options.userDisplayName
                },
                pubKeyCredParams: [
                    { alg: -7, type: "public-key" }, // ES256
                    { alg: -257, type: "public-key" } // RS256
                ],
                authenticatorSelection: {
                    authenticatorAttachment: "platform",
                    userVerification: "required"
                },
                timeout: 60000,
                attestation: options.attestation,
                extensions: {
                    prf: { eval: { first: new Uint8Array(32).fill(0) } }
                }
            }
        };

        const credential = await navigator.credentials.create(createOptions);
        
        return {
            id: credential.id,
            rawId: bufferToBase64(credential.rawId),
            type: credential.type,
            response: {
                attestationObject: bufferToBase64(credential.response.attestationObject),
                clientDataJSON: bufferToBase64(credential.response.clientDataJSON),
                transports: credential.response.getTransports ? credential.response.getTransports() : []
            },
            clientExtensionResults: credential.getClientExtensionResults()
        };
    },

    login: async (options) => {
        const getOptions = {
            publicKey: {
                challenge: base64ToBuffer(options.challenge),
                rpId: options.rpId,
                allowCredentials: options.allowCredentials.map(id => ({
                    id: base64ToBuffer(id),
                    type: "public-key"
                })),
                userVerification: options.userVerification,
                timeout: 60000,
                extensions: {
                    prf: { eval: { first: new Uint8Array(32).fill(1) } } // Use a fixed salt for PRF
                }
            }
        };

        const assertion = await navigator.credentials.get(getOptions);
        const extensionResults = assertion.getClientExtensionResults();
        
        let prfKey = null;
        if (extensionResults.prf && extensionResults.prf.results && extensionResults.prf.results.first) {
            prfKey = extensionResults.prf.results.first;
        }

        return {
            id: assertion.id,
            rawId: bufferToBase64(assertion.rawId),
            response: {
                authenticatorData: bufferToBase64(assertion.response.authenticatorData),
                clientDataJSON: bufferToBase64(assertion.response.clientDataJSON),
                signature: bufferToBase64(assertion.response.signature),
                userHandle: assertion.response.userHandle ? bufferToBase64(assertion.response.userHandle) : null
            },
            prfKey: prfKey // ArrayBuffer
        };
    }
};
