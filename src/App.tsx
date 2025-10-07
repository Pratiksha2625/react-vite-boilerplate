import { useEffect, useState } from 'react';
import './App.css';
import SignaturePad from './components/UI/SignaturePad';
import SigningComplete from './components/UI/SigningCompleteProps';

function App() {
  const [view, setView] = useState<'signature' | 'complete'>('signature');
  const [envelopeId, setEnvelopeId] = useState<string>('');

  // ADD THIS useEffect - THIS IS WHAT'S MISSING!
  useEffect(() => {
    console.log('App mounted - checking URL');
    console.log('Current path:', window.location.pathname);
    console.log('Current search:', window.location.search);

    const currentPath = window.location.pathname;

    if (currentPath === '/signing-complete') {
      console.log('Detected /signing-complete route');
      const params = new URLSearchParams(window.location.search);
      const envId = params.get('envelopeId');

      console.log('EnvelopeId from URL:', envId);

      if (envId) {
        setEnvelopeId(envId);
        setView('complete');
      } else {
        console.log('No envelopeId, redirecting home');
        window.location.href = '/';
      }
    }
  }, []);

  const handleSignatureComplete = (envId: string) => {
    setEnvelopeId(envId);
    setView('complete');
  };

  const handleReset = () => {
    setView('signature');
    setEnvelopeId('');
    window.history.pushState({}, '', '/');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>DocuSign Signature Integration</h1>
        <p>Capture signatures and send them to DocuSign for e-signing</p>
      </header>

      <main className="app-main">
        {view === 'signature' ? (
          <SignaturePad onComplete={handleSignatureComplete} />
        ) : (
          <SigningComplete envelopeId={envelopeId} onReset={handleReset} />
        )}
      </main>

      <footer className="app-footer">
        <p>Powered by DocuSign eSignature API</p>
      </footer>
    </div>
  );
}

export default App;
