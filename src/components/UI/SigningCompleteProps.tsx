import { useState } from 'react';

interface SigningCompleteProps {
  envelopeId: string;
  onReset: () => void;
}

const API_BASE_URL = 'http://localhost:8088';

export default function SigningComplete({
  envelopeId,
  onReset,
}: SigningCompleteProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const downloadDocument = async () => {
    if (!envelopeId) {
      setError('Missing envelope ID.');
      return;
    }

    // Prevent repeated downloads if already successful
    if (downloadSuccess) return;

    try {
      setLoading(true);
      setError(null);

      // 1) Check envelope status
      const statusResp = await fetch(
        `${API_BASE_URL}/api/signature/status/${encodeURIComponent(envelopeId)}`
      );

      if (!statusResp.ok) {
        const txt = await statusResp.text().catch(() => '');
        throw new Error(txt || `Status check failed (${statusResp.status})`);
      }

      const statusJson = (await statusResp.json().catch(() => null)) as {
        status?: string;
        message?: string;
      } | null;

      const status = statusJson?.status ?? null;

      if (!status || status.toLowerCase() !== 'completed') {
        setError(
          `Document not ready. Current envelope status: ${status ?? 'unknown'}. Please try again in a moment.`
        );
        return;
      }

      // 2) Now fetch the actual PDF
      const resp = await fetch(
        `${API_BASE_URL}/api/signature/download/${encodeURIComponent(envelopeId)}`
      );

      if (!resp.ok) {
        const errorText = await resp.text().catch(() => '');
        throw new Error(errorText || `Download failed (${resp.status})`);
      }

      const blob = await resp.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `signed-contract-${envelopeId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      setDownloadSuccess(true);
    } catch (err) {
      console.error('Download error:', err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="success-card">
        <h2>Signing Complete!</h2>
        <p>Your document has been signed successfully with DocuSign.</p>
        <div style={{ marginTop: '1rem' }}>
          <strong>Envelope ID:</strong>
          <div className="envelope-id">{envelopeId}</div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <div>
            <strong>Download Error:</strong>
            <br />
            {error}
            <br />
            <small style={{ marginTop: '0.5rem', display: 'block' }}>
              The document may still be processing. Wait a moment and try again.
            </small>
          </div>
        </div>
      )}

      {downloadSuccess && (
        <div className="alert alert-success">
          <span>✓</span>
          <div>
            <strong>Download Successful!</strong>
            <br />
            Your signed PDF has been downloaded to your device.
          </div>
        </div>
      )}

      {loading && (
        <div className="alert alert-info">
          <span className="spinner"></span>
          <div>
            <strong>Downloading...</strong>
            <br />
            Please wait while we retrieve your signed document.
          </div>
        </div>
      )}

      <div className="btn-group">
        <button
          className="btn btn-success"
          onClick={downloadDocument}
          disabled={loading || downloadSuccess}
        >
          {loading ? (
            <>
              <span className="spinner"></span> Downloading...
            </>
          ) : (
            <> Download Signed PDF{downloadSuccess ? ' ✓' : ''}</>
          )}
        </button>

        <button
          className="btn btn-secondary"
          onClick={onReset}
          disabled={loading}
        >
          Start New Signature
        </button>
      </div>

      <div
        style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#f8f9fa',
          borderRadius: '6px',
        }}
      >
        <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>
          What Happened?
        </h3>
        <ul
          style={{
            fontSize: '0.875rem',
            color: '#6c757d',
            paddingLeft: '1.5rem',
            marginTop: '0.5rem',
          }}
        >
          <li>You created a signature in our application</li>
          <li>The signature was sent to DocuSign for legal e-signing</li>
          <li>You signed the document on DocuSign's secure platform</li>
          <li>The signed document is now ready for download</li>
          <li>You will also receive a copy via email from DocuSign</li>
        </ul>
      </div>
    </div>
  );
}
