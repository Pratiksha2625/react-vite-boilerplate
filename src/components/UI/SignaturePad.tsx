import { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import trimCanvas from 'trim-canvas';

// Signer information (name, email, phone)
type Signer = {
  name: string;
  email: string;
  phone?: string;
};
// Response format expected from backend after signature upload
type UploadResponse = {
  id: number;
  envelopeId: string;
  signingUrl?: string;
  message?: string;
};
// Base URL for the backend API
const API_BASE_URL = 'http://localhost:8088';

// Response format expected from backend after signature upload
interface SignaturePadProps {
  onComplete?: (envelopeId: string) => void;
}

export default function SignaturePad({ onComplete }: SignaturePadProps) {
  const sigCanvas = useRef<SignatureCanvas | null>(null);

  const [imageURL, setImageURL] = useState<string | null | undefined>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null | undefined>(null);

  const [signer, setSigner] = useState<Signer>({
    name: '',
    email: '',
    phone: '',
  });

  const validateEmail = (e: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

  const validateForm = () => {
    if (!signer.name.trim()) {
      return { ok: false, reason: 'Name is required' };
    }
    if (!validateEmail(signer.email)) {
      return { ok: false, reason: 'Valid email is required' };
    }
    return { ok: true };
  };

  const toSafeString = (val: unknown, fallback = 'Unknown error'): string => {
    if (val == null) return fallback;
    if (typeof val === 'string') return val;
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  };

  const saveSignature = async () => {
    setError(null);

    if (!sigCanvas.current || sigCanvas.current.isEmpty()) {
      setError('Please sign before saving.');
      return;
    }

    const formValid = validateForm();
    if (!formValid.ok) {
      setError(formValid.reason);
      return;
    }

    const canvas = sigCanvas.current.getCanvas();
    const trimmedCanvas = trimCanvas(canvas);
    const dataURL = trimmedCanvas.toDataURL('image/png');
    setImageURL(dataURL);

    const confirmMsg =
      `Signer: ${signer.name}\nEmail: ${signer.email}\nPhone: ${signer.phone || 'N/A'}\n\n` +
      `You will be redirected to DocuSign to complete the signing. Press OK to continue.`;

    const confirmed = window.confirm(confirmMsg);
    if (!confirmed) return;

    setLoading(true);

    try {
      const vector = sigCanvas.current.toData();
      const vectorJson = JSON.stringify(vector);

      const payload = {
        imageBase64: dataURL,
        vectorJson,
        signer,
      };

      const resp = await fetch(`${API_BASE_URL}/api/signature/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        const errorData = await resp
          .json()
          .catch(() => ({ error: 'Unknown error' }));
        throw new Error(
          errorData.error || errorData.message || `HTTP ${resp.status}`
        );
      }

      const result: UploadResponse = await resp.json();
      console.log('Upload successful:', result);

      // Store envelope ID in localStorage BEFORE redirect
      if (result.envelopeId) {
        localStorage.setItem('currentEnvelopeId', result.envelopeId);
        console.log('Stored envelope ID:', result.envelopeId);
      }

      // Call parent callback
      if (onComplete && result.envelopeId) {
        onComplete(result.envelopeId);
      }

      // Redirect to DocuSign
      if (result.signingUrl) {
        console.log('Redirecting to DocuSign:', result.signingUrl);
        window.location.href = result.signingUrl;
      } else {
        setError(
          'No signing URL received. Please check your email to complete signing.'
        );
      }
    } catch (err) {
      console.error('Upload failed:', err);
      const msg =
        err instanceof Error
          ? err.message
          : toSafeString(err, 'Failed to upload signature');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };
  // Function: Clear Signature
  const clearSignature = () => {
    sigCanvas.current?.clear();
    setImageURL(null);
    setError(null);
  };
  return (
    <div className="card">
      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <div>{error}</div>
        </div>
      )}

      <h2 style={{ marginBottom: '1.5rem' }}>Sign Document</h2>

      <div className="form-group">
        <label className="form-label required">Full Name</label>
        <input
          className="form-input"
          value={signer.name}
          onChange={(e) => setSigner({ ...signer, name: e.target.value })}
          placeholder="John Doe"
          type="text"
        />
      </div>

      <div className="form-group">
        <label className="form-label required">Email Address</label>
        <input
          className="form-input"
          value={signer.email}
          onChange={(e) => setSigner({ ...signer, email: e.target.value })}
          placeholder="john.doe@example.com"
          type="email"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Phone Number (Optional)</label>
        <input
          className="form-input"
          value={signer.phone || ''}
          onChange={(e) => setSigner({ ...signer, phone: e.target.value })}
          placeholder="+91-XXXXXXXXXX"
          type="tel"
        />
      </div>

      <div className="signature-container">
        <label className="form-label required">Your Signature</label>
        <SignatureCanvas
          ref={sigCanvas}
          penColor="black"
          canvasProps={{
            width: 640,
            height: 200,
            className: 'signature-canvas',
          }}
        />
      </div>

      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={saveSignature}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner"></span> Processing...
            </>
          ) : (
            <>Save & Sign with DocuSign</>
          )}
        </button>
        <button className="btn btn-secondary" onClick={clearSignature}>
          Clear Signature
        </button>
      </div>

      {imageURL && (
        <div className="preview-container">
          <h3 className="preview-title">Signature Preview</h3>
          <img src={imageURL} alt="signature" className="preview-image" />
        </div>
      )}
    </div>
  );
}
